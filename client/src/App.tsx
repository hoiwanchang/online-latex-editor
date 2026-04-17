import { useState, useCallback, useEffect, useRef } from 'react';
import { LatexEditor, type LatexEditorRef } from './components/LatexEditor';
import { FrameSelector } from './components/FrameSelector';
import { PdfPreview } from './components/PdfPreview';
import { ControlPanel } from './components/ControlPanel';
import { ImageManager } from './components/ImageManager';
import { DocumentListModal } from './components/DocumentListModal';
import { SaveDocumentDialog } from './components/SaveDocumentDialog';
import { LoginPage } from './components/LoginPage';
import { useLatexParser } from './hooks/useLatexParser';
import { usePdfCompiler } from './hooks/usePdfCompiler';
import { api } from './utils/api';
import { useTheme } from './contexts/ThemeContext';
import { useAuth } from './contexts/AuthContext';
import { AuthProvider } from './contexts/AuthContext';
import { useTranslation } from 'react-i18next';
import JSZip from 'jszip';

// Local storage key for current document ID
const CURRENT_DOC_ID_KEY = 'latex-editor-current-doc-id';

const DEFAULT_LATEX = `\\documentclass[aspectratio=43]{beamer}
\\usepackage{ctex}
\\usepackage{graphicx}
\\usepackage{amsmath}
\\usepackage{amssymb}

\\title{我的演示文稿}
\\author{作者姓名}
\\date{\\today}

\\begin{document}

% Title page
\\frame{\\titlepage}

% Page 1
\\begin{frame}
\\frametitle{第一页}
在此处编辑您的 LaTeX 内容。

\\begin{itemize}
\\item 要点 1
\\item 要点 2
\\item 要点 3
\\end{itemize}
\\end{frame}

\\end{document}`;

