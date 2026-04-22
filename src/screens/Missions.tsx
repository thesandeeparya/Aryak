import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { db } from '../lib/firebase';
import { collection, query, where, onSnapshot, doc, setDoc, deleteDoc, serverTimestamp } from 'firebase/firestore';
import { Mission } from '../types';
import { cn } from '../lib/utils';
import { ChevronLeft, Plus, Trash2, Clock, Calendar, Save, Sparkles, BrainCircuit } from 'lucide-react';
import { motion } from 'motion/react';
import { syncMissionToGoogleCalendar } from '../services/calendarService';
import { signInWithGoogle } from '../lib/firebase';
import { suggestMission } from '../services/gemini';

export default function Missions() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [newMission, setNewMission] = useState({ title: '' });
  const [timeInput, setTimeInput] = useState({ hours: '', minutes: '' });
  const [durationInput, setDurationInput] = useState({ hours: '0', minutes: '30' });
  const [syncStatus, setSyncStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleReauthorize = async () => {
    try {
      setSyncStatus('Re-authorizing Google Calendar...');
      await signInWithGoogle();
      setSyncStatus('Authorization Successful.');
      setTimeout(() => setSyncStatus(null), 2000);
    } catch (error: any) {
      setSyncStatus(`Auth Error: ${error.message}`);
    }
  };

  useEffect(() => {
    if (!user) return;
    const q = query(collection(db, 'users', user.uid, 'missions'), where('type', '==', 'daily'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const sortedMissions = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Mission))
        .sort((a, b) => (a.scheduledTime || '00:00').localeCompare(b.scheduledTime || '00:00'));
      setMissions(sortedMissions);
    });
    return () => unsubscribe();
  }, [user]);

  const handleSyncAll = async () => {
    const token = sessionStorage.getItem('google_access_token');
    if (!token) {
      setSyncStatus('Re-authentication required for calendar access.');
      return;
    }

    try {
      setSyncStatus(`Synchronizing all protocols...`);
      let successCount = 0;
      for (const mission of missions) {
        if (mission.scheduledTime) {
          await syncMissionToGoogleCalendar(mission, token);
          successCount++;
        }
      }
      setSyncStatus(`Sync Complete: ${successCount} missions updated.`);
      setTimeout(() => setSyncStatus(null), 3000);
    } catch (error: any) {
      setSyncStatus(`Partial Sync Error: ${error.message}`);
    }
  };

  const handleAddMission = async () => {
    if (!user || !newMission.title) return;
    setError(null);
    
    // Validate and combine time
    const h = parseInt(timeInput.hours);
    const m = parseInt(timeInput.minutes);
    
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) {
      setError('INVALID TIME: HOURS [0-23] AND MINUTES [0-59] REQUIRED.');
      return;
    }

    const scheduledTime = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;

    // Validate and calculate duration
    const durH = parseInt(durationInput.hours) || 0;
    const durM = parseInt(durationInput.minutes) || 0;
    
    if (durH < 0 || durM < 0 || (durH === 0 && durM === 0)) {
      setError('INVALID DURATION: SPECIFY EXECUTION WINDOW.');
      return;
    }
    
    const durationTotalMinutes = (durH * 60) + durM;

    const id = crypto.randomUUID();
    const mRef = doc(db, 'users', user.uid, 'missions', id);
    
    const missionData: Partial<Mission> = {
      title: newMission.title,
      type: 'daily',
      scheduledTime: scheduledTime,
      duration: durationTotalMinutes,
      userId: user.uid,
      isDefault: false,
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(mRef, {
        ...missionData,
        createdAt: serverTimestamp(),
      });
      setIsAdding(false);
      setNewMission({ title: '' });
      setTimeInput({ hours: '', minutes: '' });
      setDurationInput({ hours: '0', minutes: '30' });
      setError(null);
    } catch (error) {
      console.error(error);
      setError('SYSTEM ERROR: UNABLE TO REGISTER MISSION.');
    }
  };

  const handleDeleteMission = async (id: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'users', user.uid, 'missions', id));
    } catch (error) {
      console.error(error);
    }
  };

  const handleSyncToCalendar = async (mission: Mission) => {
    const token = sessionStorage.getItem('google_access_token');
    if (!token) {
      setSyncStatus('Re-authentication required for calendar access.');
      return;
    }

    try {
      setSyncStatus(`Syncing: ${mission.title}...`);
      await syncMissionToGoogleCalendar(mission, token);
      setSyncStatus(`Synced: ${mission.title}`);
      setTimeout(() => setSyncStatus(null), 3000);
    } catch (error: any) {
      setSyncStatus(`Error: ${error.message}`);
    }
  };

  const handleAiGenerate = async () => {
    if (!profile) return;
    setGenerating(true);
    try {
      const suggestion = await suggestMission(profile);
      if (suggestion) {
        setNewMission({ title: suggestion.title.toUpperCase() });
        // Optionally pre-fill other fields if available
        setIsAdding(true);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all text-white">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Mission Management</h1>
            <span className="system-label">Protocol Definition</span>
          </div>
        </div>
        <div className="flex gap-4">
          <button 
            onClick={handleSyncAll}
            className="px-4 py-2 border border-aryak-border text-[10px] font-black uppercase hover:border-aryak-accent transition-all flex items-center gap-2 bg-black"
          >
            <Save size={14} /> Global Sync
          </button>
          <button 
            onClick={handleReauthorize}
            className="px-4 py-2 border border-aryak-border text-[10px] font-black uppercase hover:border-aryak-accent transition-all flex items-center gap-2"
          >
            <Calendar size={14} /> Authorize Calendar
          </button>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-4xl mx-auto w-full space-y-12 pb-32">
        {syncStatus && (
          <div className="p-4 border border-aryak-accent bg-aryak-accent/5 text-aryak-accent font-mono text-xs uppercase text-center animate-pulse">
            {syncStatus}
          </div>
        )}

        {/* Add Mission Form */}
        <div className="flex gap-4">
          {!isAdding && (
            <>
              <button 
                onClick={() => {
                  setIsAdding(true);
                  setError(null);
                }}
                className="flex-1 py-8 border border-dashed border-aryak-border flex items-center justify-center gap-4 text-aryak-muted hover:border-white hover:text-white transition-all group"
              >
                <Plus size={24} className="opacity-50 group-hover:opacity-100" />
                <span className="text-lg font-black uppercase tracking-widest">Register New Mission</span>
              </button>
              
              <button 
                onClick={handleAiGenerate}
                disabled={generating}
                className="w-1/3 py-8 border border-dashed border-aryak-accent/30 flex flex-col items-center justify-center gap-2 text-aryak-accent hover:border-aryak-accent hover:bg-aryak-accent/5 transition-all group disabled:opacity-50"
              >
                <Sparkles size={24} className={cn("opacity-50 group-hover:opacity-100", generating && "animate-spin")} />
                <span className="text-[10px] font-black uppercase tracking-widest">AI Generate Protocol</span>
              </button>
            </>
          )}
        </div>

        {isAdding && (
          <div className="p-8 border border-white bg-aryak-subtle space-y-8 shadow-[12px_12px_0px_0px_rgba(255,255,255,0.05)]">
            <div className="space-y-4">
              <label className="system-label !mb-0 text-white">Mission Title</label>
              <input 
                className="input-aryak w-full !text-lg"
                placeholder="E.G. DEEP WORK BLOCK 01"
                value={newMission.title}
                onChange={(e) => setNewMission({ ...newMission, title: e.target.value })}
              />
            </div>
            
            <div className="space-y-4">
              <label className="system-label !mb-0 text-white">Execution Timestamp (24H)</label>
              <div className="flex gap-4 items-center">
                <div className="flex gap-2 items-center">
                  <div className="group relative w-32">
                    <span className="absolute -top-2 left-3 px-1 bg-black text-[8px] font-black text-aryak-muted uppercase z-10">Hours</span>
                    <input 
                      type="number"
                      min="0"
                      max="23"
                      placeholder="00"
                      className="input-aryak w-full text-center !text-2xl font-black"
                      value={timeInput.hours}
                      onChange={(e) => setTimeInput({ ...timeInput, hours: e.target.value })}
                    />
                  </div>
                  <span className="text-3xl font-black opacity-20">:</span>
                  <div className="group relative w-32">
                    <span className="absolute -top-2 left-3 px-1 bg-black text-[8px] font-black text-aryak-muted uppercase z-10">Minutes</span>
                    <input 
                      type="number"
                      min="0"
                      max="59"
                      placeholder="00"
                      className="input-aryak w-full text-center !text-2xl font-black"
                      value={timeInput.minutes}
                      onChange={(e) => setTimeInput({ ...timeInput, minutes: e.target.value })}
                    />
                  </div>
                </div>
                <div className="flex-1 text-[10px] text-aryak-muted uppercase tracking-[0.2em] font-bold pl-4 border-l border-aryak-border">
                  System expects exact deployment time for daily protocol.
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="system-label !mb-0 text-white">Execution Window (Duration)</label>
              <div className="flex gap-4 items-center">
                <div className="flex gap-2 items-center">
                  <div className="group relative w-32">
                    <span className="absolute -top-2 left-3 px-1 bg-black text-[8px] font-black text-aryak-muted uppercase z-10">Hours</span>
                    <input 
                      type="number"
                      min="0"
                      className="input-aryak w-full text-center !text-2xl font-black"
                      value={durationInput.hours}
                      onChange={(e) => setDurationInput({ ...durationInput, hours: e.target.value })}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-aryak-muted uppercase">H</span>
                  <div className="group relative w-32">
                    <span className="absolute -top-2 left-3 px-1 bg-black text-[8px] font-black text-aryak-muted uppercase z-10">Minutes</span>
                    <input 
                      type="number"
                      min="0"
                      max="59"
                      className="input-aryak w-full text-center !text-2xl font-black"
                      value={durationInput.minutes}
                      onChange={(e) => setDurationInput({ ...durationInput, minutes: e.target.value })}
                    />
                  </div>
                  <span className="text-[10px] font-bold text-aryak-muted uppercase">M</span>
                </div>
                <div className="flex-1 text-[10px] text-aryak-muted uppercase tracking-[0.2em] font-bold pl-4 border-l border-aryak-border">
                  Default window is 30M. System allocates this block on calendar.
                </div>
              </div>
            </div>

            {error && (
              <div className="p-4 border border-aryak-danger bg-aryak-danger/10 text-aryak-danger font-mono text-[10px] uppercase font-black">
                PROTOCOL BREACH: {error}
              </div>
            )}

            <div className="flex gap-4 pt-4">
              <button 
                onClick={handleAddMission}
                className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
              >
                <Save size={18} /> COMMIT PROTOCOL
              </button>
              <button 
                onClick={() => {
                  setIsAdding(false);
                  setError(null);
                }}
                className="btn-outline px-8"
              >
                ABORT
              </button>
            </div>
          </div>
        )}

        {/* Mission List */}
        <div className="space-y-4">
          <h2 className="system-label">Active Protocols [{missions.length}]</h2>
          <div className="space-y-2">
            {missions.length === 0 && (
              <div className="h-32 flex flex-col items-center justify-center border border-dashed border-aryak-border opacity-30 italic text-sm">
                No custom protocols detected.
              </div>
            )}
            {missions.map((mission) => (
              <div key={mission.id} className="mission-item !cursor-default group/item">
                <div className="flex flex-col gap-1">
                  <span className="text-xl font-black uppercase tracking-tighter text-white">{mission.title}</span>
                  <div className="flex items-center gap-4 text-[10px] font-mono text-aryak-muted font-bold">
                    <div className="flex items-center gap-1">
                      <Clock size={12} className="text-aryak-accent" />
                      {mission.scheduledTime ? mission.scheduledTime : 'NOT SCHEDULED'}
                    </div>
                    {mission.duration && (
                      <div className="flex items-center gap-1 border-l border-aryak-border pl-4">
                        <span className="text-white">DUR:</span>
                        {mission.duration >= 60 
                          ? `${Math.floor(mission.duration / 60)}H ${mission.duration % 60}M` 
                          : `${mission.duration}M`}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-3 items-center">
                  {mission.scheduledTime && (
                    <button 
                      onClick={() => handleSyncToCalendar(mission)}
                      title="Sync to Google Calendar"
                      className="p-2 border border-aryak-border hover:border-aryak-accent hover:text-aryak-accent transition-all bg-black"
                    >
                      <Calendar size={16} />
                    </button>
                  )}
                  <button 
                    onClick={() => handleDeleteMission(mission.id)}
                    className="p-2 border border-aryak-border hover:border-aryak-danger hover:text-aryak-danger transition-all bg-black opacity-0 group-hover/item:opacity-100"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
