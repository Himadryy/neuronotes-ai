'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Brain, UploadCloud, MessageSquare } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="h-full w-full p-6 md:p-10 flex flex-col items-center justify-center text-center relative overflow-y-auto custom-scrollbar pb-24 md:pb-10">
      <motion.div 
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: "spring", duration: 1 }}
        className="w-24 h-24 md:w-28 md:h-28 rounded-3xl md:rounded-[2.5rem] btn-neon flex items-center justify-center mb-8 md:mb-10 rotate-12 shadow-[0_0_50px_rgba(236,72,153,0.4)] mt-10 md:mt-0"
      >
        <Brain className="w-12 h-12 md:w-14 md:h-14 text-white -rotate-12" />
      </motion.div>

      <motion.h1 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tight mb-4 md:mb-6"
      >
        Meet <span className="text-neon-pink">Neuro</span>.
        <br />Your AI Partner.
      </motion.h1>

      <motion.p 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.1 }}
        className="text-base sm:text-lg md:text-xl text-slate-400 max-w-2xl mb-10 md:mb-12 leading-relaxed font-medium px-4"
      >
        Upload your lectures, books, or notes. Neuro automatically generates summaries, interactive flashcards, and beautiful knowledge graphs. 
      </motion.p>

      <motion.div 
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="flex flex-col sm:flex-row gap-4 sm:gap-6 w-full max-w-md sm:max-w-2xl px-4"
      >
        <Link href="/upload" className="w-full sm:w-auto">
          <button className="btn-neon px-8 py-4 sm:px-10 sm:py-5 rounded-full flex items-center gap-3 text-base sm:text-lg w-full justify-center">
            <UploadCloud className="w-5 h-5 sm:w-6 sm:h-6" />
            Upload Notes
          </button>
        </Link>
        <Link href="/chat" className="w-full sm:w-auto">
          <button className="glass-neon px-8 py-4 sm:px-10 sm:py-5 rounded-full flex items-center gap-3 text-base sm:text-lg hover:bg-white/10 transition-all border-white/20 w-full justify-center">
            <MessageSquare className="w-5 h-5 sm:w-6 sm:h-6 text-pink-400" />
            Chat with Neuro
          </button>
        </Link>
      </motion.div>
    </div>
  );
}