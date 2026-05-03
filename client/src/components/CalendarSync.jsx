/**
 * CalendarSync — Add election dates to Google Calendar via OAuth2.
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Calendar, ExternalLink, CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

const ELECTION_EVENTS = [
  { title: '🗳️ General Election 2026 — Polling Day', date: '2026-05-15', description: 'Lok Sabha General Election. Visit your polling booth between 7AM-6PM.' },
  { title: '📝 Voter Registration Deadline', date: '2026-03-01', description: 'Last date to register or update your voter details for the upcoming election.' },
  { title: '📢 Election Notification Expected', date: '2026-03-15', description: 'ECI expected to announce election schedule. Model Code of Conduct will come into effect.' },
  { title: '🗳️ State Assembly Election (Example)', date: '2026-11-20', description: 'Vidhan Sabha election for your state. Check ECI website for exact dates.' },
];

export default function CalendarSync() {
  const [addingEvent, setAddingEvent] = useState(null);
  const [addedEvents, setAddedEvents] = useState(new Set());
  const [error, setError] = useState(null);

  const handleAddToCalendar = async (event, index) => {
    setAddingEvent(index);
    setError(null);

    try {
      const eventDetails = {
        title: event.title,
        description: `${event.description}\n\n📋 Valid ID Documents (carry any one):\n• Voter ID Card (EPIC)\n• Aadhaar Card\n• Passport\n• Driving License\n• PAN Card\n• Any of 12 accepted photo IDs\n\n✅ Powered by VoterPath AI`,
        startTime: new Date(`${event.date}T07:00:00+05:30`).toISOString(),
        endTime: new Date(`${event.date}T18:00:00+05:30`).toISOString(),
      };

      // Initiate OAuth flow
      const state = encodeURIComponent(JSON.stringify(eventDetails));
      const res = await fetch(`/api/calendar/auth?state=${state}`);

      if (!res.ok) throw new Error('Failed to initiate calendar authorization');

      const data = await res.json();

      if (data.authUrl) {
        // Open OAuth consent in new window
        window.open(data.authUrl, '_blank', 'width=500,height=600');
        setAddedEvents(prev => new Set([...prev, index]));
      }
    } catch (err) {
      setError(err.message);
      // Fallback: Open Google Calendar directly
      const gcalUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(event.title)}&dates=${event.date.replace(/-/g, '')}T013000Z/${event.date.replace(/-/g, '')}T123000Z&details=${encodeURIComponent(event.description)}&sf=true`;
      window.open(gcalUrl, '_blank');
      setAddedEvents(prev => new Set([...prev, index]));
    } finally {
      setAddingEvent(null);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <div className="space-y-4">
        {ELECTION_EVENTS.map((event, i) => {
          const isAdded = addedEvents.has(i);
          const isAdding = addingEvent === i;
          const eventDate = new Date(event.date);
          const isPast = eventDate < new Date();

          return (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`bg-white dark:bg-gray-900 rounded-2xl border p-5 transition-all
                ${isAdded ? 'border-green-200 dark:border-green-800' : 'border-gray-200 dark:border-gray-700'}
                ${isPast ? 'opacity-60' : ''}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 rounded-xl flex flex-col items-center justify-center shrink-0
                    ${isPast ? 'bg-gray-100 dark:bg-gray-800' : 'bg-saffron-50 dark:bg-saffron-900/20'}`}>
                    <span className="text-xs font-bold text-saffron-600 dark:text-saffron-400 uppercase">
                      {eventDate.toLocaleString('en', { month: 'short' })}
                    </span>
                    <span className="text-lg font-bold text-gray-900 dark:text-white leading-none">
                      {eventDate.getDate()}
                    </span>
                  </div>
                  <div>
                    <h4 className="font-heading font-semibold text-gray-900 dark:text-white">{event.title}</h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{event.description}</p>
                    <p className="text-xs text-gray-400 mt-2">
                      {eventDate.toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => handleAddToCalendar(event, i)}
                  disabled={isAdding || isPast}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all
                    ${isAdded
                      ? 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400'
                      : 'bg-saffron-500 text-white hover:bg-saffron-600 disabled:opacity-50'
                    }`}
                >
                  {isAdding ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isAdded ? (
                    <><CheckCircle className="w-4 h-4" /> Added</>
                  ) : (
                    <><Calendar className="w-4 h-4" /> Add to Calendar</>
                  )}
                </button>
              </div>
            </motion.div>
          );
        })}
      </div>

      {error && (
        <div className="mt-4 flex items-center gap-2 text-amber-600 dark:text-amber-400 text-sm bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <p>OAuth flow requires setup. Opening Google Calendar directly as fallback.</p>
        </div>
      )}

      <p className="text-xs text-gray-400 text-center mt-6">
        Dates are illustrative. Check <a href="https://eci.gov.in" target="_blank" rel="noopener noreferrer" className="text-saffron-500 hover:underline">eci.gov.in</a> for official schedules.
      </p>
    </div>
  );
}
