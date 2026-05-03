/**
 * DocChecklist — Interactive document checklist for voter registration.
 * Shows accepted documents and dynamically indicates readiness.
 */

import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Check, FileText, Camera, MapPin, Calendar } from 'lucide-react';

const DOC_CATEGORIES = [
  {
    title: '📸 Photo ID Proof (any one)',
    icon: Camera,
    description: '12 documents accepted by ECI on polling day',
    docs: [
      'Voter ID Card (EPIC)',
      'Aadhaar Card',
      'Passport',
      'Driving License',
      'PAN Card',
      'Service ID Card (Central/State Govt)',
      'Student ID (issued by University/College)',
      'Bank/Post Office Passbook with Photo',
      'Property Document with Photo',
      'Smart Card issued by RGI under NPR',
      'MNREGA Job Card',
      'Health Insurance Smart Card (RSBY)',
    ],
    required: 1,
  },
  {
    title: '📅 Age Proof (for new registration)',
    icon: Calendar,
    description: 'Needed when applying for new Voter ID',
    docs: [
      'Birth Certificate',
      'Class 10 Mark Sheet / Certificate',
      'Aadhaar Card',
      'Passport',
      'PAN Card',
      'Driving License',
      'Indian Christian Marriage Certificate',
    ],
    required: 1,
  },
  {
    title: '🏠 Address Proof (for registration)',
    icon: MapPin,
    description: 'To prove your ordinary residence',
    docs: [
      'Aadhaar Card',
      'Bank/Post Office Passbook',
      'Ration Card',
      'Passport',
      'Driving License',
      'Utility Bill (Electricity/Water/Gas/Phone)',
      'Income Tax Assessment Order',
      'Rent Agreement (registered)',
      'Post/Letter addressed to you at current address',
    ],
    required: 1,
  },
];

export default function DocChecklist() {
  const [checked, setChecked] = useState({});

  const toggleDoc = (catIdx, docIdx) => {
    const key = `${catIdx}-${docIdx}`;
    setChecked(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const analysis = useMemo(() => {
    const catStatus = DOC_CATEGORIES.map((cat, catIdx) => {
      const checkedCount = cat.docs.filter((_, docIdx) => checked[`${catIdx}-${docIdx}`]).length;
      return { title: cat.title, met: checkedCount >= cat.required, checkedCount };
    });
    const allMet = catStatus.every(c => c.met);
    const missing = catStatus.filter(c => !c.met).map(c => c.title);
    return { catStatus, allMet, missing };
  }, [checked]);

  return (
    <div className="max-w-3xl mx-auto">
      {/* Status Banner */}
      <motion.div
        layout
        className={`rounded-2xl p-5 mb-8 border transition-all ${analysis.allMet
          ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
          : 'bg-saffron-50 dark:bg-saffron-900/20 border-saffron-200 dark:border-saffron-800'
        }`}
      >
        <div className="flex items-center gap-3">
          <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${analysis.allMet ? 'bg-green-100 dark:bg-green-900/40' : 'bg-saffron-100 dark:bg-saffron-900/40'}`}>
            {analysis.allMet ? '🎉' : '📋'}
          </div>
          <div>
            <h3 className={`font-heading font-semibold ${analysis.allMet ? 'text-green-700 dark:text-green-400' : 'text-saffron-700 dark:text-saffron-400'}`}>
              {analysis.allMet ? 'You have enough documents to register!' : 'Check off the documents you have'}
            </h3>
            {!analysis.allMet && analysis.missing.length > 0 && (
              <p className="text-sm text-gray-500 mt-0.5">
                Still needed: {analysis.missing.map(m => m.replace(/^[^\s]+\s/, '')).join(', ')}
              </p>
            )}
          </div>
        </div>
      </motion.div>

      {/* Document Categories */}
      <div className="space-y-6">
        {DOC_CATEGORIES.map((cat, catIdx) => {
          const catChecked = cat.docs.filter((_, docIdx) => checked[`${catIdx}-${docIdx}`]).length;
          const isMet = catChecked >= cat.required;

          return (
            <motion.div
              key={catIdx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: catIdx * 0.1 }}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between">
                <div>
                  <h3 className="font-heading font-semibold text-gray-900 dark:text-white">{cat.title}</h3>
                  <p className="text-xs text-gray-400 mt-0.5">{cat.description}</p>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${isMet ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-500'}`}>
                  {catChecked}/{cat.required} needed
                </span>
              </div>

              <div className="p-3 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {cat.docs.map((doc, docIdx) => {
                  const isChecked = checked[`${catIdx}-${docIdx}`];
                  return (
                    <button
                      key={docIdx}
                      onClick={() => toggleDoc(catIdx, docIdx)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm transition-all
                        ${isChecked
                          ? 'bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-400'
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-400'
                        }`}
                    >
                      <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center shrink-0 transition-all
                        ${isChecked ? 'border-green-500 bg-green-500' : 'border-gray-300 dark:border-gray-600'}`}>
                        {isChecked && <Check className="w-3 h-3 text-white" />}
                      </div>
                      <span className={isChecked ? 'font-medium' : ''}>{doc}</span>
                    </button>
                  );
                })}
              </div>
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
