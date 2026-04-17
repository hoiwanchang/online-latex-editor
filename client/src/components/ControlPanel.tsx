import { useTranslation } from 'react-i18next';

type Theme = 'light' | 'dark';

interface ControlPanelProps {
  onCompile: () => void;
  onExportZip: () => void;
  onOpenImages: () => void;
  onOpenDocumentList: () => void;
  onSaveAs: () => void;
  isCompiling: boolean;
  enabledFrameCount: number;
  totalFrameCount: number;
  imageCount?: number;
  isSaving?: boolean;
  lastSaved?: Date | null;
  theme: Theme;
  onToggleTheme: () => void;
  onToggleLanguage: () => void;
}

export function ControlPanel({
  onCompile,
  onExportZip,
  onOpenImages,
  onOpenDocumentList,
  onSaveAs,
  isCompiling,
  enabledFrameCount,
  totalFrameCount,
  imageCount = 0,
  isSaving = false,
  lastSaved,
  theme,
  onToggleTheme,
  onToggleLanguage,
}: ControlPanelProps) {
  const { t, i18n } = useTranslation();

  const formatLastSaved = (date: Date | null | undefined): string => {
    if (!date) return '';
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffSecs = Math.floor(diffMs / 1000);
    const diffMins = Math.floor(diffSecs / 60);

    if (diffSecs < 10) return t('justSaved');
    if (diffSecs < 60) return t('savedTimeAgo', { time: `${diffSecs}s` });
    if (diffMins < 60) return t('savedTimeAgo', { time: `${diffMins}m` });
    return t('savedTimeAgo', { time: date.toLocaleTimeString() });
  };

  return (
    <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
        {/* Title */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800 dark:text-gray-100">{t('appName')}</h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
              {enabledFrameCount} / {totalFrameCount} {t('pagesSelected')} · {imageCount} {t('imagesCount')}
              {(isSaving || lastSaved) && (
                <>
                  <span>·</span>
                  {isSaving ? (
                    <span className="flex items-center gap-1 text-blue-600 dark:text-blue-400">
                      <div className="w-3 h-3 border-2 border-blue-600 dark:border-blue-400 border-t-transparent rounded-full animate-spin" />
                      {t('saving')}
                    </span>
                  ) : (
                    <span className="text-green-600 dark:text-green-400">{formatLastSaved(lastSaved)}</span>
                  )}
                </>
              )}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-3">
          {/* Save As */}
          <button
            onClick={onSaveAs}
            className="px-4 py-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            {t('saveAs')}
          </button>
          {/* Open Document List */}
          <button
            onClick={onOpenDocumentList}
            className="px-4 py-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 19a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1M5 19h14a2 2 0 002-2v-5a2 2 0 00-2-2H9a2 2 0 00-2 2v5a2 2 0 01-2 2z" />
            </svg>
            {t('open')}
          </button>
          {/* Language Toggle */}
          <button
            onClick={onToggleLanguage}
            className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
            title={i18n.language === 'en' ? '切换到中文' : 'Switch to English'}
          >
            {i18n.language === 'en' ? 'EN' : '中'}
          </button>
          {/* Theme Toggle */}
          <button
            onClick={onToggleTheme}
            className="p-2 text-gray-600 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
            title={theme === 'light' ? t('switchToDark') : t('switchToLight')}
          >
            {theme === 'light' ? (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
              </svg>
            ) : (
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            )}
          </button>
          <button
            onClick={onExportZip}
            className="px-4 py-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            {t('exportZip')}
          </button>
          <button
            onClick={onOpenImages}
            className="px-4 py-2 text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors font-medium flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            {t('images')}
          </button>
          <button
            onClick={onCompile}
            disabled={isCompiling || enabledFrameCount === 0}
            className={`
              px-6 py-2 rounded-lg font-medium flex items-center gap-2 transition-all
              ${isCompiling || enabledFrameCount === 0
                ? 'bg-gray-300 dark:bg-gray-700 text-gray-500 dark:text-gray-400 cursor-not-allowed'
                : 'bg-blue-500 text-white hover:bg-blue-600 hover:shadow-lg'
              }
            `}
          >
            {isCompiling ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                {t('compiling')}
              </>
            ) : (
              <>
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t('compile')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
