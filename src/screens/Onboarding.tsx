import React, { useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';
import { UserProfile } from '../types';
import { cn } from '../lib/utils';

export default function Onboarding() {
  const { user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [data, setData] = useState({
    currentRoutine: '',
    biggestLeak: '',
    primaryGoal: '',
  });

  const handleComplete = async () => {
    if (!user) return;

    const profile: UserProfile = {
      userId: user.uid,
      email: user.email || '',
      name: user.displayName || 'Operator',
      role: 'client',
      onboardingComplete: true,
      disciplineRating: 50,
      consistencyScore: 0,
      primaryGoal: data.primaryGoal,
      biggestLeak: data.biggestLeak,
      currentRoutine: data.currentRoutine,
      planLevel: 'basic',
      status: 'active',
      missCount: 0,
      missionStreak: 0,
      streakUpdatedAt: '',
      lastActiveAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(doc(db, 'users', user.uid), {
        ...profile,
        createdAt: serverTimestamp(),
        lastActiveAt: serverTimestamp(),
      });
      
      // Auto-generate initial missions (example defaults)
      const missions = [
        { title: 'Morning Routine: Start at 6:00 AM', type: 'daily', scheduledTime: '06:00', duration: 60 },
        { title: 'Deep Work: 4 Hours Execution', type: 'daily', scheduledTime: '09:00', duration: 240 },
        { title: 'Daily Inventory: Reflect & Correct', type: 'daily', scheduledTime: '21:00', duration: 30 },
      ];

      for (const m of missions) {
        const mRef = doc(db, 'users', user.uid, 'missions', crypto.randomUUID());
        await setDoc(mRef, {
          ...m,
          userId: user.uid,
          isDefault: true,
          createdAt: serverTimestamp(),
        });
      }

      await refreshProfile();
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col items-center justify-center p-8 border-[12px] border-aryak-line">
      <div className="w-full max-w-xl space-y-16">
        <div className="space-y-4 border-b border-aryak-border pb-8">
          <h1 className="system-label">Operator Configuration Protocol</h1>
          <div className="flex justify-between items-end">
            <h2 className="text-5xl font-black uppercase tracking-tighter">DATA ENTRY</h2>
            <span className="font-mono text-xl text-aryak-accent">[{step}/03]</span>
          </div>
        </div>

        <div className="space-y-12">
          {step === 1 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="space-y-4">
                <label className="system-label text-white">Current Routine Logistics</label>
                <p className="text-[10px] text-aryak-muted uppercase tracking-wider">Submit a brutal analysis of your existing daily structure.</p>
                <textarea 
                  className="input-aryak w-full h-48 italic" 
                  placeholder="IDENTIFY TIME BLOCKS AND HABIT SLOTS..."
                  value={data.currentRoutine}
                  onChange={(e) => setData({ ...data, currentRoutine: e.target.value })}
                />
              </div>
              <button 
                onClick={() => setStep(2)} 
                className="btn-primary w-full py-6 text-lg tracking-widest flex items-center justify-center gap-4 group"
              >
                COMMIT DATA <span className="opacity-30 group-hover:opacity-100 transition-opacity">→</span>
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="space-y-4">
                <label className="system-label text-white">Vulnerability Analysis: Biggest Leak</label>
                <p className="text-[10px] text-aryak-muted uppercase tracking-wider">Locate where focus breaks. Pinpoint the primary source of entropy.</p>
                <textarea 
                  className="input-aryak w-full h-48 italic" 
                  placeholder="WHERE DO YOU NEGOTIATE WITH YOURSELF?"
                  value={data.biggestLeak}
                  onChange={(e) => setData({ ...data, biggestLeak: e.target.value })}
                />
              </div>
              <button 
                onClick={() => setStep(3)} 
                className="btn-primary w-full py-6 text-lg tracking-widest flex items-center justify-center gap-4 group"
              >
                COMMIT DATA <span className="opacity-30 group-hover:opacity-100 transition-opacity">→</span>
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
              <div className="space-y-4">
                <label className="system-label text-white">Objective: 90-Day Absolute Outcome</label>
                <p className="text-[10px] text-aryak-muted uppercase tracking-wider">Define the endpoint. Results must be measurable and verifiable.</p>
                <textarea 
                  className="input-aryak w-full h-48 italic" 
                  placeholder="WHAT IS THE IDENTITY SHIFT REQUIRED?"
                  value={data.primaryGoal}
                  onChange={(e) => setData({ ...data, primaryGoal: e.target.value })}
                />
              </div>
              <button 
                onClick={handleComplete} 
                className="btn-primary-accent w-full py-6 text-lg tracking-widest flex items-center justify-center gap-4 group"
              >
                INITIALIZE CORE PROTOCOL <span className="opacity-30 group-hover:opacity-100 transition-opacity">⚡</span>
              </button>
            </motion.div>
          )}
        </div>

        <div className="flex justify-center gap-4">
          {[1, 2, 3].map((s) => (
            <div 
              key={s} 
              className={cn(
                "h-1 transition-all duration-500",
                step === s ? "w-12 bg-white" : "w-4 bg-aryak-border"
              )} 
            />
          ))}
        </div>
      </div>
    </div>
  );
}

