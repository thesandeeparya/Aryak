import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { doc, setDoc, serverTimestamp, getDoc, collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { formatDate } from '../lib/utils';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Save, Sparkles, BrainCircuit } from 'lucide-react';
import { analyzeJournal } from '../services/gemini';

export default function Journal() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const today = formatDate(new Date());
  const [data, setData] = useState({
    avoided: '',
    breakDiscipline: '',
    fixTomorrow: '',
  });
  const [isSaved, setIsSaved] = useState(false);
  const [aiInsight, setAiInsight] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    const fetchJournal = async () => {
      if (!user) return;
      const ref = doc(db, 'users', user.uid, 'journals', today);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        setData(snap.data() as any);
        setIsSaved(true);
      }
    };
    fetchJournal();
  }, [user, today]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const ref = doc(db, 'users', user.uid, 'journals', today);
    try {
      await setDoc(ref, {
        ...data,
        userId: user.uid,
        date: today,
        createdAt: serverTimestamp()
      });
      setIsSaved(true);
    } catch (error) {
      console.error(error);
    }
  };

  const handleAiDeepInsight = async () => {
    if (!data.avoided && !data.breakDiscipline) return;
    setAnalyzing(true);
    const content = `Avoided: ${data.avoided}\nDiscipline Breaches: ${data.breakDiscipline}\nPlan: ${data.fixTomorrow}`;
    const result = await analyzeJournal(content);
    setAiInsight(result);
    setAnalyzing(false);
  };

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Daily Inventory</h1>
            <span className="system-label">Reflect // Correct</span>
          </div>
        </div>
        <div className="text-right hidden sm:block">
           <span className="data-label">Session ID</span>
           <div className="text-xs font-mono text-aryak-muted">{today}</div>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-3xl mx-auto w-full space-y-16 pb-32">
        <form onSubmit={handleSubmit} className="space-y-12">
          <div className="space-y-4">
            <label className="system-label !mb-0 text-white">Vulnerability Discovery: What did you avoid today?</label>
            <p className="text-[10px] text-aryak-muted uppercase tracking-wider">Identify the specific tasks you lacked courage to execute.</p>
            <textarea 
              className="input-aryak w-full h-32 italic"
              placeholder="ENTER ANALYTICAL FEEDBACK..."
              value={data.avoided}
              onChange={(e) => setData({ ...data, avoided: e.target.value })}
              required
            />
          </div>

          <div className="space-y-4">
            <label className="system-label !mb-0 text-white">Protocol Breach: Where did you break discipline?</label>
            <p className="text-[10px] text-aryak-muted uppercase tracking-wider">Focus leaks, low-leverage distractions, habit regression.</p>
            <textarea 
              className="input-aryak w-full h-32 italic"
              placeholder="ENTER BREACH DATA..."
              value={data.breakDiscipline}
              onChange={(e) => setData({ ...data, breakDiscipline: e.target.value })}
              required
            />
          </div>

          <div className="space-y-4">
            <label className="system-label !mb-0 text-white">Strategic Adjustment: What will you fix tomorrow?</label>
            <p className="text-[10px] text-aryak-muted uppercase tracking-wider">Concrete tactical changes to prevent repeat failure.</p>
            <textarea 
              className="input-aryak w-full h-32 italic"
              placeholder="ENTER TACTICAL CORRECTION..."
              value={data.fixTomorrow}
              onChange={(e) => setData({ ...data, fixTomorrow: e.target.value })}
              required
            />
          </div>

          <button type="submit" className="btn-primary w-full py-6 flex items-center justify-center gap-3">
            <Save size={20} />
            <span className="text-base">{isSaved ? 'UPDATE PROTOCOL LOG' : 'FINALIZE DAILY INVENTORY'}</span>
          </button>
        </form>

        {isSaved && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 pt-12 border-t border-aryak-border"
          >
            <div className="flex items-center justify-between">
              <h3 className="system-label text-aryak-accent !mb-0">Pattern Analysis Module</h3>
              {!aiInsight && (
                <button 
                  onClick={handleAiDeepInsight}
                  disabled={analyzing}
                  className="flex items-center gap-2 text-[10px] font-black uppercase tracking-widest px-4 py-2 border border-aryak-accent text-aryak-accent hover:bg-aryak-accent hover:text-black transition-all disabled:opacity-50"
                >
                  <BrainCircuit size={14} />
                  {analyzing ? 'EXECUTING ANALYSIS...' : 'TRIGGER DEEP INSIGHT'}
                </button>
              )}
            </div>

            {aiInsight && (
              <div className="p-8 border border-aryak-accent bg-aryak-accent/5 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-2 opacity-10">
                  <Sparkles size={48} className="text-aryak-accent" />
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-aryak-accent text-black">
                    <Sparkles size={16} />
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-white italic leading-relaxed uppercase font-light">
                      "{aiInsight}"
                    </p>
                    <div className="text-[8px] font-mono text-aryak-accent font-black tracking-widest">
                      SOURCE: GEMINI_3_FLASH // BEHAVIORAL_TELEMETRY_ENGINE
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        )}

        <div className="pt-20 text-center">
          <p className="font-mono text-[9px] uppercase tracking-[0.5em] text-aryak-muted/40">
            "HONESTY IS THE ONLY FEEDBACK LOOP THAT WORKS."
          </p>
        </div>
      </main>
    </div>
  );
}
