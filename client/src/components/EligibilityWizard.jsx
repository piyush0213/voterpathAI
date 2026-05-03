/**
 * EligibilityWizard — 6-step interactive quiz to determine voter eligibility.
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, ChevronLeft, CheckCircle, XCircle, HelpCircle, ExternalLink, RotateCcw } from 'lucide-react';

const STEPS = [
  { id: 'citizen', question: 'Are you an Indian citizen?', type: 'yesno', tooltip: 'You must be a citizen of India to vote in Indian elections.' },
  { id: 'age', question: 'What is your age?', type: 'number', tooltip: 'You must be 18 years or older as of January 1 of the qualifying year.' },
  { id: 'resident', question: 'Are you ordinarily resident in India?', type: 'choice', options: [{ value: 'yes', label: 'Yes, I live in India' }, { value: 'nri', label: 'I am an NRI' }, { value: 'overseas', label: 'Overseas Citizen' }] },
  { id: 'disqualified', question: 'Have you been disqualified under RPA 1951?', type: 'yesno', tooltip: 'Representation of the People Act, 1951 — disqualification may apply due to conviction for certain offences, corrupt practices, or holding a government contract.' },
  { id: 'epic', question: 'Do you already have a Voter ID (EPIC)?', type: 'choice', options: [{ value: 'yes', label: 'Yes, I have it' }, { value: 'no', label: 'No, I don\'t' }, { value: 'unknown', label: 'I\'m not sure' }] },
];

function getResult(answers) {
  if (answers.citizen === 'no') return 'ineligible_citizen';
  if (answers.age < 18) return 'ineligible_age';
  if (answers.disqualified === 'yes') return 'ineligible_disqualified';
  if (answers.resident === 'nri' || answers.resident === 'overseas') return 'nri';
  if (answers.epic === 'yes') return 'ready';
  return 'eligible_no_epic';
}

const RESULTS = {
  ready: { icon: '🎉', title: "You're all set to vote!", color: 'green', message: 'You are a registered voter. Here\'s what to do on polling day:', steps: ['1. Find your assigned polling booth (use our Booth Locator)', '2. Carry your Voter ID or any accepted photo ID', '3. Visit the booth between 7 AM - 6 PM', '4. Follow the polling officer\'s instructions', '5. Cast your vote on the EVM and verify with VVPAT'] },
  eligible_no_epic: { icon: '✅', title: "You're eligible! Let's get you registered.", color: 'saffron', message: 'You meet all requirements. Register in 3 easy steps:', steps: ['1. Visit voters.eci.gov.in or download the Voter Helpline App', '2. Fill Form 6 with your photo, age proof, and address proof', '3. Submit and wait for BLO verification (7-15 days)'], link: { url: 'https://voters.eci.gov.in', label: 'Register Now on ECI Portal' } },
  nri: { icon: '🌍', title: 'You can vote as an overseas voter!', color: 'blue', message: 'NRIs can register under Form 6A:', steps: ['1. Fill Form 6A on the NVSP portal', '2. Provide passport copy and address proof abroad', '3. You must vote in person at your constituency booth', '4. No postal ballot for overseas voters (as of current rules)'], link: { url: 'https://www.nvsp.in', label: 'Apply via NVSP Portal' } },
  ineligible_citizen: { icon: '⚠️', title: 'Citizenship Required', color: 'red', message: 'Only Indian citizens can vote in Indian elections. If you believe this is an error, check with your local ECI office.', steps: [] },
  ineligible_age: { icon: '📅', title: 'You need to be 18+', color: 'amber', message: 'You must be at least 18 years old as of January 1 of the election year. But you can still prepare!', steps: ['1. Learn about the election process', '2. Gather your documents in advance', '3. Register as soon as you turn 18'] },
  ineligible_disqualified: { icon: '⚖️', title: 'Disqualification Notice', color: 'red', message: 'If you have been disqualified under the Representation of the People Act, 1951, your voting rights may be suspended. Contact your local ECI office for clarification.', steps: [] },
};

export default function EligibilityWizard() {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [showResult, setShowResult] = useState(false);
  const [showTooltip, setShowTooltip] = useState(false);

  const step = STEPS[currentStep];

  const handleAnswer = (value) => {
    const newAnswers = { ...answers, [step.id]: value };
    setAnswers(newAnswers);
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResult(true);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) setCurrentStep(currentStep - 1);
  };

  const handleRestart = () => {
    setCurrentStep(0);
    setAnswers({});
    setShowResult(false);
  };

  const result = showResult ? RESULTS[getResult(answers)] : null;

  return (
    <div className="max-w-xl mx-auto">
      <AnimatePresence mode="wait">
        {!showResult ? (
          <motion.div key={`step-${currentStep}`} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 md:p-8 shadow-sm">
            {/* Progress */}
            <div className="flex items-center justify-between mb-6">
              <span className="text-xs font-medium text-gray-400">Step {currentStep + 1} of {STEPS.length}</span>
              <div className="flex gap-1">
                {STEPS.map((_, i) => (
                  <div key={i} className={`h-1.5 w-8 rounded-full transition-all ${i <= currentStep ? 'bg-saffron-500' : 'bg-gray-200 dark:bg-gray-700'}`} />
                ))}
              </div>
            </div>

            {/* Question */}
            <div className="mb-8">
              <div className="flex items-start gap-2">
                <h3 className="font-heading text-xl font-semibold text-gray-900 dark:text-white">{step.question}</h3>
                {step.tooltip && (
                  <div className="relative">
                    <button onMouseEnter={() => setShowTooltip(true)} onMouseLeave={() => setShowTooltip(false)} className="text-gray-400 hover:text-saffron-500" aria-label="More info">
                      <HelpCircle className="w-5 h-5" />
                    </button>
                    {showTooltip && (
                      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-64 p-3 rounded-lg bg-gray-900 text-white text-xs leading-relaxed shadow-xl z-10">
                        {step.tooltip}
                        <div className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-gray-900" />
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Answer Options */}
            <div className="space-y-3">
              {step.type === 'yesno' && (
                <div className="flex gap-3">
                  <button onClick={() => handleAnswer('yes')} className="flex-1 py-4 rounded-xl border-2 border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 font-medium hover:bg-green-50 dark:hover:bg-green-900/20 transition-all">
                    <CheckCircle className="w-5 h-5 mx-auto mb-1" /> Yes
                  </button>
                  <button onClick={() => handleAnswer('no')} className="flex-1 py-4 rounded-xl border-2 border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition-all">
                    <XCircle className="w-5 h-5 mx-auto mb-1" /> No
                  </button>
                </div>
              )}
              {step.type === 'number' && (
                <div className="flex gap-3 items-end">
                  <input type="number" min="1" max="150" placeholder="Enter your age" id="age-input"
                    className="flex-1 px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 text-lg focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
                    onKeyDown={(e) => { if (e.key === 'Enter' && e.target.value) handleAnswer(parseInt(e.target.value)); }} />
                  <button onClick={(e) => { const input = document.getElementById('age-input'); if (input.value) handleAnswer(parseInt(input.value)); }}
                    className="px-6 py-3 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors">
                    Next <ChevronRight className="w-4 h-4 inline" />
                  </button>
                </div>
              )}
              {step.type === 'choice' && step.options.map(opt => (
                <button key={opt.value} onClick={() => handleAnswer(opt.value)}
                  className="w-full text-left px-4 py-4 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:border-saffron-300 hover:bg-saffron-50 dark:hover:border-saffron-600 dark:hover:bg-saffron-900/10 transition-all flex items-center justify-between">
                  {opt.label} <ChevronRight className="w-4 h-4 text-gray-400" />
                </button>
              ))}
            </div>

            {currentStep > 0 && (
              <button onClick={handleBack} className="mt-6 flex items-center gap-1 text-sm text-gray-400 hover:text-gray-600 transition-colors">
                <ChevronLeft className="w-4 h-4" /> Back
              </button>
            )}
          </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
            className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 md:p-8 shadow-sm text-center">
            <div className="text-5xl mb-4">{result.icon}</div>
            <h3 className="font-heading text-2xl font-bold text-gray-900 dark:text-white mb-3">{result.title}</h3>
            <p className="text-gray-500 dark:text-gray-400 mb-6">{result.message}</p>
            {result.steps.length > 0 && (
              <div className="text-left bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-6 space-y-2">
                {result.steps.map((s, i) => (
                  <p key={i} className="text-sm text-gray-700 dark:text-gray-300">{s}</p>
                ))}
              </div>
            )}
            {result.link && (
              <a href={result.link.url} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-saffron-500 text-white font-medium hover:bg-saffron-600 transition-colors mb-4">
                <ExternalLink className="w-4 h-4" /> {result.link.label}
              </a>
            )}
            <div>
              <button onClick={handleRestart} className="flex items-center gap-2 mx-auto text-sm text-gray-400 hover:text-gray-600 transition-colors mt-2">
                <RotateCcw className="w-4 h-4" /> Start Over
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
