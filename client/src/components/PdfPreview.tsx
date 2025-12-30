import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { api } from '../utils/api';

interface PdfPreviewProps {
  pdfData: string | null;
  pdfPath: string | null;
  error: string | null;
  isLoading: boolean;
}

export function PdfPreview({ pdfData, pdfPath, error, isLoading }: PdfPreviewProps) {
  const { t } = useTranslation();
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  // Cleanup object URL on unmount or change
  useEffect(() => {
    return () => {
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, [pdfData, pdfPath]);

  // Update PDF URL when data changes
  useEffect(() => {
    // Cleanup previous URL
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }

    if (pdfData) {
      // Create blob URL from base64 data
      const binaryString = atob(pdfData);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'application/pdf' });
      const url = URL.createObjectURL(blob);
      objectUrlRef.current = url;
      setPdfUrl(url);
    } else if (pdfPath) {
      // Use API URL for persistent PDF
      setPdfUrl(api.getPdfUrl(pdfPath));
    } else {
      setPdfUrl(null);
    }
  }, [pdfData, pdfPath]);

  const handleDownload = useCallback(() => {
    if (!pdfUrl) return;

    const a = document.createElement('a');
    a.href = pdfUrl;
    a.download = 'document.pdf';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }, [pdfUrl]);

  if (error) {
    return (
      <div className="flex flex-col h-full bg-red-50 dark:bg-red-900/20 items-center justify-center p-8">
        <div className="text-red-600 dark:text-red-400 text-center max-w-md">
          <svg className="w-16 h-16 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h3 className="text-xl font-semibold mb-2">{t('compilationError')}</h3>
          <p className="text-sm whitespace-pre-wrap">{error}</p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 items-center justify-center">
        <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
        <p className="text-gray-600 dark:text-gray-400">{t('compiling')}</p>
      </div>
    );
  }

  if (!pdfData && !pdfPath) {
    return (
      <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 items-center justify-center">
        <svg className="w-24 h-24 text-gray-300 dark:text-gray-700 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <p className="text-gray-500 dark:text-gray-400">{t('compileToPreview')}</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-gray-700 dark:bg-gray-900">
      {/* Toolbar */}
      <div className="p-3 bg-gray-800 flex items-center justify-between flex-shrink-0">
        <span className="text-white text-sm">
          PDF Preview (Native Viewer)
        </span>
        <button
          onClick={handleDownload}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition-colors text-sm font-medium"
        >
          {t('downloadPdf')}
        </button>
      </div>

      {/* Native PDF Viewer using iframe */}
      <div className="flex-1 overflow-hidden">
        {pdfUrl ? (
          <iframe
            ref={iframeRef}
            src={pdfUrl}
            className="w-full h-full border-0"
            title="PDF Preview"
          />
        ) : (
          <div className="flex items-center justify-center h-full">
            <p className="text-gray-400">Loading PDF...</p>
          </div>
        )}
      </div>
    </div>
  );
}
