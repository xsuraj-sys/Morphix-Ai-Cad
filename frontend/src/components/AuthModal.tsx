'use client';

import { useState } from 'react';
import { X, Github, LogIn, ArrowRight, Zap } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    const [email, setEmail] = useState('');

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-xl z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="relative w-full max-w-sm animate-scale-in">
                {/* Glow effect behind modal */}
                <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500/20 via-violet-500/10 to-cyan-500/20 rounded-3xl blur-xl" />

                <div className="relative glass-card rounded-2xl overflow-hidden">
                    {/* Top gradient accent */}
                    <div className="h-1 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400" />

                    <div className="p-6">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-6">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center border border-indigo-500/20">
                                    <LogIn className="w-5 h-5 text-indigo-400" />
                                </div>
                                <div>
                                    <h2 className="text-lg font-bold text-white">Welcome back</h2>
                                    <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Sign in to continue</p>
                                </div>
                            </div>
                            <button
                                onClick={onClose}
                                className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 active:scale-90"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Benefits */}
                        <div className="glass-card rounded-xl p-3 mb-6">
                            <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                                <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                                <span>Unlimited models, priority queue & cloud storage</span>
                            </div>
                        </div>

                        {/* Social buttons */}
                        <div className="space-y-2.5">
                            <button className="w-full bg-white hover:bg-zinc-100 text-zinc-900 font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 active:scale-[0.98] group text-sm">
                                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-5 h-5" alt="Google" />
                                Continue with Google
                                <ArrowRight className="w-4 h-4 text-zinc-400 opacity-0 group-hover:opacity-100 -ml-2 group-hover:ml-0 transition-all duration-200" />
                            </button>
                            <button className="w-full bg-[#1a1a2e] hover:bg-[#1a1a2e]/80 text-white font-semibold py-3 px-4 rounded-xl flex items-center justify-center gap-3 transition-all duration-200 border border-white/[0.06] hover:border-white/10 active:scale-[0.98] group text-sm">
                                <Github className="w-5 h-5" />
                                Continue with GitHub
                                <ArrowRight className="w-4 h-4 text-zinc-500 opacity-0 group-hover:opacity-100 -ml-2 group-hover:ml-0 transition-all duration-200" />
                            </button>

                            {/* Divider */}
                            <div className="relative py-4 flex items-center">
                                <div className="flex-grow border-t border-white/[0.06]" />
                                <span className="flex-shrink-0 mx-4 text-zinc-600 text-[10px] uppercase tracking-[0.15em] font-semibold">
                                    or continue with email
                                </span>
                                <div className="flex-grow border-t border-white/[0.06]" />
                            </div>

                            {/* Email form */}
                            <form className="space-y-3" onSubmit={(e) => e.preventDefault()}>
                                <div className="relative">
                                    <input
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@example.com"
                                        className="w-full bg-white/[0.03] border border-white/[0.08] rounded-xl px-4 py-3 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-indigo-500/40 focus:bg-white/[0.05] focus:shadow-[0_0_20px_-5px_rgba(99,102,241,0.2)] transition-all duration-300"
                                    />
                                </div>
                                <button className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3 px-4 rounded-xl transition-all duration-300 btn-glow active:scale-[0.98] text-sm">
                                    Continue with Email
                                </button>
                            </form>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="px-6 py-4 bg-white/[0.02] border-t border-white/[0.06] text-center text-[10px] text-zinc-600">
                        By signing in, you agree to our{' '}
                        <a href="#" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors">Terms</a>
                        {' '}and{' '}
                        <a href="#" className="text-indigo-400 hover:text-indigo-300 underline underline-offset-2 transition-colors">Privacy Policy</a>.
                    </div>
                </div>
            </div>
        </div>
    );
}
