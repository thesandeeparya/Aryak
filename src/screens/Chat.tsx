import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'motion/react';
import { useAuth } from '../hooks/useAuth';
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { ChatMessage, ChatMessageType } from '../types';
import { Send, ChevronLeft, Bot, User, HelpCircle, ShieldAlert, MessageCircle, Sparkles, Volume2, Camera, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { getStrategicAdvice, textToSpeech, calculateImageAnalysis } from '../services/gemini';
import { cn } from '../lib/utils';

export default function Chat() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [vocalizingId, setVocalizingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    
    // For simplicity in this demo, we use a single thread per user
    const q = query(
      collection(db, 'users', user.uid, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      setMessages(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage)));
    });

    return () => unsubscribe();
  }, [user]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (content: string, type: ChatMessageType = 'feedback') => {
    if (!user || !content.trim()) return;

    try {
      await addDoc(collection(db, 'users', user.uid, 'messages'), {
        senderId: user.uid,
        content,
        type,
        createdAt: serverTimestamp(),
      });
      setInput('');
      
      // AI triggers for advice
      await triggerAIResponse(content, type);
    } catch (error) {
      console.error(error);
    }
  };

  const triggerAIResponse = async (userPrompt: string, type: string) => {
    if (!user) return;
    setLoading(true);
    try {
      // Map history for Gemini API
      const history = messages.slice(-10).map(msg => ({
        role: msg.senderId === 'system' ? 'model' as const : 'user' as const,
        parts: [{ text: msg.content }]
      }));

      const aiText = await getStrategicAdvice(userPrompt, history);
      
      await addDoc(collection(db, 'users', user.uid, 'messages'), {
        senderId: 'system',
        content: aiText,
        type: 'system',
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const vocalize = async (id: string, text: string) => {
    setVocalizingId(id);
    try {
      const base64 = await textToSpeech(text);
      if (base64) {
        const audio = new Audio(`data:audio/wav;base64,${base64}`);
        await audio.play();
      }
    } catch (error) {
      console.error("Vocalization failed:", error);
    } finally {
      setVocalizingId(null);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    setLoading(true);
    try {
      const reader = new FileReader();
      reader.onloadend = async () => {
        const base64 = (reader.result as string).split(',')[1];
        const analysis = await calculateImageAnalysis(base64, file.type);
        
        await addDoc(collection(db, 'users', user.uid, 'messages'), {
          senderId: user.uid,
          content: `[VISION_SYNC: ${file.name}]`,
          type: 'vision',
          createdAt: serverTimestamp(),
        });

        if (analysis) {
          await addDoc(collection(db, 'users', user.uid, 'messages'), {
            senderId: 'system',
            content: analysis,
            type: 'system',
            createdAt: serverTimestamp(),
          });
        }
      };
      reader.readAsDataURL(file);
    } catch (error) {
      console.error("Vision Analysis failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-aryak-bg border-[12px] border-aryak-line overflow-hidden">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-md sticky top-0 z-10">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Secure Comms</h1>
            <span className="system-label">High-Intent Channel</span>
          </div>
        </div>
        <div className="text-right hidden sm:block">
           <span className="data-label">Status</span>
           <div className="text-xs font-mono text-aryak-accent uppercase">ENCRYPTED // ACTIVE</div>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-8 space-y-8 pb-40">
        {messages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.senderId === 'system' ? 'justify-start' : 'justify-end'}`}>
            <div className={`max-w-[85%] p-6 border ${msg.senderId === 'system' ? 'border-aryak-border bg-aryak-subtle' : 'border-white/20 bg-white/5'}`}>
              <div className="flex items-center gap-3 mb-4 border-b border-aryak-border pb-2">
                {msg.senderId === 'system' ? <Bot size={14} className="text-aryak-accent" /> : <User size={14} className="text-aryak-muted" />}
                <span className="text-[10px] uppercase font-black tracking-widest">{msg.senderId === 'system' ? 'ARYAK_OS' : 'OPERATOR'}</span>
                <span className="font-mono text-[8px] opacity-30 ml-auto">{msg.type.toUpperCase()}</span>
              </div>
              <p className="text-sm leading-relaxed font-light text-white/90">{msg.content}</p>
              
              {msg.senderId === 'system' && (
                <div className="mt-4 pt-4 border-t border-aryak-border flex justify-end">
                  <button 
                    onClick={() => vocalize(msg.id, msg.content)}
                    disabled={vocalizingId === msg.id}
                    className={cn(
                      "flex items-center gap-2 text-[8px] font-black uppercase tracking-widest px-2 py-1 border transition-all",
                      vocalizingId === msg.id 
                        ? "border-aryak-accent text-aryak-accent animate-pulse" 
                        : "border-aryak-border text-aryak-muted hover:border-white hover:text-white"
                    )}
                  >
                    <Volume2 size={10} />
                    {vocalizingId === msg.id ? "VOCALIZING..." : "INITIATE VOCAL BRIEFING"}
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="p-6 border border-aryak-border bg-aryak-subtle animate-pulse">
              <span className="system-label !mb-0">ANALYZING PATTERNS // GENAI_MOD_3.1</span>
            </div>
          </div>
        )}
        <div ref={scrollRef} />
      </div>

      <div className="fixed bottom-0 left-0 right-0 p-8 bg-black border-t border-aryak-border space-y-6">
        <div className="flex gap-4 justify-center">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleImageUpload} 
            accept="image/*" 
            className="hidden" 
          />
          <button 
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 border border-aryak-border px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all"
          >
            <Camera size={12} /> Vision Sync
          </button>
          <button 
            onClick={() => sendMessage("I need tactical advice on focus retention.", 'help')}
            className="flex items-center gap-2 border border-aryak-border px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-white hover:text-black transition-all"
          >
            <HelpCircle size={12} /> Request Counsel
          </button>
          <button 
            onClick={() => sendMessage("Encountered a major blocker in mission execution.", 'blocker')}
            className="flex items-center gap-2 border border-aryak-danger/50 px-4 py-2 text-[10px] font-black uppercase tracking-[0.2em] hover:bg-aryak-danger hover:text-white transition-all text-aryak-danger"
          >
            <ShieldAlert size={12} /> Signal Blocker
          </button>
        </div>

        <form 
          onSubmit={(e) => { e.preventDefault(); sendMessage(input); }}
          className="flex gap-1"
        >
          <input 
            className="input-aryak flex-1 !py-5" 
            placeholder="ENTER HIGH-INTENT PROTOCOL INPUT..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
          />
          <button type="submit" className="btn-primary p-5 px-8">
            <Send size={24} />
          </button>
        </form>
      </div>
    </div>
  );
}

