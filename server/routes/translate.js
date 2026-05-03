/**
 * VoterPath AI — Google Translate Route
 * 
 * Proxies translation requests to Google Cloud Translation API v2.
 * Supports all 10 BharatSpeak languages.
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');

// Language code mapping for Google Translate API
const LANGUAGE_CODES = {
  'English': 'en',
  'Hindi': 'hi',
  'Tamil': 'ta',
  'Telugu': 'te',
  'Bengali': 'bn',
  'Marathi': 'mr',
  'Gujarati': 'gu',
  'Kannada': 'kn',
  'Malayalam': 'ml',
  'Punjabi': 'pa',
};

/**
 * POST /api/translate
 * 
 * Body: {
 *   text: string | string[],  — Text(s) to translate
 *   targetLanguage: string,    — Target language name (e.g., 'Hindi')
 *   sourceLanguage: string     — Source language name (default: 'English')
 * }
 * 
 * Returns: { translations: string[] }
 */
router.post('/', async (req, res) => {
  try {
    const { text, targetLanguage, sourceLanguage = 'English' } = req.body;

    // Input validation
    if (!text) {
      return res.status(400).json({ error: 'Text is required for translation.' });
    }
    if (!targetLanguage || !LANGUAGE_CODES[targetLanguage]) {
      return res.status(400).json({
        error: 'Invalid target language. Supported: ' + Object.keys(LANGUAGE_CODES).join(', '),
      });
    }

    // If target and source are the same, return the text as-is
    if (targetLanguage === sourceLanguage) {
      const texts = Array.isArray(text) ? text : [text];
      return res.json({ translations: texts });
    }

    if (!process.env.GOOGLE_TRANSLATE_API_KEY) {
      return res.status(500).json({ error: 'Translation API key not configured.' });
    }

    const targetCode = LANGUAGE_CODES[targetLanguage];
    const sourceCode = LANGUAGE_CODES[sourceLanguage];
    const texts = Array.isArray(text) ? text : [text];

    // Call Google Translate API v2
    const response = await axios.post(
      `https://translation.googleapis.com/language/translate/v2`,
      null,
      {
        params: {
          key: process.env.GOOGLE_TRANSLATE_API_KEY,
          q: texts,
          target: targetCode,
          source: sourceCode,
          format: 'text',
        },
      }
    );

    const translations = response.data.data.translations.map(t => t.translatedText);
    res.json({ translations });
  } catch (error) {
    console.error('Translation API error:', error.response?.data || error.message);

    if (error.response?.status === 403) {
      return res.status(403).json({ error: 'Translation API access denied. Check your API key.' });
    }

    res.status(500).json({ error: 'Translation failed. Please try again.' });
  }
});

/**
 * GET /api/translate/languages
 * Returns supported languages list
 */
router.get('/languages', (req, res) => {
  const languages = Object.entries(LANGUAGE_CODES).map(([name, code]) => ({
    name,
    code,
  }));
  res.json({ languages });
});

module.exports = router;
