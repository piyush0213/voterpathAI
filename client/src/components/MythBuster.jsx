/**
 * MythBuster — Flip-card myth vs. fact section with 10 common election myths.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

const MYTHS = [
  { myth: 'NOTA means the election is cancelled', fact: 'NOTA is just a preference option. The candidate with the most votes wins regardless of how many NOTA votes are cast.', source: 'Supreme Court of India, 2013' },
  { myth: "You can't vote if your name spelling is slightly wrong", fact: 'Minor spelling errors are acceptable. Show your photo ID at the booth. The presiding officer can allow you to vote.', source: 'ECI Guidelines' },
  { myth: 'You need your Voter ID card on polling day', fact: '12 alternate documents are accepted: Aadhaar, Passport, Driving License, PAN Card, Service ID, Student ID, Bank Passbook with photo, Property document with photo, Smart Card by RGI, MNREGA Job Card, Health Insurance Smart Card, or Service ID of Central/State Govt.', source: 'ECI Notification' },
  { myth: "NRIs can't vote", fact: 'NRIs can register under Form 6A and vote in person at their registered constituency. The law was amended in 2010 to allow this.', source: 'RPA Amendment 2010' },
  { myth: 'EVMs can be hacked', fact: 'EVMs are standalone devices, not connected to the internet or any network. They have no wireless capability. VVPAT provides an independent paper trail for verification.', source: 'ECI Technical Expert Committee' },
  { myth: 'You can vote in any booth', fact: 'You must vote at your assigned polling booth only. Your name is on the voter list of one specific booth based on your registered address.', source: 'ECI Rules' },
  { myth: 'Voting is compulsory in India', fact: 'Voting is a right, not a legal obligation in India. However, Gujarat has local laws making voting compulsory for local body elections.', source: 'Article 326, Indian Constitution' },
  { myth: 'Model Code of Conduct bans all government work', fact: 'MCC bans new policy announcements and inaugurations, not routine government work. Essential services continue normally.', source: 'ECI MCC Guidelines' },
  { myth: 'You can take a photo inside the voting booth', fact: 'Photography inside the booth is strictly prohibited under Section 128A of the RPA. It can lead to your vote being cancelled and prosecution.', source: 'RPA Section 128A' },
  { myth: 'Your vote can be traced back to you', fact: 'Votes are completely secret. The EVM records votes sequentially but there is no way to link a specific vote to a specific voter.', source: 'ECI FAQ' },
];

function MythCard({ myth, fact, source, index }) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flip-card h-[280px] cursor-pointer"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <div className={`flip-card-inner ${isFlipped ? 'flipped' : ''}`} style={{ transformStyle: 'preserve-3d', transition: 'transform 0.6s cubic-bezier(0.4, 0, 0.2, 1)' }}>
        {/* Front — Myth */}
        <div className="flip-card-front absolute inset-0 rounded-2xl bg-gradient-to-br from-red-50 to-red-100 dark:from-red-900/20 dark:to-red-800/10 border border-red-200 dark:border-red-800 p-6 flex flex-col" style={{ backfaceVisibility: 'hidden' }}>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs font-semibold w-fit mb-3">
            ❌ MYTH
          </span>
          <p className="font-heading font-semibold text-gray-900 dark:text-white text-lg leading-snug flex-1">
            "{myth}"
          </p>
          <p className="text-xs text-red-400 mt-3 flex items-center gap-1">
            <RotateCcw className="w-3 h-3" /> Tap to see the truth
          </p>
        </div>

        {/* Back — Fact */}
        <div className="flip-card-back absolute inset-0 rounded-2xl bg-gradient-to-br from-green-50 to-emerald-100 dark:from-green-900/20 dark:to-emerald-800/10 border border-green-200 dark:border-green-800 p-6 flex flex-col" style={{ backfaceVisibility: 'hidden', transform: 'rotateY(180deg)' }}>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs font-semibold w-fit mb-3">
            ✅ FACT
          </span>
          <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed flex-1">
            {fact}
          </p>
          <p className="text-xs text-green-500 mt-2">
            📖 Source: {source}
          </p>
        </div>
      </div>
    </motion.div>
  );
}

export default function MythBuster() {
  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            🔍 Election Myth Buster
          </h1>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            Don't let misinformation mislead you. Tap any card to reveal the truth backed by official sources.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {MYTHS.map((item, i) => (
            <MythCard key={i} index={i} {...item} />
          ))}
        </div>
      </div>
    </div>
  );
}
