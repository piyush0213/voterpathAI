/**
 * ChatAssistant — Main AI chat interface powered by Google Gemini.
 * Features typing indicator, quick-action chips, journey sidebar, and markdown rendering.
 */

import React, { useState, useRef, useEffect, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Trash2, MessageCircle, Sparkles, ChevronRight, Bot, User, Loader2 } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import useGemini from '../hooks/useGemini';
import { LanguageContext } from '../App';

/** Quick-action chips displayed below the input */
const QUICK_ACTIONS = [
  { label: '✅ Am I eligible?', message: 'Am I eligible to vote in Indian elections? Can you walk me through the requirements?' },
  { label: '📍 Find my booth', message: 'How can I find my assigned polling booth?' },
  { label: '📝 How to register', message: 'How do I register for a Voter ID (EPIC)? Please give me step-by-step instructions.' },
  { label: '📅 Election dates', message: 'What are the upcoming election dates in India?' },
  { label: '❓ What is NOTA?', message: 'What is NOTA and how does it work in Indian elections?' },
  { label: '🗳️ EVM & VVPAT', message: 'How do EVM and VVPAT machines work? Are they secure?' },
];

/** Journey topics tracked from conversation */
const JOURNEY_TOPICS = [
  { key: 'eligibility', label: 'Eligibility Check', keywords: ['eligible', 'eligibility', 'qualify', 'age', 'citizen'] },
  { key: 'registration', label: 'Voter Registration', keywords: ['register', 'registration', 'form 6', 'epic', 'voter id', 'enroll'] },
  { key: 'booth', label: 'Booth Information', keywords: ['booth', 'polling station', 'where to vote', 'location'] },
  { key: 'documents', label: 'Documents Ready', keywords: ['document', 'id proof', 'aadhaar', 'passport', 'identity'] },
  { key: 'process', label: 'Voting Process', keywords: ['how to vote', 'voting process', 'evm', 'vvpat', 'button', 'ballot'] },
  { key: 'schedule', label: 'Election Schedule', keywords: ['schedule', 'date', 'when', 'timeline', 'nomination', 'polling day'] },
  { key: 'rights', label: 'Know Your Rights', keywords: ['rights', 'article 326', 'nota', 'secret', 'compulsory'] },
];

