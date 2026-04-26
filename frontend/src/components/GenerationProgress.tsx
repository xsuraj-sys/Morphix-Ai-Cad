'use client';

import { useStore } from '../store/useStore';
import { useEffect, useRef } from 'react';
import { CheckCircle2, CircleDashed, Loader2, Zap, AlertTriangle, XCircle, RefreshCw } from 'lucide-react';
import axios from 'axios';

const STAGES = [
    { id: 'parsing', label: 'Prompt Analysis', icon: '🔍' },
    { id: 'generating', label: 'Shape Generation', icon: '🧱' },
    { id: 'texturing', label: 'Texture Synthesis', icon: '🎨' },
    { id: 'optimizing', label: 'Mesh Optimization', icon: '⚡' },
    { id: 'completed', label: 'Format Export', icon: '📦' }
];

export default function GenerationProgress() {
    const { currentJob, updateJobStatus, clearCurrentJob, addNotification } = useStore();
    const retryCount = useRef(0);

    // Poll backend for real progress with exponential backoff
    useEffect(() => {
        if (!currentJob) return;
        if (currentJob.status === 'completed' || currentJob.status === 'failed') return;

        retryCount.current = 0;

        const poll = async () => {
            try {
                const { data } = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/jobs/${currentJob.id}`);
                updateJobStatus(data);
                retryCount.current = 0;

                if (data.status === 'completed') {
                    addNotification('success', '3D model generated successfully!');
                    return;
                }
                if (data.status === 'failed') {
                    addNotification('error', data.error || 'Generation failed');
                    return;
                }
            } catch (error) {
                retryCount.current += 1;
                if (retryCount.current > 10) {
                    updateJobStatus({ status: 'failed', error: 'Lost connection to server' });
                    addNotification('error', 'Lost connection to the generation server');
                    return;
                }
            }
        };

        // Start with 1.5s interval, increase on errors
        const interval = setInterval(poll, 1500 + retryCount.current * 500);

        return () => clearInterval(interval);
    }, [currentJob?.id, currentJob?.status, updateJobStatus, addNotification]);

    if (!currentJob) return null;

    const isFailed = currentJob.status === 'failed';

    // Show failure state
    if (isFailed) {
        return (
            <div className="w-full max-w-3xl mx-auto mt-6 glass-card rounded-2xl overflow-hidden animate-scale-in border border-rose-500/20">
                <div className="p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-rose-500/10 flex items-center justify-center shrink-0 border border-rose-500/20">
                            <XCircle className="w-6 h-6 text-rose-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="text-white font-bold text-sm mb-1">Generation Failed</h3>
                            <p className="text-xs text-zinc-400 leading-relaxed mb-4 break-words">
                                {currentJob.error || 'An unexpected error occurred during model generation. Please try again with a different prompt.'}
                            </p>
                            <div className="flex items-center gap-3">
                                <button
                                    onClick={() => clearCurrentJob()}
                                    className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 rounded-xl text-white text-xs font-bold transition-all duration-200 shadow-lg hover:shadow-indigo-500/25 active:scale-95"
                                >
                                    <RefreshCw className="w-3.5 h-3.5" />
                                    Try Again
                                </button>
                                <button
                                    onClick={() => clearCurrentJob()}
                                    className="px-4 py-2 bg-white/5 hover:bg-white/10 rounded-xl text-zinc-400 text-xs font-semibold transition-all duration-200 active:scale-95"
                                >
                                    Dismiss
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    const getStageStatus = (stageId: string, idx: number) => {
        const currentIdx = STAGES.findIndex(s => s.id === currentJob.status);
        if (idx < currentIdx || currentJob.status === 'completed') return 'completed';
        if (idx === currentIdx) return 'active';
        return 'pending';
    };

    const currentStageIdx = STAGES.findIndex(s => s.id === currentJob.status);

    return (
        <div className="w-full max-w-3xl mx-auto mt-6 glass-card rounded-2xl overflow-hidden animate-scale-in">
            {/* Header */}
            <div className="p-5 pb-0">
                <div className="flex justify-between items-center mb-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                            <Zap className="w-4 h-4 text-indigo-400" />
                        </div>
                        <div>
                            <h3 className="text-white font-bold text-sm flex items-center gap-2">
                                Generating Model
                                <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                            </h3>
                            <p className="text-[11px] text-zinc-500 mt-0.5 font-medium">
                                {currentJob.stage || STAGES[currentStageIdx]?.label || 'Processing'}...
                            </p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2">
                        <span className="text-2xl font-black text-gradient-primary font-mono">{currentJob.progress}%</span>
                    </div>
                </div>

                {/* Progress bar */}
                <div className="relative w-full h-1.5 bg-zinc-800/80 rounded-full overflow-hidden mb-6">
                    <div
                        className="absolute top-0 left-0 h-full bg-gradient-to-r from-indigo-600 via-violet-500 to-cyan-400 transition-all duration-700 ease-out rounded-full progress-glow"
                        style={{ width: `${currentJob.progress}%` }}
                    >
                        <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 rounded-full bg-white shadow-lg shadow-indigo-500/50" />
                    </div>
                </div>
            </div>

            {/* Stages */}
            <div className="px-5 pb-5">
                <div className="flex items-start justify-between relative">
                    {/* Connector line */}
                    <div className="absolute top-4 left-0 right-0 h-px bg-zinc-800 z-0" />
                    <div
                        className="absolute top-4 left-0 h-px bg-gradient-to-r from-indigo-500 to-violet-500 z-0 transition-all duration-700"
                        style={{ width: `${Math.max(0, (currentStageIdx / (STAGES.length - 1)) * 100)}%` }}
                    />

                    {STAGES.map((stage, idx) => {
                        const status = getStageStatus(stage.id, idx);

                        return (
                            <div key={stage.id} className="flex flex-col items-center text-center gap-2 relative z-10" style={{ width: `${100 / STAGES.length}%` }}>
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 ${status === 'completed'
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 shadow-[0_0_15px_-3px_rgba(16,185,129,0.4)]'
                                        : status === 'active'
                                            ? 'bg-indigo-500/20 text-indigo-400 border border-indigo-500/40 shadow-[0_0_20px_-3px_rgba(99,102,241,0.5)] pulse-ring'
                                            : 'bg-zinc-800/80 text-zinc-600 border border-zinc-700/50'
                                        }`}
                                >
                                    {status === 'completed' ? (
                                        <CheckCircle2 className="w-4 h-4" />
                                    ) : status === 'active' ? (
                                        <Loader2 className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <CircleDashed className="w-4 h-4" />
                                    )}
                                </div>
                                <div className="flex flex-col items-center">
                                    <span className="text-sm mb-0.5">{stage.icon}</span>
                                    <span className={`text-[10px] font-semibold transition-colors duration-300 leading-tight ${status === 'completed'
                                        ? 'text-emerald-400'
                                        : status === 'active'
                                            ? 'text-indigo-400'
                                            : 'text-zinc-600'
                                        }`}>
                                        {stage.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
