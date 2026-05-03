/**
 * Learn — Educational page with Election Timeline, Eligibility Wizard,
 * Document Checklist, and Calendar Sync sections.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckSquare, FileText, Calendar } from 'lucide-react';
import ElectionTimeline from '../components/ElectionTimeline';
import EligibilityWizard from '../components/EligibilityWizard';
import DocChecklist from '../components/DocChecklist';
import CalendarSync from '../components/CalendarSync';

const TABS = [
  { id: 'timeline', label: 'Election Timeline', icon: Clock },
  { id: 'eligibility', label: 'Am I Eligible?', icon: CheckSquare },
  { id: 'documents', label: 'Document Checklist', icon: FileText },
  { id: 'calendar', label: 'Calendar Sync', icon: Calendar },
];

export default function Learn() {
  const [activeTab, setActiveTab] = useState('timeline');

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            📚 Learn About Elections
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">
            Everything you need to know — from eligibility to election day.
          </p>
        </motion.div>

        {/* Tab Navigation */}
        <div className="flex flex-wrap gap-2 mb-8">
          {TABS.map(tab => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all
                  ${isActive
                    ? 'bg-saffron-500 text-white shadow-lg shadow-saffron-500/20'
                    : 'bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 hover:border-saffron-300'
                  }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        <motion.div key={activeTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
          {activeTab === 'timeline' && <ElectionTimeline />}
          {activeTab === 'eligibility' && <EligibilityWizard />}
          {activeTab === 'documents' && <DocChecklist />}
          {activeTab === 'calendar' && <CalendarSync />}
        </motion.div>
      </div>
    </div>
  );
}
