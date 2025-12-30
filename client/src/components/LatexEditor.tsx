import { useRef, useEffect, forwardRef, useImperativeHandle, useCallback } from 'react';
import Editor from '@monaco-editor/react';
import { useTheme } from '../contexts/ThemeContext';
import { useTranslation } from 'react-i18next';

// Extend Window interface to include monaco
declare global {
  interface Window {
    monaco: typeof import('monaco-editor');
  }
}

export interface LatexEditorRef {
  insertImage: (filename: string) => void;
  insertText: (text: string) => void;
}

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  onSave?: () => void;
  previewVisible?: boolean;
  onTogglePreview?: () => void;
}

export const LatexEditor = forwardRef<LatexEditorRef, LatexEditorProps>(
  ({ value, onChange, onSave, previewVisible = true, onTogglePreview }, ref) => {
    const { theme } = useTheme();
    const { t } = useTranslation();
    const editorRef = useRef<any>(null);
    const decorationsRef = useRef<string[]>([]);

    // Apply frame background decorations
    const applyFrameDecorations = useCallback((content: string) => {
      const editor = editorRef.current;
      if (!editor) return;

      // Clear previous decorations
      if (decorationsRef.current.length > 0) {
        editor.deltaDecorations(decorationsRef.current, []);
      }

      const lines = content.split('\n');
      const newDecorations: any[] = [];

      // Zebra colors for frames
      const frameColors = [
        { bg: 'rgba(59, 130, 246, 0.08)' },   // Light blue
        { bg: 'rgba(16, 185, 129, 0.08)' },   // Light green
        { bg: 'rgba(245, 158, 11, 0.08)' },   // Light amber
        { bg: 'rgba(139, 92, 246, 0.08)' },   // Light purple
        { bg: 'rgba(236, 72, 153, 0.08)' },   // Light pink
      ];

      // Parse frames
      let frameIndex = 0;
      let inFrame = false;
      let frameStart = 0;

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];

        // Check for \begin{frame}
        if (line.includes('\\begin{frame}') || line.match(/\\begin\{frame\}/)) {
          inFrame = true;
          frameStart = i;
          continue;
        }

        // Check for \end{frame}
        if (inFrame && (line.includes('\\end{frame}') || line.match(/\\end\{frame\}/))) {
          // Add decoration for the entire frame
          for (let j = frameStart; j <= i; j++) {
            newDecorations.push({
              range: new window.monaco.Range(j + 1, 1, j + 1, 1),
              options: {
                className: `frame-decoration-${frameIndex % frameColors.length}`,
                isWholeLine: true,
              },
            });
          }
          frameIndex++;
          inFrame = false;
        }
      }

      // Add comment line decorations (apply on top of frame decorations)
      for (let i = 0; i < lines.length; i++) {
        const trimmedLine = lines[i].trim();
        // Check if line starts with % (comment)
        if (trimmedLine.startsWith('%')) {
          newDecorations.push({
            range: new window.monaco.Range(i + 1, 1, i + 1, 1),
            options: {
              className: 'latex-comment-line',
              isWholeLine: true,
              minimap: {
                color: '#6b7280',
                position: window.monaco.editor.MinimapPosition.Inline,
              },
            },
          });
        }
      }

      // Apply decorations and store their IDs
      decorationsRef.current = editor.deltaDecorations([], newDecorations);

      // Inject CSS for the frame and comment backgrounds
      injectFrameStyles(frameColors);
    }, []);

    // Inject CSS styles for frame backgrounds
    const injectFrameStyles = (colors: { bg: string }[]) => {
      const styleId = 'frame-decoration-styles';
      let styleElement = document.getElementById(styleId) as HTMLStyleElement;

      if (!styleElement) {
        styleElement = document.createElement('style');
        styleElement.id = styleId;
        document.head.appendChild(styleElement);
      }

      const css = colors.map((color, i) => `
        .frame-decoration-${i} {
          background-color: ${color.bg} !important;
        }
        .monaco-editor .view-line .frame-decoration-${i} {
          background-color: ${color.bg} !important;
        }
        .monaco-editor .margin-view-overlays .frame-decoration-${i} {
          background-color: ${color.bg} !important;
        }
      `).join('') + `
        /* LaTeX comment lines - prominent background and high contrast text */
        .latex-comment-line {
          background-color: rgba(234, 179, 8, 0.25) !important;
        }
        .monaco-editor .view-line.latex-comment-line .mtk1,
        .monaco-editor .view-line.latex-comment-line .mtk10,
        .monaco-editor .view-line.latex-comment-line .mtk11,
        .monaco-editor .view-line.latex-comment-line .mtk12,
        .monaco-editor .view-line.latex-comment-line .mtk13,
        .monaco-editor .view-line.latex-comment-line .mtk14,
        .monaco-editor .view-line.latex-comment-line .mtk15,
        .monaco-editor .view-line.latex-comment-line .mtk16,
        .monaco-editor .view-line.latex-comment-line .mtk1,
        .monaco-editor .view-line.latex-comment-line span {
          color: #854d0e !important;
          font-style: italic;
          font-weight: 500;
        }
        .monaco-editor .margin-view-overlays .latex-comment-line {
          background-color: rgba(234, 179, 8, 0.25) !important;
        }
        .monaco-editor .margin-view-overlays .latex-comment-line .margin-view-line-number {
          color: #854d0e !important;
          font-weight: 600;
        }
      `;

      styleElement.innerHTML = css;
    };

    const handleEditorDidMount = (editor: any) => {
      editorRef.current = editor;

      // Add Ctrl+S / Cmd+S shortcut
      editor.addCommand(
        window.monaco.KeyMod.CtrlCmd | window.monaco.KeyCode.KeyS,
        () => {
          onSave?.();
        }
      );

      // Apply initial decorations
      applyFrameDecorations(value);

      // Update decorations when content changes
      editor.onDidChangeModelContent(() => {
        const content = editor.getValue();
        applyFrameDecorations(content);
      });
    };

    // Re-apply decorations when value changes (e.g., after loading from server)
    useEffect(() => {
      if (editorRef.current) {
        // Small delay to ensure editor is ready
        setTimeout(() => {
          applyFrameDecorations(value);
        }, 50);
      }
    }, [value, applyFrameDecorations]);

    const handleEditorChange = (value: string | undefined) => {
      if (value !== undefined) {
        onChange(value);
      }
    };

    // Expose methods via ref
    useImperativeHandle(ref, () => ({
      insertImage: (filename: string) => {
        const editor = editorRef.current;
        if (!editor) return;

        const position = editor.getPosition();
        const imageCode = `\\includegraphics[width=0.5\\textwidth]{${filename}}`;

        editor.executeEdits('insertImage', [
          {
            range: new window.monaco.Range(
              position.lineNumber,
              position.column,
              position.lineNumber,
              position.column
            ),
            text: imageCode,
          },
        ]);

        editor.focus();
      },
      insertText: (text: string) => {
        const editor = editorRef.current;
        if (!editor) return;

        const position = editor.getPosition();
        editor.executeEdits('insertText', [
          {
            range: new window.monaco.Range(
              position.lineNumber,
              position.column,
              position.lineNumber,
              position.column
            ),
            text,
          },
        ]);

        editor.focus();
      },
    }));

    return (
      <div className="flex flex-col h-full">
        <div className="p-3 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">{t('latexSource')}</h2>
            {onTogglePreview && (
              <button
                onClick={onTogglePreview}
                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title={previewVisible ? 'Hide Preview' : 'Show Preview'}
              >
                {previewVisible ? (
                  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                ) : (
                  <svg className="w-5 h-5 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                  </svg>
                )}
              </button>
            )}
          </div>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {value.length} {t('characters')}
          </div>
        </div>
        <div className="flex-1">
          <Editor
            height="100%"
            defaultLanguage="latex"
            value={value}
            onChange={handleEditorChange}
            onMount={handleEditorDidMount}
            theme={theme === 'dark' ? 'vs-dark' : 'vs-light'}
            options={{
              minimap: { enabled: false },
              fontSize: 14,
              lineNumbers: 'on',
              scrollBeyondLastLine: false,
              wordWrap: 'on',
              automaticLayout: true,
              tabSize: 2,
              folding: true,
              bracketPairColorization: { enabled: true },
              suggest: {
                showKeywords: true,
                showSnippets: true,
              },
              // Enable line decorations
              lineDecorationsWidth: 10,
              lineNumbersMinChars: 3,
            }}
          />
        </div>
      </div>
    );
  }
);

LatexEditor.displayName = 'LatexEditor';
