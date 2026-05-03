/**
 * VoterPath AI — Main Application Component
 * 
 * Root component that handles routing, theme management, and language context.
 * Uses React Router for navigation and Framer Motion for page transitions.
 */

import React, { useState, useEffect, createContext } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Journey from './pages/Journey';
import Learn from './pages/Learn';
import BoothLocator from './components/BoothLocator';
import MythBuster from './components/MythBuster';

// ─── Language Context ────────────────────────────────────────
export const LanguageContext = createContext({
  language: 'English',
  setLanguage: () => {},
});

// ─── Theme Context ───────────────────────────────────────────
export const ThemeContext = createContext({
  isDark: false,
  toggleTheme: () => {},
});

/** Animated page wrapper for Framer Motion transitions */
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -12 }}
      transition={{ duration: 0.3, ease: 'easeInOut' }}
    >
      {children}
    </motion.div>
  );
}

/** AnimatePresence wrapper that uses location key */
function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageTransition><Home /></PageTransition>} />
        <Route path="/journey" element={<PageTransition><Journey /></PageTransition>} />
        <Route path="/booth-locator" element={<PageTransition><BoothLocator /></PageTransition>} />
        <Route path="/learn" element={<PageTransition><Learn /></PageTransition>} />
        <Route path="/myth-buster" element={<PageTransition><MythBuster /></PageTransition>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  // ─── Dark Mode ─────────────────────────────────────────────
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('voterpath-theme');
    if (saved) return saved === 'dark';
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    localStorage.setItem('voterpath-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  const toggleTheme = () => setIsDark(prev => !prev);

  // ─── Language ──────────────────────────────────────────────
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('voterpath-language') || 'English';
  });

  useEffect(() => {
    localStorage.setItem('voterpath-language', language);
  }, [language]);

  // ─── Handle calendar redirect from OAuth ───────────────────
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const calendarStatus = params.get('calendar');
    if (calendarStatus === 'success') {
      // Could show a toast notification here
      console.log('✅ Calendar event created successfully!');
      window.history.replaceState({}, '', window.location.pathname);
    } else if (calendarStatus === 'error') {
      console.error('❌ Calendar event creation failed:', params.get('msg'));
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  return (
    <ThemeContext.Provider value={{ isDark, toggleTheme }}>
      <LanguageContext.Provider value={{ language, setLanguage }}>
        <Router>
          <div className="min-h-screen bg-white dark:bg-[#0F1117] transition-colors duration-300">
            {/* Tricolor top bar */}
            <div className="tricolor-bar" />
            <Navbar />
            <main>
              <AnimatedRoutes />
            </main>
            {/* Footer */}
            <footer className="border-t border-gray-200 dark:border-gray-800 py-8 mt-20">
              <div className="max-w-7xl mx-auto px-4 text-center">
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  🗳️ VoterPath AI — Empowering every Indian voter with knowledge
                </p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-2">
                  This is an educational tool. For official information, visit{' '}
                  <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer"
                     className="text-saffron-500 hover:underline">
                    eci.gov.in
                  </a>
                </p>
              </div>
            </footer>
          </div>
        </Router>
      </LanguageContext.Provider>
    </ThemeContext.Provider>
  );
}
