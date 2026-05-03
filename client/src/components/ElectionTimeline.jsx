/**
 * ElectionTimeline — Interactive horizontal scrollable timeline
 * showing ECI election schedule stages and voter registration timeline.
 */

import React, { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Megaphone, FileText, Search, Undo2, Vote, BarChart3, Trophy, ClipboardList, ShieldCheck, CreditCard } from 'lucide-react';

const ELECTION_STAGES = [
  { icon: Megaphone, emoji: '📢', title: 'Election Announcement', subtitle: 'Issue of Notification', description: 'ECI announces the schedule. Model Code of Conduct comes into effect immediately.', involved: ['ECI', 'Government', 'Parties'], timing: 'D-45 to D-30', color: 'from-orange-400 to-orange-600' },
  { icon: FileText, emoji: '📝', title: 'Last Date of Nomination', subtitle: 'Filing of Candidature', description: 'Candidates file nomination papers with the Returning Officer with affidavits.', involved: ['Candidates', 'Returning Officer'], timing: '7 days after notification', color: 'from-amber-400 to-amber-600' },
  { icon: Search, emoji: '🔍', title: 'Scrutiny of Nominations', subtitle: 'Verification', description: 'Returning Officer examines all nominations for compliance. Invalid ones rejected.', involved: ['Returning Officer', 'ECI'], timing: '1-2 days after nominations', color: 'from-yellow-400 to-yellow-600' },
  { icon: Undo2, emoji: '↩️', title: 'Last Date of Withdrawal', subtitle: 'Final List', description: 'Candidates can withdraw. Final contesting list published. Campaigns intensify.', involved: ['Candidates', 'Returning Officer'], timing: '2 days after scrutiny', color: 'from-green-400 to-green-600' },
  { icon: Vote, emoji: '🗳️', title: 'Polling Day', subtitle: 'Your Right', description: 'Citizens vote at assigned booths using EVMs (7AM-6PM). VVPAT provides paper trail.', involved: ['Voters', 'Polling Officers', 'Security'], timing: 'The big day!', color: 'from-emerald-400 to-emerald-600' },
  { icon: BarChart3, emoji: '📊', title: 'Counting of Votes', subtitle: 'Tallying', description: 'EVMs opened at counting centers. Postal ballots counted first, then EVM rounds.', involved: ['Counting Officials', 'Agents'], timing: '3-4 days after polling', color: 'from-blue-400 to-blue-600' },
  { icon: Trophy, emoji: '🏆', title: 'Result Declaration', subtitle: 'Winners', description: 'Candidate with most votes declared elected. Results on ECI website.', involved: ['Returning Officer', 'ECI'], timing: 'Same/next day', color: 'from-purple-400 to-purple-600' },
];

const REGISTRATION_STAGES = [
  { icon: Search, emoji: '🔎', title: 'Check Electoral Roll', description: 'Visit voters.eci.gov.in or Voter Helpline App to check your name.', timing: '5 minutes', color: 'from-saffron-400 to-saffron-600' },
  { icon: ClipboardList, emoji: '📋', title: 'Apply on Form 6', description: 'Fill Form 6 online via NVSP portal. Attach photo, age proof, address proof.', timing: '15-20 minutes', color: 'from-amber-400 to-amber-600' },
  { icon: ShieldCheck, emoji: '🏠', title: 'BLO Verification', description: 'Booth Level Officer visits your address for physical verification.', timing: '7-15 days', color: 'from-green-400 to-green-600' },
  { icon: CreditCard, emoji: '🪪', title: 'EPIC Card Issued', description: 'Name added to electoral roll, Voter ID card issued. You can now vote!', timing: '15-30 days', color: 'from-blue-400 to-blue-600' },
];

export default function ElectionTimeline() {
  const [activeView, setActiveView] = useState('election');
  const scrollRef = useRef(null);
  const [activeStage, setActiveStage] = useState(null);
  const stages = activeView === 'election' ? ELECTION_STAGES : REGISTRATION_STAGES;

  const scroll = (dir) => {
    scrollRef.current?.scrollBy({ left: dir === 'left' ? -320 : 320, behavior: 'smooth' });
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-center mb-8">
        <div className="inline-flex rounded-xl bg-gray-100 dark:bg-gray-800 p-1">
          {['election', 'registration'].map(v => (
            <button key={v} onClick={() => { setActiveView(v); setActiveStage(null); }}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${activeView === v ? 'bg-white dark:bg-gray-700 shadow-sm text-saffron-600 dark:text-saffron-400' : 'text-gray-500 hover:text-gray-700'}`}>
              {v === 'election' ? '🗳️ Election Schedule' : '📝 Voter Registration'}
            </button>
          ))}
        </div>
      </div>

      <div className="relative">
        <button onClick={() => scroll('left')} className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:text-saffron-500 transition-colors" aria-label="Scroll left">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button onClick={() => scroll('right')} className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white dark:bg-gray-800 shadow-lg border border-gray-200 dark:border-gray-700 flex items-center justify-center hover:text-saffron-500 transition-colors" aria-label="Scroll right">
          <ChevronRight className="w-5 h-5" />
        </button>

        <div ref={scrollRef} className="overflow-x-auto px-14 pb-4" style={{ scrollbarWidth: 'none' }}>
          <div className="flex items-start gap-6 min-w-max py-4">
            {stages.map((stage, i) => {
              const Icon = stage.icon;
              const isActive = activeStage === i;
              return (
                <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="flex flex-col items-center">
                  <div className="flex items-center mb-4 w-[280px]">
                    {i > 0 && <div className={`h-1 flex-1 rounded-full bg-gradient-to-r ${stage.color} opacity-30`} />}
                    <button onClick={() => setActiveStage(isActive ? null : i)}
                      className={`relative z-10 w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 bg-gradient-to-br ${stage.color} shadow-lg cursor-pointer transition-all duration-300 hover:scale-110 ${isActive ? 'ring-4 ring-saffron-500/30 scale-110' : ''}`}>
                      <Icon className="w-7 h-7 text-white" />
                    </button>
                    {i < stages.length - 1 && <div className={`h-1 flex-1 rounded-full bg-gradient-to-r ${stages[i + 1].color} opacity-30`} />}
                  </div>

                  <div onClick={() => setActiveStage(isActive ? null : i)}
                    className={`w-[280px] rounded-2xl border p-4 transition-all duration-300 cursor-pointer ${isActive ? 'bg-white dark:bg-gray-800 shadow-xl border-saffron-200 dark:border-saffron-800' : 'bg-gray-50 dark:bg-gray-900/50 border-gray-200 dark:border-gray-700 hover:shadow-md'}`}>
                    <p className="text-xs font-semibold text-saffron-500 mb-1">{stage.timing}</p>
                    <h4 className="font-heading font-semibold text-gray-900 dark:text-white mb-1">{stage.emoji} {stage.title}</h4>
                    {stage.subtitle && <p className="text-xs text-gray-400 mb-2">{stage.subtitle}</p>}
                    <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">{stage.description}</p>
                    {isActive && stage.involved && (
                      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                        <p className="text-xs font-semibold text-gray-500 mb-1.5">Who's involved:</p>
                        <div className="flex flex-wrap gap-1.5">
                          {stage.involved.map((role, j) => (
                            <span key={j} className="px-2 py-0.5 rounded-full bg-saffron-50 dark:bg-saffron-900/20 text-saffron-600 dark:text-saffron-400 text-xs">{role}</span>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </div>
                  <p className="mt-2 text-xs font-medium text-gray-400">Stage {i + 1} of {stages.length}</p>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
