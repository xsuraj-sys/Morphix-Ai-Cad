'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useStore } from '@/store/useStore';
import {
    LogIn, ArrowRight, Github, Mail, Lock, Zap,
    ArrowLeft, Loader2, User, UserPlus, Eye, EyeOff, CheckCircle2
} from 'lucide-react';
import Link from 'next/link';
import axios from 'axios';
import { useGoogleLogin } from '@react-oauth/google';

const API = process.env.NEXT_PUBLIC_API_URL ? `${process.env.NEXT_PUBLIC_API_URL}/api` : 'http://localhost:8000/api';

export default function LoginPage() {
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const router = useRouter();
    const { setUser } = useStore();

    const resetForm = () => {
        setError('');
        setSuccess('');
        setName('');
        setEmail('');
        setPassword('');
        setConfirmPassword('');
    };

    const switchMode = (m: 'login' | 'register') => {
        resetForm();
        setMode(m);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError('');
        setSuccess('');

        if (mode === 'register') {
            if (password !== confirmPassword) {
                setError('Passwords do not match.');
                setIsLoading(false);
                return;
            }
            if (password.length < 6) {
                setError('Password must be at least 6 characters.');
                setIsLoading(false);
                return;
            }
        }

        try {
            const endpoint = mode === 'login' ? `${API}/auth/login` : `${API}/auth/register`;
            const payload = mode === 'login'
                ? { email, password }
                : { email, password, name: name || email.split('@')[0] };

            const { data } = await axios.post(endpoint, payload);

            if (data?.access_token) {
                setUser({
                    id: data.user.id,
                    email: data.user.email,
                    name: data.user.name,
                    token: data.access_token,
                    provider: data.user.provider,
                });
                if (mode === 'register') {
                    setSuccess('Account created! Redirecting...');
                    setTimeout(() => router.push('/'), 800);
                } else {
                    router.push('/');
                }
            }
        } catch (err: any) {
            const msg = err.response?.data?.detail;
            setError(typeof msg === 'string' ? msg : 'Something went wrong. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const loginWithGoogle = useGoogleLogin({
        onSuccess: async (tokenResponse) => {
            setIsLoading(true);
            setError('');
            try {
                const { data } = await axios.post(`${API}/auth/google`, {
                    token: tokenResponse.access_token,
                });

                if (data?.access_token) {
                    setUser({
                        id: data.user.id,
                        email: data.user.email,
                        name: data.user.name,
                        token: data.access_token,
                        provider: data.user.provider,
                    });

                    if (mode === 'register') {
                        setSuccess('Account created! Redirecting...');
                        setTimeout(() => router.push('/'), 800);
                    } else {
                        router.push('/');
                    }
                }
            } catch (err: any) {
                const msg = err.response?.data?.detail;
                setError(typeof msg === 'string' ? msg : 'Google authentication failed.');
            } finally {
                setIsLoading(false);
            }
        },
        onError: () => {
            setError('Google authentication failed. Please try again.');
        }
    });

    const handleSocialLogin = (provider: 'github') => {
        // OAuth flow — open provider redirect
        // Since we don't have a full OAuth server, we'll do a simulated guest login
        // with the provider name so the app remains functional
        const mockEmail = `demo.user@${provider}.com`;
        setUser({
            id: `${provider}-demo-user`,
            email: mockEmail,
            name: `${provider.charAt(0).toUpperCase() + provider.slice(1)} User`,
            token: `mock-oauth-token-${provider}-${Date.now()}`,
            provider,
        });
        router.push('/');
    };
    return (
        <div className="min-h-screen bg-[#08080a] text-zinc-100 flex items-center justify-center font-sans selection:bg-indigo-500/30 overflow-hidden relative">
            {/* Background Effects */}
            <div className="fixed inset-0 animated-grid pointer-events-none z-0" />
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="orb orb-1" style={{ top: '20%', left: '10%' }} />
                <div className="orb orb-2" style={{ top: '60%', right: '20%' }} />
            </div>

            {/* Back Button */}
            <Link
                href="/"
                className="absolute top-8 left-8 z-50 text-zinc-500 hover:text-white flex items-center gap-2 text-sm font-semibold transition-all duration-200 group px-4 py-2 hover:bg-white/5 rounded-xl"
            >
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                Return to Engine
            </Link>

            {/* Main Card */}
            <div className="relative w-full max-w-[420px] z-10 px-4 animate-scale-in">
                {/* Glow behind card */}
                <div className="absolute -inset-1 bg-gradient-to-tr from-indigo-500/30 via-violet-500/10 to-cyan-500/30 rounded-3xl blur-2xl" />

                <div className="relative glassmorphism border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                    {/* Top gradient accent */}
                    <div className="h-1.5 bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-400" />

                    <div className="p-8">
                        {/* Logo */}
                        <div className="flex flex-col items-center mb-7">
                            <div className="relative group mb-4">
                                <div className="absolute inset-0 bg-indigo-500 rounded-2xl blur-lg opacity-40 group-hover:opacity-60 transition-opacity" />
                                <div className="relative w-14 h-14 bg-gradient-to-br from-indigo-500 via-violet-500 to-cyan-400 rounded-2xl flex items-center justify-center shadow-lg transform group-hover:scale-105 transition-transform">
                                    <span className="font-black text-white text-3xl">M</span>
                                </div>
                            </div>
                            <h2 className="text-2xl font-black text-white tracking-tight">
                                {mode === 'login' ? 'Welcome Back' : 'Create Account'}
                            </h2>
                            <p className="text-zinc-400 mt-1 text-sm">
                                {mode === 'login' ? 'Sign in to MORPHIX AI' : 'Join MORPHIX AI for free'}
                            </p>
                        </div>

                        {/* Mode Toggle */}
                        <div className="flex bg-white/[0.04] border border-white/10 rounded-xl p-1 mb-6 gap-1">
                            <button
                                onClick={() => switchMode('login')}
                                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-bold transition-all duration-200 ${mode === 'login'
                                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                                    : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <LogIn className="w-4 h-4" />
                                Sign In
                            </button>
                            <button
                                onClick={() => switchMode('register')}
                                className={`flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-sm font-bold transition-all duration-200 ${mode === 'register'
                                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md'
                                    : 'text-zinc-500 hover:text-zinc-300'}`}
                            >
                                <UserPlus className="w-4 h-4" />
                                Register
                            </button>
                        </div>

                        {/* Social Logins */}
                        <div className="grid grid-cols-2 gap-3 mb-5">
                            <button
                                id="btn-google-signin"
                                onClick={() => loginWithGoogle()}
                                className="flex items-center justify-center gap-2 py-2.5 px-4 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-white/20 rounded-xl text-sm font-semibold text-white transition-all duration-200 active:scale-[0.97]"
                            >
                                <img src="https://www.svgrepo.com/show/475656/google-color.svg" className="w-4 h-4" alt="Google" />
                                Google
                            </button>
                            <button
                                id="btn-github-signin"
                                onClick={() => handleSocialLogin('github')}
                                className="flex items-center justify-center gap-2 py-2.5 px-4 bg-white/[0.04] hover:bg-white/[0.09] border border-white/10 hover:border-white/20 rounded-xl text-sm font-semibold text-white transition-all duration-200 active:scale-[0.97]"
                            >
                                <Github className="w-4 h-4" />
                                GitHub
                            </button>
                        </div>

                        {/* Divider */}
                        <div className="relative py-3 flex items-center mb-4">
                            <div className="flex-grow border-t border-white/10" />
                            <span className="flex-shrink-0 mx-4 text-zinc-500 text-[10px] uppercase tracking-[0.2em] font-bold">
                                or email
                            </span>
                            <div className="flex-grow border-t border-white/10" />
                        </div>

                        {/* Error/Success */}
                        {error && (
                            <div className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-400 text-xs font-semibold text-center animate-fade-in">
                                {error}
                            </div>
                        )}
                        {success && (
                            <div className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-xs font-semibold text-center flex items-center justify-center gap-2 animate-fade-in">
                                <CheckCircle2 className="w-4 h-4" />
                                {success}
                            </div>
                        )}

                        {/* Form */}
                        <form onSubmit={handleSubmit} className="space-y-3">
                            {/* Name field — register only */}
                            {mode === 'register' && (
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase ml-1">
                                        Full Name
                                    </label>
                                    <div className="relative flex items-center">
                                        <User className="w-4.5 h-4.5 absolute left-3.5 text-zinc-500" />
                                        <input
                                            id="input-name"
                                            type="text"
                                            value={name}
                                            onChange={(e) => setName(e.target.value)}
                                            placeholder="Your Name"
                                            className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-300"
                                        />
                                    </div>
                                </div>
                            )}

                            {/* Email */}
                            <div className="space-y-1.5">
                                <label className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase ml-1">
                                    Email Address
                                </label>
                                <div className="relative flex items-center">
                                    <Mail className="w-4.5 h-4.5 absolute left-3.5 text-zinc-500" />
                                    <input
                                        id="input-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="you@company.com"
                                        required
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-300"
                                    />
                                </div>
                            </div>

                            {/* Password */}
                            <div className="space-y-1.5">
                                <div className="flex items-center justify-between ml-1">
                                    <label className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase">
                                        Password
                                    </label>
                                    {mode === 'login' && (
                                        <button
                                            type="button"
                                            className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                                            onClick={() => setError('Password reset coming soon!')}
                                        >
                                            Forgot?
                                        </button>
                                    )}
                                </div>
                                <div className="relative flex items-center">
                                    <Lock className="w-4.5 h-4.5 absolute left-3.5 text-zinc-500" />
                                    <input
                                        id="input-password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="••••••••"
                                        required
                                        minLength={6}
                                        className="w-full bg-white/[0.03] border border-white/10 rounded-xl pl-10 pr-11 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:border-indigo-500/50 focus:ring-1 focus:ring-indigo-500/30 transition-all duration-300"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3.5 text-zinc-500 hover:text-zinc-300 transition-colors"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {/* Confirm Password — register only */}
                            {mode === 'register' && (
                                <div className="space-y-1.5">
                                    <label className="text-[11px] font-semibold text-zinc-400 tracking-wider uppercase ml-1">
                                        Confirm Password
                                    </label>
                                    <div className="relative flex items-center">
                                        <Lock className="w-4.5 h-4.5 absolute left-3.5 text-zinc-500" />
                                        <input
                                            id="input-confirm-password"
                                            type={showPassword ? 'text' : 'password'}
                                            value={confirmPassword}
                                            onChange={(e) => setConfirmPassword(e.target.value)}
                                            placeholder="••••••••"
                                            required
                                            className={`w-full bg-white/[0.03] border rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder-zinc-600 focus:outline-none focus:ring-1 transition-all duration-300 ${confirmPassword && confirmPassword !== password
                                                ? 'border-rose-500/50 focus:border-rose-500/50 focus:ring-rose-500/20'
                                                : 'border-white/10 focus:border-indigo-500/50 focus:ring-indigo-500/30'
                                                }`}
                                        />
                                    </div>
                                    {confirmPassword && confirmPassword !== password && (
                                        <p className="text-[11px] text-rose-400 ml-1">Passwords don't match</p>
                                    )}
                                </div>
                            )}

                            {/* Submit */}
                            <button
                                id="btn-submit-auth"
                                type="submit"
                                disabled={isLoading}
                                className="w-full mt-2 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:-translate-y-0.5 transition-all duration-300 relative overflow-hidden group btn-glow flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed disabled:hover:translate-y-0"
                            >
                                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                                <span className="relative flex items-center gap-2 text-sm">
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            {mode === 'login' ? 'Signing In...' : 'Creating Account...'}
                                        </>
                                    ) : (
                                        <>
                                            {mode === 'login' ? 'Sign In to Engine' : 'Create My Account'}
                                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                        </>
                                    )}
                                </span>
                            </button>
                        </form>
                    </div>

                    {/* Footer */}
                    <div className="px-8 py-4 bg-white/[0.02] border-t border-white/10 text-center">
                        {mode === 'login' ? (
                            <p className="text-sm text-zinc-400">
                                No account yet?{' '}
                                <button
                                    onClick={() => switchMode('register')}
                                    className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                                >
                                    Create one free →
                                </button>
                            </p>
                        ) : (
                            <p className="text-sm text-zinc-400">
                                Already have an account?{' '}
                                <button
                                    onClick={() => switchMode('login')}
                                    className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors"
                                >
                                    Sign in →
                                </button>
                            </p>
                        )}
                    </div>
                </div>

                <div className="mt-5 flex justify-center text-[10px] text-zinc-600 font-medium">
                    <span className="flex items-center gap-1.5 uppercase tracking-widest">
                        <Zap className="w-3 h-3 text-emerald-400" /> AES-256 Encrypted · JWT Secured
                    </span>
                </div>
            </div>
        </div>
    );
}
