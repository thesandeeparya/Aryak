import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, GraduationCap, Lock, Construction } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Courses() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all text-white">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Knowledge Rails</h1>
            <span className="system-label">Cognitive Architecture</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-8 flex flex-col items-center justify-center text-center space-y-12 pb-32">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <div className="flex justify-center">
            <div className="p-8 border border-white bg-white/5 relative">
              <Construction size={64} className="text-white" />
              <div className="absolute -top-3 -right-3 bg-aryak-accent p-1 text-black">
                <Lock size={16} />
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <h2 className="text-5xl font-black uppercase tracking-tighter text-white">UPDATING PROTOCOLS</h2>
            <p className="font-mono text-xs uppercase tracking-[0.4em] text-aryak-muted">Section: Cognitive Training // Status: OFFLINE</p>
          </div>

          <div className="max-w-md mx-auto p-8 border border-aryak-border bg-aryak-subtle italic text-aryak-muted text-sm leading-relaxed uppercase tracking-tight">
            "Knowledge without execution is dead data. We are currently rebuilding the educational pipeline to ensure absolute behavioral shift."
          </div>

          <div className="pt-8">
            <div className="flex justify-center gap-8 font-mono text-[9px] uppercase tracking-widest text-aryak-muted/40">
              <span>Next Sync: May 2026</span>
              <span>Available Tiers: Elite Only</span>
            </div>
          </div>
        </motion.div>

        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-3 gap-4 opacity-30">
          {[
            { title: 'Dopamine Detoxing', icon: GraduationCap },
            { title: 'Time Block Mastery', icon: GraduationCap },
            { title: 'Identity Liquidation', icon: GraduationCap },
          ].map((course, idx) => (
            <div key={idx} className="border border-aryak-border p-6 space-y-4 filter grayscale">
              <course.icon size={24} />
              <div className="space-y-1">
                <div className="text-lg font-black uppercase tracking-tighter">{course.title}</div>
                <div className="text-[9px] font-mono tracking-widest uppercase">Protocol {idx + 1}</div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
