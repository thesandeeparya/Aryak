import React from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { auth } from '../lib/firebase';
import { signOut } from 'firebase/auth';
import { useNavigate, Link } from 'react-router-dom';
import { LogOut, ChevronLeft, Shield, Award, Settings, CreditCard, ChevronRight, User as UserIcon, ShieldCheck } from 'lucide-react';

export default function Profile() {
  const { profile, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await signOut(auth);
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Identity Registry</h1>
            <span className="system-label">Operator Configuration</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-8 space-y-12 max-w-4xl mx-auto w-full pb-32">
        {/* User Summary */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 p-8 border border-aryak-border bg-aryak-subtle space-y-6">
            <div className="flex items-center gap-6">
              <div className="w-24 h-24 bg-white flex items-center justify-center border border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)]">
                <UserIcon size={48} className="text-black" />
              </div>
              <div>
                <h2 className="text-4xl font-black uppercase tracking-tighter">{user?.displayName}</h2>
                <p className="font-mono text-xs text-aryak-muted">{user?.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-8 pt-6 border-t border-aryak-border">
              <div>
                <span className="system-label">Registry Status</span>
                <div className="text-xl font-bold uppercase tracking-tight text-aryak-accent">{profile?.status}</div>
              </div>
              <div>
                <span className="system-label">Discipline Score</span>
                <div className="text-xl font-bold uppercase tracking-tight text-white">{profile?.disciplineRating}.0</div>
              </div>
              <div className="col-span-2 md:col-span-1">
                <span className="system-label">Commitment Streak</span>
                <div className="text-xl font-bold uppercase tracking-tight text-aryak-accent flex items-baseline gap-2">
                  <span className="text-3xl font-black">{profile?.missionStreak || 0}</span>
                  <span className="text-[10px] opacity-50">CYCLES</span>
                </div>
              </div>
            </div>
          </div>

          <div className="p-8 border border-aryak-border bg-black flex flex-col justify-between">
            <div>
              <span className="system-label">Current Plan</span>
              <div className="text-3xl font-black text-white italic uppercase tracking-tighter">{profile?.planLevel}</div>
            </div>
            <Link to="/billing" className="btn-primary py-3 text-center text-xs mt-4">Manage Subscription</Link>
          </div>
        </section>

        {/* Goals & Leaks */}
        <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="p-8 border border-aryak-border bg-aryak-subtle space-y-4">
            <h3 className="system-label text-white">90-Day Directive</h3>
            <p className="text-xl font-black text-aryak-muted leading-tight uppercase tracking-tighter italic">
              "{profile?.primaryGoal}"
            </p>
          </div>
          <div className="p-8 border border-aryak-border bg-aryak-subtle space-y-4">
            <h3 className="system-label text-white">Critical Weakness</h3>
            <p className="text-xl font-black text-aryak-danger leading-tight uppercase tracking-tighter italic">
              "{profile?.biggestLeak}"
            </p>
          </div>
        </section>

        {/* Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Link 
            to="/missions" 
            className="group border border-white p-6 flex items-center justify-between hover:bg-white hover:text-black transition-all"
          >
            <div className="flex items-center gap-4">
              <Settings size={24} />
              <span className="text-xl font-black uppercase tracking-tighter">Mission Protocols</span>
            </div>
            <ChevronRight size={20} />
          </Link>

          <Link 
            to="/courses" 
            className="group border border-white p-6 flex items-center justify-between hover:bg-white hover:text-black transition-all"
          >
            <div className="flex items-center gap-4">
              <Award size={24} />
              <span className="text-xl font-black uppercase tracking-tighter">Knowledge Rails</span>
            </div>
            <ChevronRight size={20} />
          </Link>

          {profile?.role === 'admin' && (
            <Link 
              to="/admin" 
              className="group border border-aryak-accent p-6 flex items-center justify-between hover:bg-aryak-accent hover:text-black transition-all md:col-span-2"
            >
              <div className="flex items-center gap-4">
                <ShieldCheck size={24} />
                <span className="text-xl font-black uppercase tracking-tighter text-center w-full">Access Command Center</span>
              </div>
              <ChevronRight size={20} />
            </Link>
          )}
          
          <button 
            onClick={handleLogout}
            className="border border-aryak-danger p-6 flex items-center justify-between text-aryak-danger hover:bg-aryak-danger hover:text-white transition-all uppercase font-black md:col-span-2"
          >
            <div className="flex items-center gap-4">
              <LogOut size={24} />
              <span className="text-xl tracking-tighter">Terminate Session</span>
            </div>
            <ChevronRight size={20} />
          </button>
        </div>
      </main>
    </div>
  );
}

