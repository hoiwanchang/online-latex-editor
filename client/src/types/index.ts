export interface Frame {
  id: number;
  title: string;
  content: string;
  lineNumber: number;
}

export interface CompileResponse {
  success: boolean;
  pdf?: string;
  pdfPath?: string;
  error?: string;
  log?: string;
}

export interface ParseFramesResponse {
  success: boolean;
  frames?: Frame[];
  error?: string;
}

export interface CompilationState {
  isCompiling: boolean;
  error: string | null;
  pdfData: string | null;
  log: string | null;
}
