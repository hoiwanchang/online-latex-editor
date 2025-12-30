import { useState, useEffect, useCallback } from 'react';
import { api, type UploadedImage } from '../utils/api';
import { useTranslation } from 'react-i18next';

interface ImageManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onImageSelect?: (filename: string) => void;
}

export function ImageManager({ isOpen, onClose, onImageSelect }: ImageManagerProps) {
  const { t } = useTranslation();
  const [images, setImages] = useState<UploadedImage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadStatus, setUploadStatus] = useState<string | null>(null);
  const [selectedImages, setSelectedImages] = useState<Set<string>>(new Set());

  const loadImages = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    const result = await api.listImages();
    setIsLoading(false);

    if (result.success && result.images) {
      setImages(result.images);
    } else {
      setError(result.error || 'Failed to load images');
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      loadImages();
    }
  }, [isOpen, loadImages]);

  // Reset selection when modal opens
  useEffect(() => {
    if (isOpen) {
      setSelectedImages(new Set());
    }
  }, [isOpen]);

  const handleFileSelect = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList = Array.from(files);
    setIsUploading(true);
    setUploadProgress(0);
    setError(null);
    setUploadStatus(t('uploading', { count: fileList.length }));

    // Simulate progress
    const progressInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 100);

    const result = await api.uploadImages(fileList);

    clearInterval(progressInterval);
    setUploadProgress(100);
    setIsUploading(false);

    if (result.success) {
      setUploadStatus(t('successfullyUploaded', { count: result.count }));
      await loadImages();
      setTimeout(() => {
        setUploadProgress(0);
        setUploadStatus(null);
      }, 2000);
      // Reset file input
      e.target.value = '';
    } else {
      setError(result.error || 'Upload failed');
      setUploadStatus(null);
      setUploadProgress(0);
    }
  }, [loadImages, t]);

  const handleDeleteImage = useCallback(async (filename: string) => {
    if (!confirm(t('deleteConfirm', { filename }))) return;

    const result = await api.deleteImage(filename);
    if (result.success) {
      setSelectedImages((prev) => {
        const next = new Set(prev);
        next.delete(filename);
        return next;
      });
      await loadImages();
    } else {
      setError(result.error || 'Delete failed');
    }
  }, [loadImages]);

  const handleToggleSelect = useCallback((filename: string) => {
    setSelectedImages((prev) => {
      const next = new Set(prev);
      if (next.has(filename)) {
        next.delete(filename);
      } else {
        next.add(filename);
      }
      return next;
    });
  }, []);

  const handleSelectAll = useCallback(() => {
    setSelectedImages(new Set(images.map((img) => img.name)));
  }, [images]);

  const handleDeselectAll = useCallback(() => {
    setSelectedImages(new Set());
  }, []);

  const handleBatchDelete = useCallback(async () => {
    if (selectedImages.size === 0) return;
    const count = selectedImages.size;
    if (!confirm(t('deleteSelectedConfirm', { count }))) return;

    const result = await api.deleteImages(Array.from(selectedImages));
    if (result.success) {
      setSelectedImages(new Set());
      await loadImages();
    } else {
      setError(result.error || 'Delete failed');
    }
  }, [selectedImages, loadImages, t]);

  const handleInsertImage = useCallback((filename: string) => {
    onImageSelect?.(filename);
    onClose();
  }, [onImageSelect, onClose]);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100">{t('imageManager')}</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {t('imageManagerDesc')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6 text-gray-500 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {/* Upload Section */}
          <div className="mb-6 p-6 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg hover:border-blue-400 dark:hover:border-blue-500 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <label className="block">
                  <span className="sr-only">{t('chooseFiles')}</span>
                  <input
                    type="file"
                    accept="image/*,.pdf,.eps,.svg"
                    multiple
                    onChange={handleFileSelect}
                    disabled={isUploading}
                    className="block w-full text-sm text-gray-500 dark:text-gray-400
                      file:mr-4 file:py-2 file:px-4
                      file:rounded-lg file:border-0
                      file:text-sm file:font-semibold
                      file:bg-blue-50 dark:file:bg-blue-900/30 file:text-blue-700 dark:file:text-blue-300
                      hover:file:bg-blue-100 dark:hover:file:bg-blue-900/50
                      disabled:opacity-50 disabled:cursor-not-allowed
                    "
                  />
                </label>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  {t('supportedFormats')}
                </p>
              </div>
              {isUploading && (
                <div className="ml-4 flex items-center gap-3">
                  <div className="w-32 h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-600 dark:text-gray-400">{uploadProgress}%</span>
                </div>
              )}
            </div>
            {uploadStatus && (
              <div className="mt-3 text-sm text-green-600 dark:text-green-400 font-medium">
                {uploadStatus}
              </div>
            )}
          </div>

          {/* Error Message */}
          {error && (
            <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg flex items-center gap-3">
              <svg className="w-5 h-5 text-red-500 dark:text-red-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span className="text-sm text-red-600 dark:text-red-400">{error}</span>
              <button onClick={() => setError(null)} className="ml-auto">
                <svg className="w-4 h-4 text-red-400 dark:text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          )}

          {/* Images Grid */}
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <button
                onClick={handleSelectAll}
                disabled={images.length === 0}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {t('selectAllBtn')}
              </button>
              <button
                onClick={handleDeselectAll}
                disabled={selectedImages.size === 0}
                className="px-3 py-1.5 text-sm bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {t('deselectAllBtn')}
              </button>
              {selectedImages.size > 0 && (
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {t('selectedCount', { count: selectedImages.size })}
                </span>
              )}
            </div>
            {selectedImages.size > 0 && (
              <button
                onClick={handleBatchDelete}
                className="px-4 py-1.5 text-sm bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                {t('deleteSelected')}
              </button>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : images.length === 0 ? (
            <div className="text-center py-12">
              <svg className="w-16 h-16 text-gray-300 dark:text-gray-700 mx-auto mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <p className="text-gray-500 dark:text-gray-400">{t('noImages')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {images.map((image) => (
                <div
                  key={image.name}
                  className={`group relative bg-gray-50 dark:bg-gray-750 rounded-lg overflow-hidden border transition-colors ${
                    selectedImages.has(image.name)
                      ? 'border-blue-500 ring-2 ring-blue-200 dark:ring-blue-700'
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-400 dark:hover:border-blue-500'
                  }`}
                >
                  {/* Checkbox overlay */}
                  <div className="absolute top-2 left-2 z-10">
                    <input
                      type="checkbox"
                      checked={selectedImages.has(image.name)}
                      onChange={() => handleToggleSelect(image.name)}
                      className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 focus:ring-blue-500 cursor-pointer"
                    />
                  </div>

                  {/* Preview */}
                  <div className="aspect-square flex items-center justify-center bg-white dark:bg-gray-800 p-2">
                    <img
                      src={api.getImageUrl(image.name)}
                      alt={image.name}
                      className="max-w-full max-h-full object-contain"
                      loading="lazy"
                    />
                  </div>

                  {/* Info */}
                  <div className="p-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700">
                    <p className="text-sm font-medium text-gray-800 dark:text-gray-100 truncate" title={image.name}>
                      {image.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatFileSize(image.size)}</p>
                  </div>

                  {/* Actions */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                    <button
                      onClick={() => handleInsertImage(image.name)}
                      className="px-3 py-2 bg-blue-500 text-white text-sm rounded-lg hover:bg-blue-600 transition-colors"
                      title={t('insertIntoLatex')}
                    >
                      {t('insert')}
                    </button>
                    <button
                      onClick={() => handleDeleteImage(image.name)}
                      className="p-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                      title={t('deleteImage')}
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>

                  {/* Copy filename button */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(image.name);
                    }}
                    className="absolute top-2 right-2 p-1.5 bg-white/90 dark:bg-gray-800/90 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white dark:hover:bg-gray-700"
                    title={t('copyFilename')}
                  >
                    <svg className="w-4 h-4 text-gray-600 dark:text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 flex justify-between items-center">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {images.length} {t('imagesCount')}
          </p>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors font-medium"
          >
            {t('close')}
          </button>
        </div>
      </div>
    </div>
  );
}
