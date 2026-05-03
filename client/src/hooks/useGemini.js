/**
 * useGemini — Custom hook for interacting with VoterPath AI's Gemini chat backend.
 * Manages conversation history, loading states, and error handling.
 */

import { useState, useCallback, useRef } from 'react';

const API_URL = '/api/chat';

export default function useGemini() {
  const [messages, setMessages] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  /**
   * Sends a message to the Gemini backend and appends the response.
   * Maintains full conversation history for multi-turn context.
   * 
   * @param {string} userMessage - The user's message text
   * @param {string} language - The user's preferred language (default: 'English')
   * @returns {string|null} The AI's response text, or null on error
   */
  const sendMessage = useCallback(async (userMessage, language = 'English') => {
    if (!userMessage.trim()) return null;

    // Cancel any in-flight request
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    abortControllerRef.current = new AbortController();

    setError(null);
    setIsLoading(true);

    // Add user message to history immediately for UI responsiveness
    const userMsg = { role: 'user', parts: [{ text: userMessage }], timestamp: Date.now() };
    setMessages(prev => [...prev, userMsg]);

    try {
      // Build history for the API (exclude the message we just added, it goes as 'message')
      const history = messages.map(msg => ({
        role: msg.role,
        parts: msg.parts,
      }));

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage,
          history,
          language,
        }),
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || `Server error: ${response.status}`);
      }

      const data = await response.json();
      const aiMsg = {
        role: 'assistant',
        parts: [{ text: data.response }],
        timestamp: Date.now(),
      };

      setMessages(prev => [...prev, aiMsg]);
      setIsLoading(false);
      return data.response;
    } catch (err) {
      if (err.name === 'AbortError') {
        setIsLoading(false);
        return null;
      }

      const errorMsg = err.message || 'Failed to get response. Please try again.';
      setError(errorMsg);
      setIsLoading(false);

      // Add error message to chat for visibility
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          parts: [{ text: `⚠️ Sorry, I encountered an error: ${errorMsg}` }],
          timestamp: Date.now(),
          isError: true,
        },
      ]);

      return null;
    }
  }, [messages]);

  /**
   * Clears the conversation history
   */
  const clearChat = useCallback(() => {
    setMessages([]);
    setError(null);
  }, []);

  /**
   * Cancels an in-flight request
   */
  const cancelRequest = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
  }, []);

  return {
    messages,
    isLoading,
    error,
    sendMessage,
    clearChat,
    cancelRequest,
  };
}
