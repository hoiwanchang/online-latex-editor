import { useState, useCallback, useEffect } from 'react';
import type { Frame } from '../types';
import { api } from '../utils/api';

export function useLatexParser(latex: string) {
  const [frames, setFrames] = useState<Frame[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const parseLatex = useCallback(async () => {
    if (!latex.trim()) {
      setFrames([]);
      return;
    }

    setIsParsing(true);
    setParseError(null);

    const result = await api.parseFrames(latex);

    setIsParsing(false);

    if (result.success && result.frames) {
      setFrames(result.frames);
    } else {
      setParseError(result.error || 'Parse failed');
      setFrames([]);
    }
  }, [latex]);

  // Auto-parse when latex changes (debounced)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      parseLatex();
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [parseLatex]);

  return { frames, isParsing, parseError, parseLatex };
}
