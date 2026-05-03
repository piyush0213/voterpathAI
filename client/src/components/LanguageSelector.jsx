/**
 * LanguageSelector — BharatSpeak mode language picker.
 * Dropdown with 10 Indian languages, each with its native script preview.
 */

import React, { useState, useContext, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Globe, Check, ChevronDown } from 'lucide-react';
import { LanguageContext } from '../App';

const LANGUAGES = [
  { name: 'English', native: 'English', script: 'Aa' },
  { name: 'Hindi', native: 'हिन्दी', script: 'अ' },
  { name: 'Tamil', native: 'தமிழ்', script: 'அ' },
  { name: 'Telugu', native: 'తెలుగు', script: 'అ' },
  { name: 'Bengali', native: 'বাংলা', script: 'অ' },
  { name: 'Marathi', native: 'मराठी', script: 'म' },
  { name: 'Gujarati', native: 'ગુજરાતી', script: 'ગ' },
  { name: 'Kannada', native: 'ಕನ್ನಡ', script: 'ಕ' },
  { name: 'Malayalam', native: 'മലയാളം', script: 'മ' },
  { name: 'Punjabi', native: 'ਪੰਜਾਬੀ', script: 'ਪ' },
];

export default function LanguageSelector() {
  const [isOpen, setIsOpen] = useState(false);
  const { language, setLanguage } = useContext(LanguageContext);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedLang = LANGUAGES.find(l => l.name === language) || LANGUAGES[0];

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        id="language-selector"
        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium
                   text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        aria-label="Select language"
        aria-expanded={isOpen}
        aria-haspopup="listbox"
      >
        <Globe className="w-4 h-4" />
        <span className="hidden sm:inline">{selectedLang.native}</span>
        <span className="sm:hidden text-base">{selectedLang.script}</span>
        <ChevronDown className={`w-3.5 h-3.5 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.15 }}
            className="absolute right-0 mt-2 w-56 py-1 rounded-xl bg-white dark:bg-gray-900 shadow-xl
                       border border-gray-200 dark:border-gray-700 overflow-hidden z-50"
            role="listbox"
            aria-label="Language options"
          >
            <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800">
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                🇮🇳 BharatSpeak Mode
              </p>
            </div>
            {LANGUAGES.map(lang => (
              <button
                key={lang.name}
                onClick={() => {
                  setLanguage(lang.name);
                  setIsOpen(false);
                }}
                role="option"
                aria-selected={language === lang.name}
                className={`w-full flex items-center gap-3 px-3 py-2.5 text-left text-sm transition-colors
                  ${language === lang.name
                    ? 'bg-saffron-50 dark:bg-saffron-900/20 text-saffron-600 dark:text-saffron-400'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800'
                  }`}
              >
                <span className="w-7 h-7 rounded-lg bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-base font-medium">
                  {lang.script}
                </span>
                <div className="flex-1">
                  <p className="font-medium">{lang.native}</p>
                  <p className="text-xs text-gray-400">{lang.name}</p>
                </div>
                {language === lang.name && <Check className="w-4 h-4 text-saffron-500" />}
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
