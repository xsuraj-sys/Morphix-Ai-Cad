'use client';

import { useRef, useState, useEffect } from 'react';
import { Send, Wand2, Image as ImageIcon, X, Command, Sparkles, RefreshCw } from 'lucide-react';
import { useStore } from '../store/useStore';
import axios from 'axios';

export default function PromptInputBox() {
    const { currentPrompt, setCurrentPrompt, currentJob, setCurrentJob, clearCurrentJob, addNotification } = useStore();
    const [isFocused, setIsFocused] = useState(false);
    const [imageStr, setImageStr] = useState<string | null>(null);
    const [activeSuggestion, setActiveSuggestion] = useState(-1);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            if (file.size > 5 * 1024 * 1024) {
                addNotification('error', 'Image must be under 5MB');
                return;
            }
            const reader = new FileReader();
            reader.onloadend = () => {
                setImageStr(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const isGenerating = currentJob && !['completed', 'failed'].includes(currentJob.status);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if ((!currentPrompt.trim() && !imageStr) || isGenerating) return;

        setIsSubmitting(true);
        try {
            const API_URL = process.env.NEXT_PUBLIC_API_URL || '';
            const { data } = await axios.post(`${API_URL}/api/generate`, {
                prompt: currentPrompt || "Generate a 3D model based on the provided image.",
                image_base64: imageStr
            });

            setCurrentJob({
                id: data.job_id,
                prompt: currentPrompt,
                status: data.status,
                progress: 5,
            });
            setImageStr(null);
        } catch (error: any) {
            const msg = error.response?.data?.detail || 'Failed to start generation. Is the backend running?';
            addNotification('error', msg);
            console.error('Failed to submit job:', error);
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleNewGeneration = () => {
        clearCurrentJob();
    };

    const suggestions = [
        { text: "A modern office chair with metal legs", icon: "🪑" },
        { text: "A custom mechanical gear set", icon: "⚙️" },
        { text: "A futuristic coffee table", icon: "☕" },
        { text: "A minimalist plant stand", icon: "🌿" },
        { text: "A circuit board model", icon: "🔌" },
        { text: "A detailed chess knight piece", icon: "♞" },
    ];

    // Keyboard shortcut
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                inputRef.current?.focus();
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    return (
        <div className="w-full max-w-3xl mx-auto space-y-4">
            {/* New Generation Button — shown when a job exists */}
            {currentJob && (
                <div className="flex justify-center mb-2">
                    <button
                        onClick={handleNewGeneration}
                        className="flex items-center gap-2 px-5 py-2 text-xs font-bold text-zinc-300 hover:text-white bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] hover:border-indigo-500/30 rounded-full transition-all duration-300 group"
                    >
                        <RefreshCw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                        New Generation
                    </button>
                </div>
            )}

            <form
                onSubmit={handleSubmit}
                className={`relative transition-all duration-500 rounded-2xl gradient-border ${isFocused ? 'gradient-border-animated' : ''
                    }`}
            >
                <div
                    className={`relative flex items-center rounded-2xl p-2 transition-all duration-300 ${isFocused
                        ? 'bg-[#0d0d14]/90 shadow-[0_0_50px_-10px_rgba(99,102,241,0.3)]'
                        : 'bg-[#0d0d14]/70 hover:bg-[#0d0d14]/80'
                        } backdrop-blur-2xl flex-wrap`}
                >
                    <div className="flex items-center w-full">
                        <div className={`ml-3 transition-all duration-300 ${isFocused ? 'text-indigo-400' : 'text-zinc-600'}`}>
                            <Wand2 className="w-5 h-5" />
                        </div>

                        <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            ref={fileInputRef}
                            onChange={handleImageUpload}
                        />

                        <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="p-2 ml-1 text-zinc-500 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-xl transition-all duration-200 cursor-pointer active:scale-90"
                            title="Upload reference image"
                        >
                            <ImageIcon className="w-5 h-5" />
                        </button>

                        <input
                            ref={inputRef}
                            type="text"
                            value={currentPrompt}
                            onChange={(e) => setCurrentPrompt(e.target.value)}
                            onFocus={() => setIsFocused(true)}
                            onBlur={() => setIsFocused(false)}
                            placeholder="Describe your 3D model..."
                            className="flex-1 bg-transparent px-3 py-3 text-white placeholder-zinc-500 focus:outline-none text-base min-w-0 font-medium"
                            maxLength={250}
                            disabled={!!isGenerating}
                        />

                        {/* Keyboard shortcut hint */}
                        {!isFocused && !currentPrompt && (
                            <div className="hidden sm:flex items-center gap-1 mr-2 px-2 py-1 rounded-lg bg-white/5 border border-white/10">
                                <Command className="w-3 h-3 text-zinc-500" />
                                <span className="text-[10px] text-zinc-500 font-medium">K</span>
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={(!currentPrompt.trim() && !imageStr) || !!isGenerating || isSubmitting}
                            className="p-3 mr-1 bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all duration-300 shadow-lg hover:shadow-indigo-500/30 active:scale-90 flex items-center justify-center group shrink-0 btn-glow"
                        >
                            {isSubmitting ? (
                                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            ) : (
                                <Send className="w-5 h-5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200" />
                            )}
                        </button>
                    </div>

                    {/* Attached image preview */}
                    {imageStr && (
                        <div className="w-full flex items-center pl-4 pb-2 pt-2 gap-4 animate-fade-in">
                            <div className="relative group">
                                <img
                                    src={imageStr}
                                    alt="Reference"
                                    className="h-16 w-16 object-cover rounded-xl border border-white/10 shadow-lg group-hover:border-indigo-500/50 transition-all duration-300"
                                />
                                <button
                                    type="button"
                                    onClick={() => setImageStr(null)}
                                    className="absolute -top-2 -right-2 bg-red-500/90 backdrop-blur-md text-white rounded-full p-1 shadow-lg hover:scale-110 active:scale-90 transition-transform"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs text-indigo-400 font-semibold">Reference image attached</span>
                                <span className="text-[10px] text-zinc-600">Will be used to guide 3D generation</span>
                            </div>
                        </div>
                    )}
                </div>
            </form>

            {/* Suggestion pills — only show when no active job */}
            {!currentJob && (
                <div className="flex flex-wrap gap-2 justify-center">
                    {suggestions.map((suggestion, idx) => (
                        <button
                            key={idx}
                            onClick={() => setCurrentPrompt(suggestion.text)}
                            onMouseEnter={() => setActiveSuggestion(idx)}
                            onMouseLeave={() => setActiveSuggestion(-1)}
                            className={`px-4 py-2 text-xs font-medium rounded-full transition-all duration-300 border flex items-center gap-2 group ${activeSuggestion === idx
                                ? 'bg-indigo-500/10 text-indigo-300 border-indigo-500/30 shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]'
                                : 'text-zinc-500 bg-white/[0.02] border-white/[0.06] hover:bg-white/[0.05] hover:text-zinc-300 hover:border-white/10'
                                }`}
                        >
                            <span className="text-sm group-hover:scale-110 transition-transform duration-200">{suggestion.icon}</span>
                            {suggestion.text}
                        </button>
                    ))}
                </div>
            )}

            {/* Character count */}
            {!currentJob && (
                <div className="flex items-center justify-end gap-3">
                    <div className="h-1 flex-1 max-w-[100px] bg-zinc-800 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-300"
                            style={{ width: `${(currentPrompt.length / 250) * 100}%` }}
                        />
                    </div>
                    <span className={`text-[10px] font-mono font-medium transition-colors ${currentPrompt.length > 200 ? 'text-amber-400' : 'text-zinc-600'
                        }`}>
                        {currentPrompt.length}/250
                    </span>
                </div>
            )}
        </div>
    );
}
