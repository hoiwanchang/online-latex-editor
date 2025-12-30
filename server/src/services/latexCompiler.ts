import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import path from 'path';
import { randomUUID } from 'crypto';

const execAsync = promisify(exec);

export interface CompileOptions {
  latex: string;
  enabledFrames?: number[];
}

export interface CompileResult {
  success: boolean;
  pdf?: string;
  pdfPath?: string;
  error?: string;
  log?: string;
}

// Frame interface
export interface Frame {
  id: number;
  title: string;
  content: string;
  lineNumber: number;
}

// Temp directory for compilation
const TEMP_DIR = '/tmp/latex-compiler';
const PDFS_DIR = path.join(TEMP_DIR, 'pdfs');

// Ensure temp directory exists
async function ensureTempDir() {
  try {
    await fs.mkdir(TEMP_DIR, { recursive: true });
    await fs.mkdir(PDFS_DIR, { recursive: true });
  } catch (error) {
    console.error('Failed to create temp directory:', error);
  }
}

// Clean up temporary files
async function cleanup(filePath: string) {
  const baseName = path.basename(filePath, '.tex');
  const dir = path.dirname(filePath);
  const extensions = ['.tex', '.pdf', '.log', '.aux', '.out', '.snm', '.toc', '.nav'];

  for (const ext of extensions) {
    try {
      await fs.unlink(path.join(dir, baseName + ext));
    } catch {
      // Ignore if file doesn't exist
    }
  }
}

// Extract frame title from content
function extractFrameTitle(content: string): string {
  // Try to extract \frametitle{...}
  const frametitleMatch = content.match(/\\frametitle\{([^}]*)\}/);
  if (frametitleMatch) {
    return frametitleMatch[1];
  }

  // Try to extract \frametitle{...} with optional arguments
  const frametitleMatch2 = content.match(/\\frametitle(?:\[[^\]]*\])?\{([^}]*)\}/);
  if (frametitleMatch2) {
    return frametitleMatch2[1];
  }

  // Try to extract \begin{frame}{title} format
  const beginFrameMatch = content.match(/\\begin\{frame\}(?:\[[^\]]*\])?\{([^}]*)\}/);
  if (beginFrameMatch) {
    return beginFrameMatch[1];
  }

  // Try to extract frame content first line as preview
  const lines = content
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.startsWith('%'));

  if (lines.length > 0) {
    const firstLine = lines[0];
    // Remove LaTeX commands
    const cleanLine = firstLine
      .replace(/\\[a-zA-Z]+(\[[^\]]*\])?\{[^}]*\}/g, '')
      .replace(/\\[a-zA-Z]+/g, '')
      .trim();
    return cleanLine.substring(0, 50) || `Frame`;
  }

  return 'Untitled Frame';
}

// Parse frames from LaTeX source
export function parseFrames(latex: string): Frame[] {
  const frames: Frame[] = [];
  const lines = latex.split('\n');

  let frameId = 0;
  let inFrame = false;
  let frameStart = 0;
  let frameContent: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    // Check for \begin{frame}
    if (line.includes('\\begin{frame}') || line.match(/\\begin\{frame\}/)) {
      inFrame = true;
      frameStart = i + 1; // Line numbers are 1-based
      frameContent = [line];
      continue;
    }

    // Check for \end{frame}
    if (inFrame && (line.includes('\\end{frame}') || line.match(/\\end\{frame\}/))) {
      frameContent.push(line);
      const content = frameContent.join('\n');
      frames.push({
        id: frameId++,
        title: extractFrameTitle(content),
        content,
        lineNumber: frameStart,
      });
      inFrame = false;
      frameContent = [];
      continue;
    }

    if (inFrame) {
      frameContent.push(line);
    }
  }

  return frames;
}

