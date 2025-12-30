import { type Frame } from '../types';
import { useTranslation } from 'react-i18next';

interface FrameSelectorProps {
  frames: Frame[];
  enabledFrames: Set<number>;
  onToggleFrame: (id: number) => void;
  onSelectAll: () => void;
  onDeselectAll: () => void;
  isParsing: boolean;
}

export function FrameSelector({
  frames,
  enabledFrames,
  onToggleFrame,
  onSelectAll,
  onDeselectAll,
  isParsing,
}: FrameSelectorProps) {
  const { t } = useTranslation();
  const allSelected = frames.length > 0 && enabledFrames.size === frames.length;

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700">
      {/* Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
            {t('pages')} ({enabledFrames.size}/{frames.length})
          </h2>
          <div className="flex gap-2">
            <button
              onClick={onSelectAll}
              disabled={!frames.length || allSelected}
              className="px-3 py-1 text-sm bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:cursor-not-allowed transition-colors"
            >
              {t('selectAll')}
            </button>
            <button
              onClick={onDeselectAll}
              disabled={enabledFrames.size === 0}
              className="px-3 py-1 text-sm bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 rounded hover:bg-gray-300 dark:hover:bg-gray-600 disabled:bg-gray-100 dark:disabled:bg-gray-800 disabled:cursor-not-allowed transition-colors"
            >
              {t('deselectAll')}
            </button>
          </div>
        </div>
        {isParsing && (
          <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-2">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            {t('parsing')}
          </div>
        )}
      </div>

      {/* Frame List */}
      <div className="flex-1 overflow-y-auto p-3">
        {frames.length === 0 ? (
          <div className="text-center text-gray-500 dark:text-gray-400 py-8">
            {isParsing ? t('parsingFrames') : t('noFrames')}
          </div>
        ) : (
          <ul className="space-y-2">
            {frames.map((frame) => {
              const isEnabled = enabledFrames.has(frame.id);
              return (
                <li
                  key={frame.id}
                  className={`
                    group flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer
                    ${isEnabled
                      ? 'bg-blue-50 dark:bg-blue-900/30 border-blue-200 dark:border-blue-700 hover:bg-blue-100 dark:hover:bg-blue-900/50'
                      : 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-750'
                    }
                  `}
                  onClick={() => onToggleFrame(frame.id)}
                >
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() => onToggleFrame(frame.id)}
                    className="mt-1 w-4 h-4 text-blue-500 rounded focus:ring-blue-500 cursor-pointer"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                        {t('frameNumber', { number: frame.id + 1 })}
                      </span>
                      <span className={`
                        font-medium truncate
                        ${isEnabled ? 'text-gray-900 dark:text-gray-100' : 'text-gray-500 dark:text-gray-400'}
                      `}>
                        {frame.title || t('untitledFrame')}
                      </span>
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                      {t('line')} {frame.lineNumber}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