export default function ChatAssistant() {
  const { messages, isLoading, sendMessage, clearChat } = useGemini();
  const { language } = useContext(LanguageContext);
  const [input, setInput] = useState('');
  const [journeyProgress, setJourneyProgress] = useState(new Set());
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Track journey progress based on conversation topics
  useEffect(() => {
    const allText = messages.map(m => m.parts?.[0]?.text || '').join(' ').toLowerCase();
    const newProgress = new Set(journeyProgress);

    JOURNEY_TOPICS.forEach(topic => {
      if (topic.keywords.some(kw => allText.includes(kw))) {
        newProgress.add(topic.key);
      }
    });

    if (newProgress.size !== journeyProgress.size) {
      setJourneyProgress(newProgress);
    }
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const msg = input;
    setInput('');
    await sendMessage(msg, language);
    inputRef.current?.focus();
  };

  const handleQuickAction = async (message) => {
    if (isLoading) return;
    await sendMessage(message, language);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-7xl mx-auto p-4">
      {/* Journey Sidebar */}
      <aside className="lg:w-64 shrink-0" aria-label="Voter journey progress">
        <div className="sticky top-24 bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-5 shadow-sm">
          <h3 className="font-heading font-semibold text-sm text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-4">
            🗺️ Your Journey
          </h3>
          <div className="space-y-2">
            {JOURNEY_TOPICS.map(topic => {
              const completed = journeyProgress.has(topic.key);
              return (
                <div
                  key={topic.key}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-300
                    ${completed
                      ? 'bg-india-green/10 text-india-green dark:text-green-400'
                      : 'text-gray-400 dark:text-gray-500'
                    }`}
                >
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all
                    ${completed
                      ? 'border-india-green bg-india-green text-white'
                      : 'border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    {completed && (
                      <motion.svg initial={{ scale: 0 }} animate={{ scale: 1 }} className="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                        <polyline points="20 6 9 17 4 12" />
                      </motion.svg>
                    )}
                  </div>
                  <span className={completed ? 'font-medium' : ''}>{topic.label}</span>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-4 border-t border-gray-100 dark:border-gray-800">
            <p className="text-xs text-gray-400">
              {journeyProgress.size}/{JOURNEY_TOPICS.length} topics explored
            </p>
            <div className="mt-2 h-1.5 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-gradient-to-r from-saffron-500 to-india-green rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${(journeyProgress.size / JOURNEY_TOPICS.length) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
        </div>
      </aside>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden"
           style={{ minHeight: '70vh', maxHeight: '85vh' }}>
        {/* Chat Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-gray-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-saffron-500 to-saffron-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="font-heading font-semibold text-gray-900 dark:text-white">VoterPath AI</h2>
              <p className="text-xs text-gray-400">Your election guide • Powered by Gemini</p>
            </div>
          </div>
          {messages.length > 0 && (
            <button
              onClick={clearChat}
              id="clear-chat"
              className="p-2 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
              aria-label="Clear chat history"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4" role="log" aria-label="Chat messages">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center py-12">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-saffron-100 to-saffron-50 dark:from-saffron-900/30 dark:to-saffron-800/10 flex items-center justify-center mb-5">
                <MessageCircle className="w-10 h-10 text-saffron-500" />
              </div>
              <h3 className="font-heading text-xl font-semibold text-gray-800 dark:text-gray-200 mb-2">
                Namaste! 🙏
              </h3>
              <p className="text-gray-500 dark:text-gray-400 max-w-md text-sm leading-relaxed">
                I'm VoterPath AI, your personal election guide. Ask me anything about voting in India — 
                from registration to polling day. I'm here to help!
              </p>
            </div>
          )}

          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`flex gap-3 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role !== 'user' && (
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-saffron-500 to-saffron-600 flex items-center justify-center shrink-0 mt-1">
                  <Bot className="w-4 h-4 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] px-4 py-3 rounded-2xl text-sm leading-relaxed
                  ${msg.role === 'user'
                    ? 'bg-saffron-500 text-white rounded-br-md'
                    : msg.isError
                      ? 'bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-800 rounded-bl-md'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-bl-md'
                  }`}
              >
                {msg.role === 'user' ? (
                  <p>{msg.parts?.[0]?.text}</p>
                ) : (
                  <div className="chat-message">
                    <ReactMarkdown>{msg.parts?.[0]?.text || ''}</ReactMarkdown>
                  </div>
                )}
              </div>
              {msg.role === 'user' && (
                <div className="w-8 h-8 rounded-lg bg-india-navy flex items-center justify-center shrink-0 mt-1">
                  <User className="w-4 h-4 text-white" />
                </div>
              )}
            </motion.div>
          ))}

          {/* Typing Indicator */}
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex gap-3 items-start"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-saffron-500 to-saffron-600 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl rounded-bl-md px-5 py-4">
                <div className="flex gap-1.5">
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                  <span className="typing-dot" />
                </div>
              </div>
            </motion.div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Action Chips */}
        {messages.length === 0 && (
          <div className="px-5 pb-3">
            <div className="flex flex-wrap gap-2">
              {QUICK_ACTIONS.map((action, i) => (
                <motion.button
                  key={i}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  onClick={() => handleQuickAction(action.message)}
                  className="px-3 py-1.5 rounded-full text-xs font-medium border border-gray-200 dark:border-gray-700
                             text-gray-600 dark:text-gray-300 hover:border-saffron-300 hover:text-saffron-600
                             dark:hover:border-saffron-600 dark:hover:text-saffron-400 transition-colors"
                >
                  {action.label}
                </motion.button>
              ))}
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="border-t border-gray-100 dark:border-gray-800 p-4">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything about Indian elections..."
                id="chat-input"
                rows={1}
                className="w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700
                           text-gray-800 dark:text-gray-200 placeholder-gray-400 text-sm resize-none
                           focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500 transition-all"
                style={{ maxHeight: '120px' }}
                aria-label="Type your message"
              />
            </div>
            <button
              onClick={handleSend}
              disabled={!input.trim() || isLoading}
              id="send-message"
              className="p-3 rounded-xl bg-saffron-500 text-white shadow-lg hover:bg-saffron-600 
                         disabled:opacity-50 disabled:cursor-not-allowed transition-all
                         hover:shadow-saffron-500/30"
              aria-label="Send message"
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="text-[10px] text-gray-400 mt-2 text-center">
            VoterPath AI may provide general guidance. Always verify with official ECI sources.
          </p>
        </div>
      </div>
    </div>
  );
}
