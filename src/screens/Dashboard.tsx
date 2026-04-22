import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { collection, query, where, onSnapshot, doc, getDoc, setDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Mission, MissionLog } from '../types';
import { formatDate, cn } from '../lib/utils';
import { CheckCircle2, Circle, AlertTriangle, MessageSquare, BookOpen, User as UserIcon, BarChart3, Clock, Sparkles, Volume2, Target, Flame } from 'lucide-react';
import { Link } from 'react-router-dom';
import { suggestMission, MissionSuggestion, textToSpeech } from '../services/gemini';

export default function Dashboard() {
  const { profile, user } = useAuth();
  const [missions, setMissions] = useState<Mission[]>([]);
  const [logs, setLogs] = useState<Record<string, MissionLog>>({});
  const [aiSuggestion, setAiSuggestion] = useState<MissionSuggestion | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);
  const [vocalizing, setVocalizing] = useState(false);
  const today = formatDate(new Date());

  // Streak logic
  useEffect(() => {
    if (!user || !profile || missions.length === 0) return;

    const completedCount = (Object.values(logs) as MissionLog[]).filter(l => l.completed).length;
    
    if (completedCount === missions.length && profile.streakUpdatedAt !== today) {
      const updateStreak = async () => {
        const userRef = doc(db, 'users', user.uid);
        const yesterday = formatDate(new Date(Date.now() - 24 * 60 * 60 * 1000));
        
        let newStreak = (profile.missionStreak || 0) + 1;
        
        // Reset streak if last update was not yesterday (and not today)
        if (profile.streakUpdatedAt && profile.streakUpdatedAt !== yesterday && profile.streakUpdatedAt !== today) {
          newStreak = 1;
        }

        try {
          await setDoc(userRef, { 
            missionStreak: newStreak,
            streakUpdatedAt: today 
          }, { merge: true });
        } catch (err) {
          console.error("Failed to update streak:", err);
        }
      };
      updateStreak();
    }
  }, [logs, missions, profile, user, today]);

  useEffect(() => {
    if (!user || !profile) return;
    
    const fetchAiSuggestion = async () => {
      const stored = localStorage.getItem(`ai_mission_${today}`);
      if (stored) {
        setAiSuggestion(JSON.parse(stored));
      } else {
        setLoadingAi(true);
        const suggestion = await suggestMission(profile);
        if (suggestion) {
          setAiSuggestion(suggestion);
          localStorage.setItem(`ai_mission_${today}`, JSON.stringify(suggestion));
        }
        setLoadingAi(false);
      }
    };
    fetchAiSuggestion();
  }, [user, profile, today]);

  useEffect(() => {
    if (!user) return;

    const q = query(collection(db, 'users', user.uid, 'missions'), where('type', '==', 'daily'));
    const unsubscribeMissions = onSnapshot(q, (snapshot) => {
      const sortedMissions = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() } as Mission))
        .sort((a, b) => (a.scheduledTime || '00:00').localeCompare(b.scheduledTime || '00:00'));
      setMissions(sortedMissions);
    });

    const qLogs = query(collection(db, 'users', user.uid, 'missionLogs'), where('date', '==', today));
    const unsubscribeLogs = onSnapshot(qLogs, (snapshot) => {
      const logMap: Record<string, MissionLog> = {};
      snapshot.docs.forEach(doc => {
        const data = doc.data() as MissionLog;
        logMap[data.missionId] = data;
      });
      setLogs(logMap);
    });

    return () => {
      unsubscribeMissions();
      unsubscribeLogs();
    };
  }, [user, today]);

  const toggleMission = async (missionId: string) => {
    if (!user) return;
    const logId = `${today}_${missionId}`;
    const logRef = doc(db, 'users', user.uid, 'missionLogs', logId);
    const existingLog = logs[missionId];

    try {
      await setDoc(logRef, {
        missionId,
        userId: user.uid,
        date: today,
        completed: !existingLog?.completed,
        completedAt: !existingLog?.completed ? serverTimestamp() : null
      });
    } catch (error) {
      console.error(error);
    }
  };

  const completionRate = missions.length > 0
    ? Math.round(((Object.values(logs) as MissionLog[]).filter(l => l.completed).length / missions.length) * 100)
    : 0;

  const handleVocalizeDirective = async () => {
    if (!aiSuggestion) return;
    setVocalizing(true);
    try {
      const text = `Today's Prime Directive: ${aiSuggestion.title}. ${aiSuggestion.description}. Execute with intensity level ${aiSuggestion.difficulty}.`;
      const base64 = await textToSpeech(text);
      if (base64) {
        const audio = new Audio(`data:audio/wav;base64,${base64}`);
        await audio.play();
      }
    } catch (error) {
      console.error(error);
    } finally {
      setVocalizing(false);
    }
  };

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line overflow-hidden">
      {/* Header Section */}
      <header className="border-b border-aryak-border p-8 flex justify-between items-end bg-aryak-bg/50 backdrop-blur-xl">
        <div>
          <h1 className="system-label">System Protocol</h1>
          <div className="text-5xl font-black tracking-tighter text-white uppercase">
            ARYAK SYSTEM <span className="text-aryak-border">v2.4</span>
          </div>
        </div>
        <div className="text-right hidden sm:block">
          <div className="system-label">Cycle Status</div>
          <div className="text-2xl font-mono text-aryak-accent uppercase tracking-tight">OPERATIONAL // {today}</div>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: High Level Metrics */}
        <section className="w-[340px] border-r border-aryak-border p-8 flex flex-col justify-between bg-aryak-bg-soft hidden lg:flex">
          <div>
            <div className="mb-12">
              <h2 className="system-label">Discipline Rating</h2>
              <div className="metric-large">{profile?.disciplineRating || 0}<span className="text-2xl opacity-30">.0</span></div>
              <div className="h-1 bg-aryak-border mt-6 relative overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: `${profile?.disciplineRating || 0}%` }}
                  className="absolute top-0 left-0 h-full bg-white transition-all duration-1000"
                />
              </div>
            </div>

            <div className="space-y-8">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <Flame size={14} className="text-aryak-accent" />
                  <div className="data-label text-aryak-muted font-bold !mb-0">Commitment Streak</div>
                </div>
                <div className="text-xl font-mono text-white tracking-tight flex items-baseline gap-2">
                  <span className="text-3xl font-black text-aryak-accent">{profile?.missionStreak || 0}</span>
                  <span className="text-xs opacity-50">CYCLES</span>
                </div>
              </div>
              <div>
                <div className="data-label mb-2 text-aryak-muted font-bold">Consistency Score</div>
                <div className="text-xl font-mono text-white tracking-tight">
                  {completionRate > 90 ? 'A+ [SUPERIOR]' : completionRate > 70 ? 'B [STABLE]' : 'F [FAILING]'}
                </div>
              </div>
              <div>
                <div className="data-label mb-2 text-aryak-muted font-bold">Accountability Level</div>
                <div className="text-xl font-mono text-white tracking-tight">LVL {profile?.missCount || 0} // {profile?.status || 'ACTIVE'}</div>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="p-5 border border-white/20 bg-black overflow-hidden relative group">
              <div className="absolute -top-10 -right-10 w-24 h-24 bg-aryak-accent blur-3xl opacity-10 group-hover:opacity-20 transition-all" />
              <div className="flex items-center gap-2 mb-3">
                <Sparkles size={14} className="text-aryak-accent" />
                <h3 className="text-[10px] uppercase font-black tracking-widest text-aryak-accent">AI Prime Directive</h3>
              </div>
              
              {loadingAi ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-4 bg-aryak-border w-3/4" />
                  <div className="h-8 bg-aryak-border w-full" />
                </div>
              ) : aiSuggestion ? (
                <div className="space-y-3">
                  <div className="text-lg font-black uppercase tracking-tighter text-white leading-none">
                    {aiSuggestion.title}
                  </div>
                  <p className="text-[11px] text-aryak-muted leading-tight uppercase font-mono italic">
                    "{aiSuggestion.description}"
                  </p>
                  <div className="flex items-center gap-2 pt-2 border-t border-aryak-border justify-between">
                    <div className="flex items-center gap-2">
                       <span className="text-[8px] font-black font-mono text-aryak-border uppercase">Intensity:</span>
                       <div className="flex gap-0.5">
                         {[...Array(10)].map((_, i) => (
                           <div 
                             key={i} 
                             className={cn(
                               "w-2 h-1", 
                               i < aiSuggestion.difficulty ? "bg-aryak-accent" : "bg-aryak-border"
                             )} 
                           />
                         ))}
                       </div>
                    </div>
                    <button 
                      onClick={handleVocalizeDirective}
                      disabled={vocalizing}
                      className={cn(
                        "p-1 border border-aryak-border hover:border-aryak-accent hover:text-aryak-accent transition-all",
                        vocalizing && "animate-pulse border-aryak-accent text-aryak-accent"
                      )}
                    >
                      <Volume2 size={12} />
                    </button>
                  </div>
                </div>
              ) : (
                <p className="text-[9px] text-aryak-muted font-mono uppercase">Analyzing core telemetry...</p>
              )}
            </div>

            <div className="p-5 border border-aryak-border bg-black">
              <div className="text-[10px] uppercase text-aryak-danger font-bold mb-2">Internal Telemetry</div>
              <p className="text-[11px] text-aryak-muted leading-relaxed uppercase tracking-tight italic">
                System is watching for slippage in routine. Protocol breach will result in instant escalation.
              </p>
            </div>
          </div>
        </section>

        {/* Main Engine: Missions & Execution */}
        <section className="flex-1 p-8 flex flex-col overflow-y-auto pb-44">
          <div className="flex justify-between items-center mb-10">
            <h2 className="text-3xl font-black uppercase tracking-tight">Missions</h2>
            <span className="text-xs font-mono text-aryak-muted">
              [{(Object.values(logs) as MissionLog[]).filter(l => l.completed).length}/{missions.length} COMPLETE]
            </span>
          </div>

          <div className="space-y-2 mb-12">
            {missions.length === 0 && (
              <div className="mission-item opacity-50 justify-center h-40 border-dashed">
                <span className="text-xs font-mono text-aryak-muted">NO ACTIVE MISSIONS DETECTED // SYNC REQUIRED</span>
              </div>
            )}
            {missions.map((mission, idx) => {
              const isCompleted = logs[mission.id]?.completed;
              return (
                <div
                  key={mission.id}
                  onClick={() => toggleMission(mission.id)}
                  className={cn(
                    "mission-item",
                    isCompleted && "bg-black opacity-80"
                  )}
                >
                  <div className="flex flex-col gap-1">
                    <span className={cn(
                      "text-xl font-black tracking-tighter uppercase",
                      isCompleted ? "text-aryak-accent" : "text-white"
                    )}>
                      {String(idx + 1).padStart(2, '0')}. {mission.title}
                    </span>
                    {mission.scheduledTime && (
                      <div className="flex items-center gap-1">
                        <div className="px-1.5 py-0.5 bg-aryak-accent/20 border border-aryak-accent/50 text-[8px] font-black font-mono text-aryak-accent uppercase">
                          Execution: {mission.scheduledTime}
                        </div>
                        <span className="text-[9px] font-mono font-bold text-aryak-muted uppercase">T-Minus Protocol</span>
                      </div>
                    )}
                  </div>
                  <span className={cn(
                    "font-mono text-xs font-bold px-2 py-1",
                    isCompleted ? "text-aryak-accent underline" : "text-aryak-muted"
                  )}>
                    {isCompleted ? 'DONE' : 'MARK COMPLETE'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Mobile Metrics View (Hidden on Tablet/Desktop sidebar) */}
          <div className="lg:hidden grid grid-cols-2 gap-4 mb-12">
            <div className="card-technical p-4 flex flex-col">
              <span className="system-label !mb-1 !text-[8px]">Discipline</span>
              <span className="text-3xl font-black">{profile?.disciplineRating}%</span>
            </div>
            <div className="card-technical p-4 flex flex-col">
              <span className="system-label !mb-1 !text-[8px]">Daily Score</span>
              <span className="text-3xl font-black">{completionRate}%</span>
            </div>
          </div>

          {/* Journal Reflection Teaser */}
          <div className="mt-8 border-t border-aryak-border pt-8">
            <h2 className="system-label !text-aryak-muted">Brutal Reflection Module</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Link to="/journal" className="bg-black border border-aryak-border p-5 hover:border-white transition-all">
                <label className="text-[9px] uppercase text-aryak-muted block mb-2 font-bold tracking-widest">Execute Journal Entry</label>
                <p className="text-sm text-aryak-muted italic font-light">"Identity points of failure before they become permanent..."</p>
              </Link>
              <div className="bg-black border border-aryak-border p-5">
                <label className="text-[9px] uppercase text-aryak-muted block mb-2 font-bold tracking-widest">Protocol Status</label>
                <div className={cn(
                  "text-xl uppercase font-black tracking-tighter",
                  profile?.status === 'active' ? "text-aryak-accent" : "text-aryak-danger"
                )}>
                  {profile?.status === 'active' ? 'NO BREACH DETECTED' : 'BREACH IN PROGRESS'}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer Bar */}
      <footer className="footer-bar bg-white text-black py-3 px-8 flex justify-between items-center z-10">
        <span className="text-[9px] font-black uppercase tracking-[0.3em]">System Oversight: Active // {user?.uid.slice(0, 8)}</span>
        <div className="flex gap-1 sm:gap-8 overflow-x-auto no-scrollbar">
          <Link to="/journal" className="text-[9px] font-black uppercase underline whitespace-nowrap">Access Journal</Link>
          <Link to="/chat" className="text-[9px] font-black uppercase underline whitespace-nowrap">Comms Rail</Link>
          <Link to="/profile" className="text-[9px] font-black uppercase underline whitespace-nowrap">Registry</Link>
          <Link to="/chat" className="text-[9px] font-black uppercase underline text-red-600 whitespace-nowrap">Emergency Protocol</Link>
        </div>
      </footer>
    </div>
  );
}

