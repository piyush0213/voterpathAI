/**
 * VoterPath AI — Gemini Chat Route
 * 
 * Handles multi-turn conversations with Google Gemini 1.5 Flash.
 * Sends full conversation history each turn for context continuity.
 * Includes stricter rate limiting for AI endpoints.
 */

const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { getSystemPrompt } = require('../prompts/systemPrompt');

// Rate limiter specific to chat endpoint: 30 requests per minute
const chatLimiter = rateLimit({
  windowMs: 1 * 60 * 1000,
  max: 30,
  message: { error: 'Too many chat requests. Please wait a moment before trying again.' },
  standardHeaders: true,
  legacyHeaders: false,
});

router.use(chatLimiter);

/**
 * POST /api/chat
 * 
 * Body: {
 *   message: string,              — The user's current message
 *   history: Array<{role, parts}>, — Previous conversation turns
 *   language: string               — User's preferred language (default: 'English')
 * }
 * 
 * Returns: { response: string }
 */
router.post('/', async (req, res) => {
  try {
    const { message, history = [], language = 'English' } = req.body;

    // Input validation
    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({ error: 'Message is required and must be a non-empty string.' });
    }

    if (message.length > 5000) {
      return res.status(400).json({ error: 'Message too long. Please keep it under 5000 characters.' });
    }

    // Validate API key exists
    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key not configured. Please set GEMINI_API_KEY in .env' });
    }

    // Initialize Gemini
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    const model = genAI.getGenerativeModel({
      model: 'gemini-1.5-flash',
      systemInstruction: getSystemPrompt(language),
    });

    // Build conversation history for multi-turn chat
    // Gemini expects alternating user/model messages
    const chatHistory = history
      .filter(msg => msg.role && msg.parts)
      .map(msg => ({
        role: msg.role === 'assistant' ? 'model' : msg.role,
        parts: Array.isArray(msg.parts) ? msg.parts : [{ text: msg.parts }],
      }));

    // Start chat with history
    const chat = model.startChat({
      history: chatHistory,
      generationConfig: {
        maxOutputTokens: 2048,
        temperature: 0.7,
        topP: 0.9,
        topK: 40,
      },
    });

    // Send the current message
    const result = await chat.sendMessage(message);
    const response = result.response.text();

    res.json({ response });
  } catch (error) {
    console.error('Chat API error:', error.message);

    // Handle specific Gemini errors
    if (error.message?.includes('API_KEY')) {
      return res.status(401).json({ error: 'Invalid Gemini API key.' });
    }
    if (error.message?.includes('SAFETY')) {
      return res.status(400).json({ error: 'Message was blocked by safety filters. Please rephrase your question.' });
    }
    if (error.message?.includes('quota') || error.message?.includes('RATE_LIMIT')) {
      return res.status(429).json({ error: 'API rate limit reached. Please try again in a moment.' });
    }

    res.status(500).json({ error: 'Failed to get AI response. Please try again.' });
  }
});

module.exports = router;
