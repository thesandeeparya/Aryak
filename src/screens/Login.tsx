import React from 'react';
import { motion } from 'motion/react';
import { LogIn } from 'lucide-react';
import { signInWithGoogle } from '../lib/firebase';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
      navigate('/');
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="h-screen flex flex-col items-center justify-center p-6 bg-aryak-bg border-[12px] border-aryak-line">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-lg text-center space-y-16"
      >
        <div className="space-y-4">
          <h1 className="system-label !text-center">Authentication Protocol Required</h1>
          <div className="text-7xl font-black tracking-tighter text-white leading-none">
            ARYAK <br /> SYSTEM
          </div>
          <p className="font-mono text-[10px] uppercase tracking-[0.4em] text-aryak-muted pt-4">
            Behavior Correction Engine // Build v2.4
          </p>
        </div>

        <div className="space-y-10">
          <div className="border border-aryak-border p-8 bg-aryak-subtle space-y-6">
            <p className="text-sm font-light leading-relaxed text-aryak-muted italic uppercase tracking-tight">
              "This is not a habit tracker. It is a structure you cannot escape. A tool that exposes your excuses."
            </p>
            
            <button 
              onClick={handleLogin}
              className="btn-primary w-full flex items-center justify-center gap-3 py-6 group"
            >
              <LogIn size={20} />
              <span className="text-base">Initialize Primary Protocol</span>
            </button>
          </div>

          <div className="flex justify-center gap-12 font-mono text-[9px] uppercase tracking-widest text-aryak-muted/40">
            <span>Region: AS-S1</span>
            <span>Auth: OAUTH_SECURE</span>
            <span>Status: READY</span>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

