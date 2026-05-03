/**
 * Journey — Personalized voter journey page with the AI chat assistant.
 */

import React from 'react';
import ChatAssistant from '../components/ChatAssistant';

export default function Journey() {
  return (
    <div className="min-h-screen py-6">
      <div className="max-w-7xl mx-auto px-4 mb-6">
        <h1 className="font-heading text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
          🗺️ My Voter Journey
        </h1>
        <p className="text-gray-500 dark:text-gray-400">
          Chat with VoterPath AI to get personalized guidance for your complete voting journey.
        </p>
      </div>
      <ChatAssistant />
    </div>
  );
}
