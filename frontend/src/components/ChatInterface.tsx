'use client';

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, Loader2, Sparkles, Image as ImageIcon, Paperclip } from 'lucide-react';
import { chatWithAI } from '@/services/api';
import { useAppContext } from '@/utils/AppContext';

export function ChatInterface() {
  const { extractedText, messages, setMessages } = useAppContext();
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessage = { id: Date.now().toString(), role: 'user' as const, content: userMessage };
    
    setMessages(prev => [...prev, newMessage]);
    setIsLoading(true);

    try {
      const historyForApi = messages.map(m => ({ role: m.role, content: m.content }));
      const aiResponse = await chatWithAI(userMessage, extractedText, historyForApi);
      
      setMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: aiResponse.response }
      ]);
    } catch {
      setMessages(prev => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: 'assistant', content: 'Neuro is currently offline or experiencing issues. Please try again later.' }
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col relative overflow-hidden">
      {/* Header */}
      <div className="w-full p-6 flex items-center justify-between z-20 relative bg-black/20 backdrop-blur-sm border-b border-white/5">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-full btn-neon flex items-center justify-center shadow-[0_0_15px_rgba(236,72,153,0.5)]">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              Neuro <span className="w-2.5 h-2.5 rounded-full bg-green-400 shadow-[0_0_10px_rgba(74,222,128,0.8)]"></span>
            </h2>
            <p className="text-sm text-pink-300/80 font-medium">Online</p>
          </div>
        </div>
        <div className="glass-neon px-5 py-2.5 rounded-full text-sm text-slate-300 flex items-center gap-2 border-pink-500/30 bg-pink-500/10">
          <Sparkles className="w-4 h-4 text-pink-400" />
          <span className="font-semibold text-pink-100">AI Active</span>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar pb-40">
        <AnimatePresence initial={false}>
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            return (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 20, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 200, damping: 20 }}
                className={`flex w-full ${isUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex max-w-[85%] md:max-w-[75%] gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                  {/* Avatar for AI */}
                  {!isUser && (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center shrink-0 mt-auto shadow-lg">
                      <Bot className="w-5 h-5 text-white" />
                    </div>
                  )}
                  
                  {/* Bubble */}
                  <div className={`px-6 py-4 text-[16px] leading-relaxed shadow-xl ${
                    isUser 
                      ? 'btn-neon rounded-[2rem] rounded-br-[0.5rem]' 
                      : 'glass-neon bg-[#1a1a2e]/60 rounded-[2rem] rounded-bl-[0.5rem] border-white/10 text-slate-200'
                  }`}>
                    {msg.content}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex justify-start w-full"
          >
            <div className="flex gap-3 max-w-[80%]">
              <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-pink-500 to-violet-500 flex items-center justify-center mt-auto shadow-lg">
                <Bot className="w-5 h-5 text-white" />
              </div>
              <div className="px-6 py-4 glass-neon bg-[#1a1a2e]/60 rounded-[2rem] rounded-bl-[0.5rem] flex items-center gap-3">
                <Loader2 className="w-5 h-5 text-pink-400 animate-spin" />
                <span className="text-pink-300 font-medium">Neuro is typing...</span>
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Floating Input Area */}
      <div className="absolute bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-4xl z-30">
        <div className="glass-neon rounded-[2.5rem] p-2 pl-6 flex items-center gap-3 shadow-[0_10px_50px_rgba(0,0,0,0.6)] border-white/20 bg-[#0f0f15]/90 backdrop-blur-3xl">
          <button className="text-slate-400 hover:text-pink-400 transition-colors p-2">
            <Paperclip className="w-5 h-5" />
          </button>
          <button className="text-slate-400 hover:text-pink-400 transition-colors p-2">
            <ImageIcon className="w-5 h-5" />
          </button>
          
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder="Type your message..."
            className="flex-1 bg-transparent border-none outline-none text-white px-2 py-4 placeholder:text-slate-500 text-[16px]"
          />
          <button
            onClick={handleSend}
            disabled={!input.trim() || isLoading}
            className="w-14 h-14 rounded-full btn-neon flex items-center justify-center disabled:opacity-50 disabled:scale-100 shrink-0 shadow-lg"
          >
            <Send className="w-5 h-5 text-white ml-1" />
          </button>
        </div>
      </div>
    </div>
  );
}