// Filter frames based on enabled IDs
function filterFrames(latex: string, enabledFrames: number[]): string {
  const frames = parseFrames(latex);
  const enabledSet = new Set(enabledFrames);

  let result = '';
  let inFrame = false;
  let currentFrameId = 0;
  let frameContent: string[] = [];

  const lines = latex.split('\n');

  for (const line of lines) {
    if (line.includes('\\begin{frame}') || line.match(/\\begin\{frame\}/)) {
      inFrame = true;
      frameContent = [line];
      continue;
    }

    if (inFrame && (line.includes('\\end{frame}') || line.match(/\\end\{frame\}/))) {
      frameContent.push(line);

      // Check if this frame should be included
      if (enabledSet.has(currentFrameId)) {
        result += frameContent.join('\n') + '\n\n';
      }

      currentFrameId++;
      inFrame = false;
      frameContent = [];
      continue;
    }

    if (!inFrame) {
      result += line + '\n';
    } else {
      frameContent.push(line);
    }
  }

  return result;
}

// Compile LaTeX to PDF
export async function compileLatex(options: CompileOptions): Promise<CompileResult> {
  await ensureTempDir();

  const { latex, enabledFrames } = options;
  const jobId = randomUUID();
  const texPath = path.join(TEMP_DIR, `${jobId}.tex`);
  const pdfPath = path.join(TEMP_DIR, `${jobId}.pdf`);
  const imagesDir = path.join(TEMP_DIR, 'images');

  try {
    // Ensure images directory exists
    await fs.mkdir(imagesDir, { recursive: true });

    // Filter frames if enabledFrames is provided
    const latexToCompile = enabledFrames
      ? filterFrames(latex, enabledFrames)
      : latex;

    // Write LaTeX source to file
    await fs.writeFile(texPath, latexToCompile, 'utf-8');

    // Set TEXINPUTS to include images directory
    const env = {
      ...process.env,
      TEXINPUTS: `${imagesDir}:`,
    };

    // Compile with xelatex for Chinese support (run twice for references)
    // Use || instead of && so both runs execute even if first has errors
    const compileCmd = `cd ${TEMP_DIR} && xelatex -interaction=nonstopmode -file-line-error ${jobId}.tex 2>&1 ; xelatex -interaction=nonstopmode -file-line-error ${jobId}.tex 2>&1`;

    let stdout = '';
    let stderr = '';

    try {
      const result = await execAsync(compileCmd, {
        timeout: 30000, // 30 second timeout
        killSignal: 'SIGKILL',
        env,
      });
      stdout = result.stdout;
      stderr = result.stderr;
    } catch (execError: any) {
      // Command may have returned non-zero exit code but PDF might still exist
      stdout = execError.stdout || '';
      stderr = execError.stderr || '';
    }

    // Check if PDF was created (this is the important check)
    try {
      await fs.access(pdfPath);
      const pdfBuffer = await fs.readFile(pdfPath);
      const pdfBase64 = pdfBuffer.toString('base64');

      // Save PDF to persistent storage with fixed name
      const persistentPdfPath = path.join(PDFS_DIR, 'document.pdf');
      await fs.copyFile(pdfPath, persistentPdfPath);

      // Cleanup temporary files
      await cleanup(texPath);

      // Check if there were LaTeX errors in the log
      const hasErrors = stdout.includes('! LaTeX Error') ||
                        stdout.includes('! Emergency stop') ||
                        stdout.includes('Error');

      return {
        success: true,
        pdf: pdfBase64,
        pdfPath: 'document.pdf',
        log: stdout,
      };
    } catch {
      // PDF file doesn't exist - real failure
      return {
        success: false,
        error: 'PDF generation failed. Check LaTeX syntax.',
        log: stdout || stderr,
      };
    }
  } catch (error: any) {
    // Unexpected error (not from pdflatex)
    try {
      await cleanup(texPath);
    } catch {}

    return {
      success: false,
      error: error.message || 'Compilation error',
      log: error.stdout || error.stderr || '',
    };
  }
}

// Get frames info from LaTeX source
export function getFramesInfo(latex: string): Frame[] {
  return parseFrames(latex);
}
