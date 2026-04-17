import { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { useTranslation } from 'react-i18next';

interface DocumentListModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLoadDocument: (id: string, latex: string, title: string) => void;
  currentDocId?: string | null;
}

interface Document {
  id: string;
  title: string;
  updatedAt: string;
}

export function DocumentListModal({ isOpen, onClose, onLoadDocument, currentDocId }: DocumentListModalProps) {
  const { t } = useTranslation();
  const [documents, setDocuments] = useState<Document[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      loadDocuments();
    }
  }, [isOpen]);

  const loadDocuments = async () => {
    setLoading(true);
    setError(null);
    const result = await api.listDocuments();
    setLoading(false);
    if (result.success && result.documents) {
      setDocuments(result.documents);
    } else {
      setError(result.error || 'Failed to load documents');
    }
  };

  const handleLoad = async (doc: Document) => {
    const result = await api.loadDocument(doc.id);
    if (result.success && result.document) {
      onLoadDocument(result.document.id, result.document.latex, result.document.title);
      onClose();
    }
  };

  const handleDelete = async (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm(t('confirmDeleteDoc'))) return;
    const result = await api.deleteDocument(id);
    if (result.success) {
      setDocuments(documents.filter(d => d.id !== id));
    }
  };

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleString();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-2xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {t('loadDocument')}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          )}

          {error && (
            <div className="text-center py-8 text-red-500">{error}</div>
          )}

          {!loading && !error && documents.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              {t('noDocuments')}
            </div>
          )}

          {!loading && !error && documents.length > 0 && (
            <div className="space-y-2">
              {documents.map((doc) => (
                <div
                  key={doc.id}
                  onClick={() => handleLoad(doc)}
                  className={`p-4 rounded-lg border cursor-pointer transition-all hover:shadow-md ${
                    doc.id === currentDocId
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                      : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700/50 hover:border-blue-400'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-800 dark:text-gray-100 truncate">
                        {doc.title}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {formatDate(doc.updatedAt)}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      {doc.id === currentDocId && (
                        <span className="text-xs bg-blue-500 text-white px-2 py-1 rounded">
                          {t('current')}
                        </span>
                      )}
                      <button
                        onClick={(e) => handleDelete(doc.id, e)}
                        className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition-colors"
                        title={t('delete')}
                      >
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
