'use client';

import { useState, useEffect } from 'react';
import PromptInputBox from '@/components/PromptInputBox';
import GenerationProgress from '@/components/GenerationProgress';
import dynamic from 'next/dynamic';
const ModelViewer3D = dynamic(() => import('@/components/ModelViewer3D'), { ssr: false });
import ExportPanel from '@/components/ExportPanel';
import HistoryDrawer from '@/components/HistoryDrawer';
import NotificationToast from '@/components/NotificationToast';
import { useStore } from '@/store/useStore';
import { Menu, LogIn, LogOut, User, Github, Zap, Box, Layers, Cpu, ChevronRight, Sparkles, ArrowUpRight, Shield } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  const { setHistoryOpen, currentJob, user, logout } = useStore();
  const [mounted, setMounted] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  useEffect(() => {
    setMounted(true);
  }, []);

  // Track mouse for spotlight effect
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      setMousePos({
        x: (e.clientX / window.innerWidth) * 100,
        y: (e.clientY / window.innerHeight) * 100,
      });
    };
    window.addEventListener('mousemove', handler);
    return () => window.removeEventListener('mousemove', handler);
  }, []);

  return (
    <div className="min-h-screen bg-[#08080a] text-zinc-100 flex flex-col font-sans selection:bg-indigo-500/30">
      {/* Background effects */}
      <div className="fixed inset-0 animated-grid pointer-events-none z-0" />
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="orb orb-1" />
        <div className="orb orb-2" />
        <div className="orb orb-3" />
      </div>
      {/* Mouse-following spotlight */}
      <div
        className="fixed inset-0 pointer-events-none z-0 transition-all duration-1000"
        style={{
          background: `radial-gradient(600px circle at ${mousePos.x}% ${mousePos.y}%, rgba(99, 102, 241, 0.04), transparent 40%)`
        }}
      />

      <HistoryDrawer />
      <NotificationToast />

      {/* Header */}
      <header className="sticky top-0 z-30 glassmorphism">
        <div className="max-w-[1600px] mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setHistoryOpen(true)}
              className="p-2 -ml-2 text-zinc-400 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 active:scale-95"
              aria-label="Open history"
              id="btn-history"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="relative group">
                <div className="absolute inset-0 bg-indigo-500 rounded-xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
                <div className="relative w-9 h-9 bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 rounded-xl flex items-center justify-center shadow-lg">
                  <span className="font-black text-white text-lg">M</span>
                </div>
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold text-xl tracking-wider text-gradient-primary leading-none">
                  MORPHIX
                </span>
                <span className="text-[9px] uppercase tracking-[0.3em] text-zinc-500 font-medium">
                  AI · CAD · Engine
                </span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Status indicator */}
            <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 mr-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 status-pulse" />
              <span className="text-[11px] font-medium text-emerald-400 uppercase tracking-wider">Engine Online</span>
            </div>

            <a
              href="https://github.com"
              target="_blank"
              rel="noreferrer"
              className="p-2 text-zinc-500 hover:text-white hover:bg-white/5 rounded-xl transition-all duration-200"
              aria-label="GitHub"
            >
              <Github className="w-5 h-5" />
            </a>
            <div className="w-px h-5 bg-white/10 mx-1" />
            {user ? (
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10">
                  <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 flex items-center justify-center">
                    <User className="w-3.5 h-3.5 text-white" />
                  </div>
                  <span className="text-xs font-semibold text-zinc-300 hidden sm:block truncate max-w-[120px]">
                    {user.name || user.email.split('@')[0]}
                  </span>
                </div>
                <button
                  onClick={logout}
                  className="p-2 text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 rounded-xl transition-all duration-200"
                  aria-label="Sign Out"
                  id="btn-logout"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-sm font-semibold text-zinc-300 hover:text-white flex items-center gap-2 transition-all duration-200 px-4 py-2 hover:bg-white/5 rounded-xl group"
                id="btn-signin"
              >
                <LogIn className="w-4 h-4 group-hover:text-indigo-400 transition-colors" />
                Sign In
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative flex-1 max-w-[1600px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 flex flex-col z-10">
        {!currentJob ? (
          /* ===== LANDING STATE ===== */
          <div className={`flex-1 flex flex-col items-center justify-center max-w-5xl mx-auto w-full ${mounted ? '' : 'opacity-0'}`}>
            {/* Badge */}
            <div
              className="animate-fade-in-up mb-8"
              style={{ animationDelay: '0ms' }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full gradient-border gradient-border-animated bg-[#08080a]/80 text-xs font-semibold text-zinc-300">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>AI-Powered CAD Engine v2.0</span>
                <ChevronRight className="w-3 h-3 text-zinc-500" />
              </div>
            </div>

            {/* Hero Title */}
            <div
              className="text-center mb-6 relative animate-fade-in-up"
              style={{ animationDelay: '150ms' }}
            >
              <h1 className="text-5xl sm:text-6xl md:text-8xl font-black mb-6 tracking-tight leading-[0.9]">
                <span className="text-gradient-subtle">Text to </span>
                <span className="text-gradient-hero">3D Models</span>
                <br />
                <span className="text-gradient-subtle">in Seconds.</span>
              </h1>
            </div>

            <p
              className="text-base sm:text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto text-center mb-12 leading-relaxed animate-fade-in-up"
              style={{ animationDelay: '300ms' }}
            >
              Production-ready meshes, textures, and optimizations.
              <br className="hidden sm:block" />
              <span className="text-zinc-300">Just describe what you imagine</span> — our AI handles the geometry.
            </p>

            {/* Prompt Input */}
            <div
              className="w-full relative z-10 animate-fade-in-up mb-16"
              style={{ animationDelay: '450ms' }}
            >
              <PromptInputBox />
            </div>

            {/* Feature Cards */}
            <div
              className="w-full grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-3xl mx-auto animate-fade-in-up"
              style={{ animationDelay: '600ms' }}
            >
              {[
                {
                  icon: Cpu,
                  title: 'AI-Powered',
                  desc: 'Llama 3.3 70B understands complex 3D geometry from natural language & images',
                  color: 'text-indigo-400',
                  bg: 'bg-indigo-500/10',
                  borderColor: 'hover:border-indigo-500/20',
                },
                {
                  icon: Box,
                  title: 'Multi-Format',
                  desc: 'Export to OBJ, GLB, and STL formats — ready for web, print, or CAD',
                  color: 'text-violet-400',
                  bg: 'bg-violet-500/10',
                  borderColor: 'hover:border-violet-500/20',
                },
                {
                  icon: Layers,
                  title: 'CAD-Ready',
                  desc: 'Production-quality meshes optimized for manufacturing & 3D printing',
                  color: 'text-cyan-400',
                  bg: 'bg-cyan-500/10',
                  borderColor: 'hover:border-cyan-500/20',
                },
              ].map((feature, idx) => (
                <div
                  key={idx}
                  className={`glass-card rounded-2xl p-5 card-lift cursor-default group ${feature.borderColor}`}
                >
                  <div className={`${feature.bg} w-10 h-10 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`w-5 h-5 ${feature.color}`} />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1">{feature.title}</h3>
                  <p className="text-xs text-zinc-500 leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>

            {/* Trust & Stats Row */}
            <div
              className="flex flex-col items-center gap-6 mt-14 animate-fade-in-up"
              style={{ animationDelay: '750ms' }}
            >
              <div className="flex items-center justify-center gap-8 sm:gap-12">
                {[
                  { value: '50K+', label: 'Models Generated' },
                  { value: '<30s', label: 'Avg. Generation' },
                  { value: '3', label: 'Export Formats' },
                ].map((stat, idx) => (
                  <div key={idx} className="text-center">
                    <div className="text-lg sm:text-xl font-black text-gradient-primary">{stat.value}</div>
                    <div className="text-[10px] sm:text-xs text-zinc-500 uppercase tracking-wider font-medium mt-0.5">{stat.label}</div>
                  </div>
                ))}
              </div>
              <div className="flex items-center gap-3 text-[10px] text-zinc-600">
                <div className="flex items-center gap-1.5">
                  <Shield className="w-3 h-3" />
                  <span>End-to-end encrypted</span>
                </div>
                <span className="text-zinc-800">•</span>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3 h-3" />
                  <span>Powered by Llama 3.3 · Groq</span>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* ===== WORKSPACE STATE ===== */
          <div className="flex-1 flex flex-col h-full gap-6 animate-fade-in">
            <div className="w-full relative z-10">
              <PromptInputBox />
            </div>

            {currentJob.status !== 'completed' && (
              <GenerationProgress />
            )}

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-4 gap-6 min-h-[500px]">
              <div className="lg:col-span-3">
                <ModelViewer3D />
              </div>
              <div className="lg:col-span-1">
                <ExportPanel />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      {!currentJob && (
        <footer
          className="relative z-10 text-center py-6 animate-fade-in-up"
          style={{ animationDelay: '900ms' }}
        >
          <p className="text-xs text-zinc-600">
            Built with ♥ using AI · Trimesh · Three.js
          </p>
        </footer>
      )}
    </div>
  );
}
