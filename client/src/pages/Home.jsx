/**
 * Home — Landing page with hero section, feature cards, and CTAs.
 */

import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Vote, MapPin, BookOpen, Shield, MessageCircle, Calendar, ArrowRight, Sparkles } from 'lucide-react';

const FEATURES = [
  { icon: MessageCircle, title: 'AI Election Guide', desc: 'Chat with our Gemini-powered AI that knows everything about Indian elections.', link: '/journey', color: 'from-saffron-500 to-orange-500' },
  { icon: MapPin, title: 'Booth Locator', desc: 'Find your nearest polling booth with directions in one click.', link: '/booth-locator', color: 'from-emerald-500 to-green-500' },
  { icon: BookOpen, title: 'Learn & Explore', desc: 'Interactive timeline, eligibility quiz, and document checklist.', link: '/learn', color: 'from-blue-500 to-indigo-500' },
  { icon: Shield, title: 'Myth Buster', desc: "Bust 10 common election myths with facts from official sources.", link: '/myth-buster', color: 'from-purple-500 to-pink-500' },
];

const STATS = [
  { value: '96.8Cr+', label: 'Registered Voters' },
  { value: '10.5L+', label: 'Polling Stations' },
  { value: '543', label: 'Lok Sabha Seats' },
  { value: '28+8', label: 'States & UTs' },
];

export default function Home() {
  return (
    <div className="india-map-bg">
      {/* Gradient Orbs */}
      <div className="gradient-orb w-[500px] h-[500px] bg-saffron-500 -top-48 -right-48" style={{ position: 'fixed' }} />
      <div className="gradient-orb w-[400px] h-[400px] bg-india-green -bottom-32 -left-32" style={{ position: 'fixed', animationDelay: '4s' }} />

      {/* Hero Section */}
      <section className="relative max-w-7xl mx-auto px-4 pt-16 pb-20 md:pt-24 md:pb-28">
        <div className="text-center max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-saffron-50 dark:bg-saffron-900/20 border border-saffron-200 dark:border-saffron-800 text-saffron-600 dark:text-saffron-400 text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" /> Powered by Google Gemini AI
            </div>
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1, duration: 0.6 }}
            className="font-heading text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
            Your Vote, Your Voice
            <br />
            <span className="text-gradient">Let's Make It Count</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }}
            className="text-lg md:text-xl text-gray-500 dark:text-gray-400 max-w-2xl mx-auto mb-8 leading-relaxed">
            Your personal AI guide to understanding Indian elections — from registration to polling day, in any of 10 Indian languages.
          </motion.p>

          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link to="/journey"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-saffron-500 text-white font-heading font-semibold text-lg shadow-xl hover:bg-saffron-600 hover:shadow-saffron-500/30 transition-all">
              <Vote className="w-5 h-5" /> Start Your Journey <ArrowRight className="w-5 h-5" />
            </Link>
            <Link to="/learn"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl border-2 border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-heading font-semibold text-lg hover:border-saffron-300 dark:hover:border-saffron-600 transition-all">
              <BookOpen className="w-5 h-5" /> Explore & Learn
            </Link>
          </motion.div>
        </div>

        {/* Stats Bar */}
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5, duration: 0.6 }}
          className="mt-16 max-w-3xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATS.map((stat, i) => (
            <div key={i} className="text-center p-4 rounded-2xl bg-white/60 dark:bg-gray-900/60 backdrop-blur-sm border border-gray-200/50 dark:border-gray-700/50">
              <p className="font-heading text-2xl md:text-3xl font-bold text-gradient">{stat.value}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{stat.label}</p>
            </div>
          ))}
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          className="text-center mb-12">
          <h2 className="font-heading text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Everything You Need to Vote with Confidence
          </h2>
          <p className="text-gray-500 dark:text-gray-400 max-w-2xl mx-auto">
            From understanding your rights to finding your booth — we've got you covered.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }}>
                <Link to={feat.link}
                  className="block p-6 rounded-2xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 card-hover group">
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${feat.color} flex items-center justify-center mb-4 shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-heading text-xl font-semibold text-gray-900 dark:text-white mb-2 group-hover:text-saffron-500 transition-colors">
                    {feat.title}
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed">
                    {feat.desc}
                  </p>
                  <div className="mt-4 flex items-center gap-1 text-saffron-500 text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                    Explore <ArrowRight className="w-4 h-4" />
                  </div>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA Section */}
      <section className="max-w-7xl mx-auto px-4 pb-20">
        <div className="bg-gradient-to-r from-india-navy via-india-navy-light to-india-navy rounded-3xl p-8 md:p-12 text-center text-white relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 50%, #FF6B00 0%, transparent 50%), radial-gradient(circle at 80% 50%, #138808 0%, transparent 50%)' }} />
          <div className="relative z-10">
            <h2 className="font-heading text-3xl md:text-4xl font-bold mb-4">
              Ready to make your vote count? 🗳️
            </h2>
            <p className="text-blue-200 max-w-xl mx-auto mb-8">
              Chat with VoterPath AI to get personalized guidance for your voting journey. Available in 10 Indian languages.
            </p>
            <Link to="/journey"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-2xl bg-saffron-500 text-white font-heading font-semibold text-lg hover:bg-saffron-600 transition-all shadow-xl">
              <MessageCircle className="w-5 h-5" /> Talk to VoterPath AI
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
