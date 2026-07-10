'use client';

import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, CheckCircle } from 'lucide-react';

interface UploadDropzoneProps {
  onFileUpload: (file: File) => void;
  isLoading: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024;
const ALLOWED_TYPES = ['application/pdf', 'text/plain', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'];

export function UploadDropzone({ onFileUpload, isLoading }: UploadDropzoneProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const validateFile = useCallback((file: File): boolean => {
    setError(null);
    if (!ALLOWED_TYPES.includes(file.type)) {
      setError('Invalid file type. Only PDF, TXT, and DOCX files are allowed.');
      return false;
    }
    if (file.size > MAX_FILE_SIZE) {
      setError('File is too large. Maximum file size is 10MB.');
      return false;
    }
    return true;
  }, []);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        onFileUpload(file);
      }
    }
  }, [onFileUpload, validateFile]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (validateFile(file)) {
        setSelectedFile(file);
        onFileUpload(file);
      }
    }
  };

  const clearFile = () => {
    setSelectedFile(null);
    setError(null);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 mt-10">
      <AnimatePresence mode="wait">
        {!selectedFile ? (
          <motion.label
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            htmlFor="dropzone-file"
            className={`group flex flex-col items-center justify-center w-full h-[400px] border-2 border-dashed rounded-[3rem] cursor-pointer transition-all duration-500 relative overflow-hidden ${
              dragActive 
                ? 'border-pink-500 bg-pink-500/10 shadow-[0_0_60px_rgba(236,72,153,0.3)]' 
                : 'border-white/10 glass-neon hover:border-pink-500/50 hover:bg-white/[0.04]'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            {/* Background glowing orb inside dropzone */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden rounded-[3rem]">
              <div className={`w-64 h-64 bg-pink-600/30 rounded-full blur-[80px] transition-opacity duration-500 ${dragActive ? 'opacity-100 scale-125' : 'opacity-0'}`} />
            </div>

            <motion.div 
              className="flex flex-col items-center justify-center relative z-10 space-y-6"
              animate={{ y: dragActive ? -10 : 0 }}
            >
              <div className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 ${
                dragActive ? 'btn-neon scale-110' : 'bg-white/5 border border-white/10 group-hover:bg-white/10'
              }`}>
                <Upload className={`w-10 h-10 ${dragActive ? 'text-white' : 'text-slate-400 group-hover:text-pink-400'}`} />
              </div>
              
              <div className="text-center space-y-3">
                <h3 className="text-3xl font-bold text-white tracking-tight">
                  Drop your notes here
                </h3>
                <p className="text-lg text-slate-400">
                  or <span className="text-pink-400 underline decoration-pink-400/30 underline-offset-4 decoration-2">browse files</span>
                </p>
                <div className="flex items-center justify-center gap-2 pt-4 opacity-70">
                  <span className="text-sm font-medium bg-white/10 px-4 py-1.5 rounded-full text-slate-300">PDF</span>
                  <span className="text-sm font-medium bg-white/10 px-4 py-1.5 rounded-full text-slate-300">TXT</span>
                  <span className="text-sm font-medium bg-white/10 px-4 py-1.5 rounded-full text-slate-300">DOCX</span>
                  <span className="text-sm font-medium text-slate-500 ml-2">Up to 10MB</span>
                </div>
              </div>
            </motion.div>
            <input
              id="dropzone-file"
              type="file"
              className="hidden"
              accept=".pdf,.txt,.docx"
              onChange={handleChange}
              disabled={isLoading}
            />
          </motion.label>
        ) : (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-neon rounded-[3rem] overflow-hidden relative group p-10 flex flex-col items-center justify-center text-center h-[400px]"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-violet-500/10 pointer-events-none" />
            
            <motion.div 
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", bounce: 0.5 }}
              className="w-24 h-24 rounded-full btn-neon flex items-center justify-center mb-6 shadow-[0_0_40px_rgba(236,72,153,0.5)]"
            >
              <CheckCircle className="w-12 h-12 text-white" />
            </motion.div>

            <h3 className="text-3xl font-bold text-white mb-4">{selectedFile.name}</h3>
            <p className="text-lg text-slate-400 font-medium mb-10">
              {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
            </p>

            {isLoading ? (
              <div className="flex flex-col items-center gap-4">
                <div className="flex gap-2">
                  <span className="w-3 h-3 bg-pink-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-3 h-3 bg-violet-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-3 h-3 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
                <p className="text-pink-300 font-medium animate-pulse">Neuro is analyzing your document...</p>
              </div>
            ) : (
              <button
                onClick={clearFile}
                className="glass-neon px-8 py-3 rounded-full text-white hover:bg-rose-500/20 hover:border-rose-500/50 hover:text-rose-400 transition-all flex items-center gap-2"
              >
                <X className="w-5 h-5" />
                Cancel & Upload Another
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="p-4 glass-neon bg-rose-500/10 border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-200 shadow-[0_0_20px_rgba(225,29,72,0.2)]"
          >
            <div className="w-8 h-8 rounded-full bg-rose-500/20 flex items-center justify-center shrink-0">
              <X className="w-5 h-5 text-rose-400" />
            </div>
            <p className="font-medium">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}