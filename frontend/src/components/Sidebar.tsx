'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import Image from 'next/image';
import { Home, UploadCloud, MessageSquare, BrainCircuit, Network, Brain } from 'lucide-react';

const navItems = [
  { name: 'Home', path: '/', icon: Home },
  { name: 'Upload', path: '/upload', icon: UploadCloud },
  { name: 'Chat', path: '/chat', icon: MessageSquare },
  { name: 'Quiz', path: '/quiz', icon: BrainCircuit },
  { name: 'Graph', path: '/graph', icon: Network },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="w-full md:w-[84px] h-[84px] md:h-full glass-neon rounded-[2.5rem] md:rounded-[3rem] flex flex-row md:flex-col items-center px-6 md:px-0 py-0 md:py-8 justify-between relative z-20 shrink-0"
    >
      {/* App Icon */}
      <div className="w-12 h-12 md:w-14 md:h-14 rounded-full btn-neon flex items-center justify-center shadow-lg cursor-pointer shrink-0">
        <Brain className="w-6 h-6 md:w-7 md:h-7 text-white" />
      </div>

      {/* Nav Links */}
      <nav className="flex flex-row md:flex-col gap-2 md:gap-6 flex-1 md:flex-none justify-center md:justify-start items-center">
        {navItems.map((item) => {
          const isActive = pathname === item.path;
          const Icon = item.icon;
          
          return (
            <Link key={item.path} href={item.path} className="relative group flex items-center justify-center">
              <div className={`p-2.5 md:p-[14px] rounded-full transition-all duration-300 relative z-10 ${isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'}`}>
                <Icon className="w-5 h-5 md:w-6 md:h-6" />
              </div>
              {isActive && (
                <motion.div 
                  layoutId="sidebar-active"
                  className="absolute inset-0 bg-gradient-to-b md:bg-gradient-to-r from-pink-500/20 to-violet-500/20 border border-pink-500/50 rounded-full pointer-events-none"
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
            </Link>
          );
        })}
      </nav>

      {/* User Profile Avatar placeholder */}
      <div className="w-12 h-12 md:w-14 md:h-14 rounded-full p-[2px] bg-gradient-to-tr from-pink-500 to-violet-500 cursor-pointer hover:scale-105 transition-transform shadow-[0_0_20px_rgba(236,72,153,0.3)] shrink-0 hidden md:block">
        <div className="w-full h-full rounded-full bg-[#111] border-[3px] border-[#1a1a2e] flex items-center justify-center overflow-hidden relative">
          <Image 
            src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix&backgroundColor=transparent" 
            alt="User" 
            fill
            className="object-cover bg-white/10" 
          />
        </div>
      </div>
    </motion.div>
  );
}