import React from 'react';
import { motion } from 'motion/react';
import { ChevronLeft, CreditCard, ShieldCheck, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function Billing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-aryak-bg flex flex-col border-[12px] border-aryak-line">
      <header className="p-8 border-b border-aryak-border flex items-center justify-between bg-aryak-bg/50 backdrop-blur-xl">
        <div className="flex items-center gap-6">
          <button onClick={() => navigate(-1)} className="p-3 border border-aryak-border hover:border-white transition-all">
            <ChevronLeft size={20} />
          </button>
          <div className="flex flex-col">
            <h1 className="text-3xl font-black uppercase tracking-tighter">Monetization</h1>
            <span className="system-label">Protocol Funding</span>
          </div>
        </div>
      </header>

      <main className="flex-1 p-8 max-w-4xl mx-auto w-full space-y-12 pb-32">
        <div className="space-y-4">
          <h3 className="system-label text-white">Registry Tiers</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="border border-aryak-border p-8 bg-aryak-subtle space-y-8 flex flex-col">
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <h4 className="text-4xl font-black uppercase tracking-tighter">OPERATOR</h4>
                  <p className="text-[10px] text-aryak-muted uppercase tracking-widest font-bold">Standard Self-Correction</p>
                </div>
                <span className="font-mono text-xl text-white opacity-40">$0/MO</span>
              </div>
              <div className="flex-1 space-y-4">
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-[11px] uppercase font-black tracking-tight text-white/60">
                    <ShieldCheck size={14} className="text-aryak-border" /> Daily Mission Engine
                  </li>
                  <li className="flex items-center gap-3 text-[11px] uppercase font-black tracking-tight text-white/60">
                    <ShieldCheck size={14} className="text-aryak-border" /> Routine Telemetry
                  </li>
                </ul>
              </div>
              <button disabled className="w-full py-4 border border-aryak-border text-[10px] font-black uppercase opacity-30 cursor-not-allowed">Active Registry</button>
            </div>

            <div className="border border-white p-8 bg-white text-black space-y-8 flex flex-col relative overflow-hidden shadow-[12px_12px_0px_0px_rgba(255,255,255,0.1)]">
              <div className="absolute top-0 right-0 bg-black text-white px-3 py-1 text-[9px] font-black uppercase">Alpha Access</div>
              <div className="flex justify-between items-start">
                <div className="space-y-2">
                  <h4 className="text-4xl font-black uppercase tracking-tighter">ELITE</h4>
                  <p className="text-[10px] text-black/60 uppercase tracking-widest font-bold">Manual Intervention</p>
                </div>
                <span className="font-mono text-xl font-bold">$299/QTR</span>
              </div>
              <div className="flex-1 space-y-4">
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-[11px] uppercase font-black tracking-tight">
                    <Zap size={14} className="fill-black" /> Private Mentor Channel
                  </li>
                  <li className="flex items-center gap-3 text-[11px] uppercase font-black tracking-tight">
                    <Zap size={14} className="fill-black" /> AI Behavioral Prediction
                  </li>
                  <li className="flex items-center gap-3 text-[11px] uppercase font-black tracking-tight">
                    <Zap size={14} className="fill-black" /> Pattern Reconstruction
                  </li>
                </ul>
              </div>
              <button className="w-full bg-black text-white py-6 text-xs font-black uppercase flex items-center justify-center gap-3 hover:bg-aryak-accent hover:text-black transition-all">
                <CreditCard size={20} /> Initialize Elite Protocol
              </button>
            </div>
          </div>
        </div>
        
        {/* Payment Methods Section */}
        <div className="space-y-6 pt-12 border-t border-aryak-border">
          <h3 className="system-label text-white">Payment Rail Authorization</h3>
          
          <div className="space-y-4">
            <div className="p-6 border border-white bg-white/5 flex items-center justify-between group hover:bg-white/10 transition-all">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-black border border-aryak-border">
                  <CreditCard size={24} className="text-white" />
                </div>
                <div>
                  <div className="text-lg font-black uppercase tracking-tighter">Primary Credit Card</div>
                  <div className="font-mono text-[10px] text-aryak-muted tracking-widest">VISA **** 4242 // EXP 12/28</div>
                </div>
              </div>
              <span className="text-[9px] font-black uppercase bg-aryak-accent text-black px-2 py-1">DEFAULT</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <button className="p-6 border border-aryak-border flex items-center gap-4 hover:border-white transition-all group">
                <div className="p-3 bg-black border border-aryak-border group-hover:border-white transition-all">
                  <ShieldCheck size={24} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-black uppercase tracking-widest">Connect PayPal</div>
                  <div className="font-mono text-[8px] text-aryak-muted uppercase">EXTERNAL SECURE GATEWAY</div>
                </div>
              </button>

              <button className="p-6 border border-aryak-border flex items-center gap-4 hover:border-white transition-all group">
                <div className="p-3 bg-black border border-aryak-border group-hover:border-white transition-all text-aryak-accent">
                  <Zap size={24} />
                </div>
                <div className="text-left">
                  <div className="text-sm font-black uppercase tracking-widest text-aryak-accent">Initialize Crypto</div>
                  <div className="font-mono text-[8px] text-aryak-muted uppercase">BTC / ETH / SOL SUPPORTED</div>
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="pt-20 text-center">
          <p className="font-mono text-[9px] uppercase tracking-[0.5em] text-aryak-muted/40">
            ENCRYPTED STRIPE INTEGRATION // SECURE DATA PORT
          </p>
        </div>
      </main>
    </div>
  );
}

