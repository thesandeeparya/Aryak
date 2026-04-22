import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { collection, query, onSnapshot, doc, updateDoc, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserProfile, UserStatus } from '../types';
import { Shield, AlertCircle, TrendingDown, TrendingUp, Users, ChevronRight, Search, Trash2, Settings, ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Admin() {
  const { profile } = useAuth();
  const navigate = useNavigate();
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setClients(snapshot.docs.map(doc => ({ ...doc.data(), userId: doc.id } as UserProfile)));
    });

    return () => unsubscribe();
  }, []);

  const updateClientStatus = async (userId: string, status: UserStatus) => {
    const ref = doc(db, 'users', userId);
    await updateDoc(ref, { status });
  };

  const filteredClients = clients.filter(c => 
    c.name?.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Command Center</h1>
            <span className="system-label">Oversight // Global Telemetry</span>
          </div>
        </div>
        <div className="hidden md:flex gap-8">
            <div className="text-right">
              <span className="system-label">Total Operators</span>
              <div className="text-2xl font-black">{clients.length}</div>
            </div>
            <div className="text-right">
              <span className="system-label text-aryak-danger">Breach Count</span>
              <div className="text-2xl font-black text-aryak-danger">{clients.filter(c => c.status !== 'active').length}</div>
            </div>
        </div>
      </header>

      <main className="flex-1 p-8 space-y-12">
        <div className="max-w-xl">
          <label className="system-label">Search Signal</label>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-aryak-muted" size={16} />
            <input 
              className="input-aryak w-full !pl-12 !py-4" 
              placeholder="ENTER UNIQUE IDENTIFIER OR EMAIL..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredClients.map((client) => (
            <div key={client.userId} className="border border-aryak-border bg-aryak-subtle flex flex-col hover:border-white transition-all">
              <div className="p-6 border-b border-aryak-border flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-black uppercase tracking-tighter">{client.name}</h3>
                  <p className="font-mono text-[9px] text-aryak-muted">{client.email}</p>
                </div>
                <div className={cn(
                  "px-3 py-1 text-[10px] font-black uppercase",
                  client.status === 'active' ? 'bg-aryak-accent text-black' : 'bg-aryak-danger text-white'
                )}>
                  {client.status}
                </div>
              </div>

              <div className="p-6 grid grid-cols-2 gap-4 border-b border-aryak-border bg-black/20">
                <div>
                  <span className="system-label !mb-0 !text-[8px]">Discipline Rating</span>
                  <div className="text-2xl font-black">{client.disciplineRating}.0</div>
                </div>
                <div>
                  <span className="system-label !mb-0 !text-[8px]">Protocol Misses</span>
                  <div className="text-2xl font-black text-aryak-danger">{client.missCount || 0}</div>
                </div>
              </div>

              <div className="p-6 space-y-4">
                <div>
                  <span className="system-label !text-[8px]">Directive</span>
                  <p className="text-[11px] text-aryak-muted italic leading-snug uppercase tracking-tight line-clamp-2">
                    "{client.primaryGoal || 'NO GOAL DECLARED'}"
                  </p>
                </div>
                
                <div className="flex gap-2 pt-2">
                  <button 
                    onClick={() => updateClientStatus(client.userId, client.status === 'active' ? 'warning' : 'active')}
                    className="flex-1 py-4 border border-white text-[10px] font-black uppercase hover:bg-white hover:text-black transition-all"
                  >
                    Adjust Status
                  </button>
                </div>
              </div>
            </div>
          ))}
        </section>

        {filteredClients.length === 0 && (
          <div className="h-64 flex flex-col items-center justify-center border border-dashed border-aryak-border text-aryak-muted">
            <Settings size={32} className="mb-4 opacity-20" />
            <span className="text-[10px] font-black uppercase tracking-[0.2em]">Zero Active Signals Detected</span>
          </div>
        )}
      </main>
    </div>
  );
}