function AppContent() {
  const { theme, toggleTheme } = useTheme();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const { i18n } = useTranslation();
  const [latex, setLatex] = useState(DEFAULT_LATEX);
  const [enabledFrames, setEnabledFrames] = useState<Set<number>>(new Set());
  const [imageManagerOpen, setImageManagerOpen] = useState(false);
  const [imageCount, setImageCount] = useState(0);
  const [documentListOpen, setDocumentListOpen] = useState(false);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [currentDocId, setCurrentDocId] = useState<string | null>(null);
  const [currentDocTitle, setCurrentDocTitle] = useState<string>('');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [logVisible, setLogVisible] = useState(true);
  const [previewVisible, setPreviewVisible] = useState(true);
  const editorRef = useRef<LatexEditorRef>(null);
  const saveTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { frames, isParsing } = useLatexParser(latex);
  const { isCompiling, pdfData, pdfPath, error, log, compile, clearError, clearPdf } = usePdfCompiler();

  // Load image count
  useEffect(() => {
    const loadImages = async () => {
      const result = await api.listImages();
      if (result.success && result.images) {
        setImageCount(result.images.length);
      }
    };
    loadImages();
  }, []);

  // Auto-enable all frames when parsed
  useEffect(() => {
    if (frames.length > 0 && enabledFrames.size === 0) {
      setEnabledFrames(new Set(frames.map((f) => f.id)));
    }
  }, [frames]);

  // Load most recent document on mount
  useEffect(() => {
    const loadRecentDocument = async () => {
      try {
        // First try to get the current document from server (跨设备同步)
        const currentResult = await api.getCurrentDocument();
        let docIdToLoad = currentResult.currentDocId || null;

        // Fallback to localStorage if server has no current doc
        if (!docIdToLoad) {
          docIdToLoad = localStorage.getItem(CURRENT_DOC_ID_KEY);
        }

        if (docIdToLoad) {
          const result = await api.loadDocument(docIdToLoad);
          if (result.success && result.document) {
            setLatex(result.document.latex);
            setCurrentDocId(result.document.id);
            setCurrentDocTitle(result.document.title);
            setLastSaved(new Date(result.document.updatedAt));
            localStorage.setItem(CURRENT_DOC_ID_KEY, result.document.id);
          }
        }
      } catch (err) {
        console.error('Failed to load recent document:', err);
      }
    };
    loadRecentDocument();
  }, []);

  // Save document function with debounce
  const saveDocument = useCallback(async (title?: string) => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    saveTimeoutRef.current = setTimeout(async () => {
      setIsSaving(true);
      const docTitle = title || currentDocTitle || `Untitled ${new Date().toLocaleString()}`;
      const result = await api.saveDocument(currentDocId || undefined, latex, docTitle);
      setIsSaving(false);

      if (result.success && result.document) {
        setCurrentDocId(result.document.id);
        setCurrentDocTitle(result.document.title);
        setLastSaved(new Date(result.document.updatedAt));
        localStorage.setItem(CURRENT_DOC_ID_KEY, result.document.id);
      }
    }, 1000); // Debounce for 1 second
  }, [latex, currentDocId, currentDocTitle]);

  // Auto-save when latex changes
  useEffect(() => {
    saveDocument();
  }, [latex, saveDocument]);

  // Save before unload
  useEffect(() => {
    const handleBeforeUnload = () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
      // Send a synchronous save request
      navigator.sendBeacon(
        '/api/document/save',
        JSON.stringify({ id: currentDocId, latex })
      );
    };

    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => window.removeEventListener('beforeunload', handleBeforeUnload);
  }, [latex, currentDocId]);

  const handleToggleFrame = useCallback((id: number) => {
    setEnabledFrames((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    // Clear PDF when frames change
    clearPdf();
  }, [clearPdf]);

  const handleSelectAll = useCallback(() => {
    setEnabledFrames(new Set(frames.map((f) => f.id)));
    clearPdf();
  }, [frames, clearPdf]);

  const handleDeselectAll = useCallback(() => {
    setEnabledFrames(new Set());
    clearPdf();
  }, [clearPdf]);

  const handleCompile = useCallback(async () => {
    if (enabledFrames.size === 0) return;
    clearError();
    await compile(latex, Array.from(enabledFrames));
  }, [latex, enabledFrames, compile, clearError]);

  const handleExportZip = useCallback(async () => {
    try {
      // Create a new ZIP file
      const zip = new JSZip();

      // Add the main LaTeX file
      zip.file('main.tex', latex);

      // Fetch and add all images
      const imagesResult = await api.listImages();
      if (imagesResult.success && imagesResult.images && imagesResult.images.length > 0) {
        // Create an images folder
        const imgFolder = zip.folder('images');

        // Download each image and add to zip
        const imagePromises = imagesResult.images.map(async (image) => {
          try {
            const response = await fetch(api.getImageUrl(image.name));
            const blob = await response.blob();
            // Convert blob to array buffer
            const arrayBuffer = await blob.arrayBuffer();
            imgFolder?.file(image.name, arrayBuffer);
          } catch (err) {
            console.error(`Failed to add image ${image.name} to zip:`, err);
          }
        });

        await Promise.all(imagePromises);
      }

      // Generate the ZIP file and trigger download
      const content = await zip.generateAsync({ type: 'blob' });
      const url = URL.createObjectURL(content);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'latex-project.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to export ZIP:', error);
    }
  }, [latex]);

  const handleToggleLanguage = useCallback(() => {
    i18n.changeLanguage(i18n.language === 'en' ? 'zh' : 'en');
  }, [i18n]);

  const handleOpenImageManager = useCallback(() => {
    setImageManagerOpen(true);
  }, []);

  const handleCloseImageManager = useCallback(() => {
    setImageManagerOpen(false);
    // Reload image count
    api.listImages().then((result) => {
      if (result.success && result.images) {
        setImageCount(result.images.length);
      }
    });
  }, []);

  const handleImageSelect = useCallback((filename: string) => {
    editorRef.current?.insertImage(filename);
  }, []);

  const handleOpenDocumentList = useCallback(() => {
    setDocumentListOpen(true);
  }, []);

  const handleCloseDocumentList = useCallback(() => {
    setDocumentListOpen(false);
  }, []);

  const handleLoadDocument = useCallback((id: string, docLatex: string, title: string) => {
    setLatex(docLatex);
    setCurrentDocId(id);
    setCurrentDocTitle(title);
    setLastSaved(new Date());
    localStorage.setItem(CURRENT_DOC_ID_KEY, id);
    // Clear PDF when loading new document
    clearPdf();
  }, [clearPdf]);

  const handleOpenSaveDialog = useCallback(() => {
    setSaveDialogOpen(true);
  }, []);

  const handleCloseSaveDialog = useCallback(() => {
    setSaveDialogOpen(false);
  }, []);

  const handleSaveWithTitle = useCallback((title: string) => {
    saveDocument(title);
  }, [saveDocument]);

  // Show loading spinner while checking auth
  if (authLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Show login page if not authenticated
  if (!isAuthenticated) {
    return <LoginPage />;
  }

  return (
    <div className="flex flex-col h-screen bg-gray-100 dark:bg-gray-900">
      {/* Control Panel */}
      <ControlPanel
        onCompile={handleCompile}
        onExportZip={handleExportZip}
        onOpenImages={handleOpenImageManager}
        onOpenDocumentList={handleOpenDocumentList}
        onSaveAs={handleOpenSaveDialog}
        isCompiling={isCompiling}
        enabledFrameCount={enabledFrames.size}
        totalFrameCount={frames.length}
        imageCount={imageCount}
        isSaving={isSaving}
        lastSaved={lastSaved}
        theme={theme}
        onToggleTheme={toggleTheme}
        onToggleLanguage={handleToggleLanguage}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Main Editor Area */}
        <div className="flex-1 flex overflow-hidden">
          {/* Frame Selector - Left Sidebar */}
          <div className="w-72 flex-shrink-0 overflow-hidden">
            <FrameSelector
              frames={frames}
              enabledFrames={enabledFrames}
              onToggleFrame={handleToggleFrame}
              onSelectAll={handleSelectAll}
              onDeselectAll={handleDeselectAll}
              isParsing={isParsing}
            />
          </div>

          {/* Editor - Middle */}
          <div className="flex-1 min-w-0 overflow-hidden">
            <LatexEditor
              ref={editorRef}
              value={latex}
              onChange={setLatex}
              previewVisible={previewVisible}
              onTogglePreview={() => setPreviewVisible(!previewVisible)}
            />
          </div>

          {/* PDF Preview - Right */}
          {previewVisible && (
            <div className="flex-1 min-w-0 overflow-hidden border-l border-gray-300 dark:border-gray-600">
              <PdfPreview
                pdfData={pdfData}
                pdfPath={pdfPath}
                error={error}
                isLoading={isCompiling}
              />
            </div>
          )}
        </div>

        {/* Log Panel */}
        {log && !error && logVisible && (
          <div className="border-t border-gray-300 dark:border-gray-600">
            <div className="bg-gray-900 text-green-400 px-3 py-2 flex items-center justify-between">
              <span className="font-mono text-xs font-bold text-gray-400">Compilation Log:</span>
              <button
                onClick={() => setLogVisible(false)}
                className="text-gray-400 hover:text-white transition-colors p-1 hover:bg-gray-800 rounded"
                title="Close log"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="bg-gray-900 text-green-400 p-3 overflow-auto font-mono text-xs max-h-48">
              {log}
            </div>
          </div>
        )}
      </div>

      {/* Image Manager Modal */}
      <ImageManager
        isOpen={imageManagerOpen}
        onClose={handleCloseImageManager}
        onImageSelect={handleImageSelect}
      />

      {/* Document List Modal */}
      <DocumentListModal
        isOpen={documentListOpen}
        onClose={handleCloseDocumentList}
        onLoadDocument={handleLoadDocument}
        currentDocId={currentDocId}
      />

      {/* Save Document Dialog */}
      <SaveDocumentDialog
        isOpen={saveDialogOpen}
        onClose={handleCloseSaveDialog}
        onSave={handleSaveWithTitle}
        currentTitle={currentDocTitle}
      />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
