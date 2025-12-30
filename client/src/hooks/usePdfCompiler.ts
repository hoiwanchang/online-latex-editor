import { useState, useCallback, useEffect } from 'react';
import { api } from '../utils/api';

export function usePdfCompiler() {
  const [isCompiling, setIsCompiling] = useState(false);
  const [pdfData, setPdfData] = useState<string | null>(null);
  const [pdfPath, setPdfPath] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [log, setLog] = useState<string | null>(null);

  // Check for latest PDF on mount
  useEffect(() => {
    const checkLatestPdf = async () => {
      try {
        const result = await api.getLatestPdf();
        if (result.success && result.filename) {
          setPdfPath(result.filename);
          console.log('Found existing PDF:', result.filename);
        } else {
          console.log('No existing PDF found');
        }
      } catch (err) {
        console.log('Failed to check for existing PDF:', err);
      }
    };
    checkLatestPdf();
  }, []);

  const compile = useCallback(async (latex: string, enabledFrames: number[]) => {
    setIsCompiling(true);
    setError(null);
    setLog(null);

    const result = await api.compile(latex, enabledFrames);

    console.log('Compile result:', { success: result.success, hasPdf: !!result.pdf, pdfPath: result.pdfPath, error: result.error });

    setIsCompiling(false);

    if (result.success && result.pdf) {
      console.log('Setting PDF data, length:', result.pdf.length);
      setPdfData(result.pdf);
      if (result.pdfPath) {
        setPdfPath(result.pdfPath);
      }
      setLog(result.log || null);
      return true;
    } else {
      setError(result.error || 'Compilation failed');
      setLog(result.log || null);
      setPdfData(null);
      return false;
    }
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const clearPdf = useCallback(() => {
    setPdfData(null);
    setPdfPath(null);
    setLog(null);
    setError(null);
  }, []);

  return { isCompiling, pdfData, pdfPath, error, log, compile, clearError, clearPdf };
}
