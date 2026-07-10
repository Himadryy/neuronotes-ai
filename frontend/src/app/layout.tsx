import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { Sidebar } from '@/components/Sidebar';
import { AppProvider } from '@/utils/AppContext';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'NeuroNotes AI',
  description: 'AI-powered study assistant',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${inter.className} bg-app text-slate-200 min-h-screen w-full flex flex-col md:flex-row relative overflow-x-hidden md:overflow-hidden`}>
        {/* Dribbble Style Neon Orbs */}
        <div className="absolute top-[-20%] left-[-10%] w-[50vw] h-[50vw] bg-pink-600/15 rounded-full blur-[140px] pointer-events-none mix-blend-screen fixed" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60vw] h-[60vw] bg-violet-600/15 rounded-full blur-[150px] pointer-events-none mix-blend-screen fixed" />
        <div className="absolute top-[20%] right-[10%] w-[30vw] h-[30vw] bg-blue-600/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen fixed" />
        
        <AppProvider>
          <div className="flex flex-col md:flex-row w-full h-[100dvh] relative z-10 p-2 sm:p-4 md:p-6 gap-4 sm:gap-6">
            <Sidebar />
            <main className="flex-1 min-h-0 relative rounded-3xl md:rounded-[2.5rem] glass-neon overflow-y-auto overflow-x-hidden custom-scrollbar">
              {children}
            </main>
          </div>
        </AppProvider>
      </body>
    </html>
  );
}