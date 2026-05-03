/**
 * useTranslation — Custom hook for translating text via the Google Translate proxy.
 * Manages translation state and caches results to reduce API calls.
 */

import { useState, useCallback, useRef } from 'react';

const API_URL = '/api/translate';

export default function useTranslation() {
  const [isTranslating, setIsTranslating] = useState(false);
  const [error, setError] = useState(null);
  const cacheRef = useRef(new Map());

  /**
   * Translates text to the target language.
   * Results are cached to avoid redundant API calls.
   * 
   * @param {string|string[]} text - Text(s) to translate
   * @param {string} targetLanguage - Target language name (e.g., 'Hindi')
   * @param {string} sourceLanguage - Source language name (default: 'English')
   * @returns {string[]|null} Translated texts, or null on error
   */
  const translate = useCallback(async (text, targetLanguage, sourceLanguage = 'English') => {
    if (!text || targetLanguage === sourceLanguage) {
      return Array.isArray(text) ? text : [text];
    }

    // Check cache
    const cacheKey = `${JSON.stringify(text)}_${targetLanguage}_${sourceLanguage}`;
    if (cacheRef.current.has(cacheKey)) {
      return cacheRef.current.get(cacheKey);
    }

    setError(null);
    setIsTranslating(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, targetLanguage, sourceLanguage }),
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Translation failed');
      }

      const data = await response.json();

      // Cache the result
      cacheRef.current.set(cacheKey, data.translations);

      setIsTranslating(false);
      return data.translations;
    } catch (err) {
      setError(err.message);
      setIsTranslating(false);
      return null;
    }
  }, []);

  /**
   * Batch translate multiple texts
   */
  const translateBatch = useCallback(async (texts, targetLanguage) => {
    return translate(texts, targetLanguage);
  }, [translate]);

  /**
   * Clear translation cache
   */
  const clearCache = useCallback(() => {
    cacheRef.current.clear();
  }, []);

  return {
    translate,
    translateBatch,
    isTranslating,
    error,
    clearCache,
  };
}
