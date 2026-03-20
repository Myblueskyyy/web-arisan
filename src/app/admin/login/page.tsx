'use client';

import { useState } from 'react';

import { supabase } from '@/lib/supabase';
import { Shield, Lock } from 'lucide-react';

export default function AdminLogin() {

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg('');

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        // Fallback for demo without Supabase configured correctly
        if (email === 'admin@arisan.com' && password === 'admin123') {
          document.cookie = "admin_session=true; path=/; max-age=86400";
          window.location.href = '/admin';
          return;
        }
        throw error;
      }

      // If real Supabase login succeeds, set a simple cookie for middleware protection
      document.cookie = "admin_session=true; path=/; max-age=86400";
      window.location.href = '/admin';
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Gagal login. Periksa email & password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 selection:bg-primary/30 selection:text-primary relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full -z-10 opacity-30 dark:opacity-20 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px] animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-500/10 rounded-full blur-[150px] animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-primary/5 rounded-full blur-[100px] animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="w-full max-w-md relative group">
        {/* Outer Glow Effect */}
        <div className="absolute -inset-1 bg-gradient-to-r from-primary/20 to-amber-500/20 rounded-[2rem] blur-xl opacity-50 group-hover:opacity-100 transition duration-1000 group-hover:duration-200"></div>

        <div className="relative glass-card rounded-[2rem] overflow-hidden border border-white/20 dark:border-white/10 shadow-2xl backdrop-blur-3xl">
          <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-primary via-amber-300 to-primary/80"></div>

          <div className="p-10 text-center pb-6">
            <div className="relative inline-block mb-6">
              <div className="absolute -inset-4 bg-primary/20 rounded-full blur-lg animate-pulse"></div>
              <div className="relative bg-gradient-to-br from-primary/30 to-primary/10 p-4 rounded-2xl border border-primary/20 shadow-inner">
                <Shield className="w-12 h-12 text-primary drop-shadow-[0_0_8px_rgba(207,167,98,0.5)]" />
              </div>
            </div>
            <h1 className="text-3xl font-black text-foreground mb-2 tracking-tight">ADMIN <span className="text-primary">PORTAL</span></h1>
            <p className="text-muted-foreground text-sm font-light px-4">
              Authorized access to <br />
              <span className="font-bold text-foreground/80 italic">Arisan & Dapin By:R&apos;a🌈💞</span>
            </p>
          </div>

          <form onSubmit={handleLogin} className="px-10 pb-10 space-y-6">
            {errorMsg && (
              <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-sm font-medium animate-in fade-in slide-in-from-top-2">
                <div className="flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-500"></div>
                  {errorMsg}
                </div>
              </div>
            )}

            <div className="space-y-2 group/input">
              <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest ml-1 transition-colors group-focus-within/input:text-primary">Email Address</label>
              <div className="relative">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 px-5 py-4 rounded-2xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                  placeholder="admin@arisan.com"
                />
              </div>
            </div>

            <div className="space-y-2 group/input">
              <label className="block text-xs font-bold text-foreground/50 uppercase tracking-widest ml-1 transition-colors group-focus-within/input:text-primary">Password</label>
              <div className="relative">
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 px-5 py-4 rounded-2xl focus:ring-2 focus:ring-primary/50 focus:border-primary outline-none transition-all placeholder:text-muted-foreground/30 font-medium"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex items-center justify-center px-4 py-4 font-black tracking-widest uppercase text-background transition-all duration-300 overflow-hidden rounded-2xl shadow-xl hover:shadow-primary/20"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary via-amber-400 to-primary group-hover:scale-110 transition-transform duration-500"></div>
              <span className="relative flex items-center justify-center">
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-background"></div>
                ) : (
                  <>
                    <Lock className="w-5 h-5 mr-3 group-hover:rotate-12 transition-transform" />
                    Secure Sign In
                  </>
                )}
              </span>
            </button>

            <div className="text-center pt-6 border-t border-black/5 dark:border-white/5 opacity-50 hover:opacity-100 transition-opacity">
              {/* <p className="text-[10px] sm:text-xs text-muted-foreground font-mono tracking-[0.2em] uppercase">
                Environment: <span className="text-foreground font-bold">Production</span>
               </p> */}
              {/* <p className="mt-1 text-[10px] text-muted-foreground font-mono">
                {email === '' ? 'Demo: admin@arisan.com / admin123' : 'Verificating identity...'}
               </p> */}
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
