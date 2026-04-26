'use client';

import { useStore } from '../store/useStore';
import { Download, FileBox, FileArchive, ArrowRight, Check, Shield, Zap, ExternalLink, Copy, CheckCheck } from 'lucide-react';
import { useState } from 'react';

export default function ExportPanel() {
    const { currentJob, addNotification } = useStore();
    const [selectedFormat, setSelectedFormat] = useState('GLB');
    const [isDownloading, setIsDownloading] = useState(false);
    const [copiedUrl, setCopiedUrl] = useState(false);

    if (currentJob?.status !== 'completed') return null;

    const formats = [
        { id: 'GLB', label: 'Web-optimized binary', icon: FileArchive, desc: 'Best for Three.js, web apps', badge: 'Recommended' },
        { id: 'OBJ', label: 'Universal 3D format', icon: FileBox, desc: 'Blender, Maya, 3ds Max', badge: 'Popular' },
        { id: 'STL', label: '3D Printing ready', icon: FileBox, desc: 'Cura, PrusaSlicer, CAD', badge: null },
    ];

    const handleDownload = () => {
        if (!currentJob) return;
        setIsDownloading(true);
        const ext = selectedFormat.toLowerCase();
        const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/models/${currentJob.id}.${ext}`;
        window.open(url, '_blank');
        addNotification('success', `Downloading .${selectedFormat} file`);
        setTimeout(() => setIsDownloading(false), 2000);
    };

    const handleCopyUrl = () => {
        if (!currentJob) return;
        const ext = selectedFormat.toLowerCase();
        const url = `${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/models/${currentJob.id}.${ext}`;
        navigator.clipboard.writeText(url).then(() => {
            setCopiedUrl(true);
            addNotification('info', 'Model URL copied to clipboard');
            setTimeout(() => setCopiedUrl(false), 2000);
        });
    };

    return (
        <div className="glass-card rounded-2xl p-5 h-full flex flex-col animate-slide-in-right">
            {/* Header */}
            <div className="flex items-center gap-3 mb-4">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 flex items-center justify-center border border-indigo-500/20">
                    <Download className="w-4 h-4 text-indigo-400" />
                </div>
                <div>
                    <h3 className="text-base font-bold text-white">Export</h3>
                    <p className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider">Choose format</p>
                </div>
            </div>

            {/* Model info */}
            <div className="mb-4 p-3 rounded-xl bg-indigo-500/5 border border-indigo-500/10">
                <p className="text-[11px] text-zinc-400 line-clamp-2 font-medium">
                    &ldquo;{currentJob.prompt}&rdquo;
                </p>
            </div>

            {/* Format list */}
            <div className="flex-1 space-y-2 overflow-y-auto pr-1 custom-scrollbar">
                {formats.map((format) => {
                    const isSelected = selectedFormat === format.id;
                    return (
                        <button
                            key={format.id}
                            onClick={() => setSelectedFormat(format.id)}
                            className={`w-full flex items-center justify-between p-3.5 rounded-xl transition-all duration-300 border outline-none group card-lift ${isSelected
                                ? 'bg-indigo-500/10 border-indigo-500/30 shadow-[0_0_20px_-5px_rgba(99,102,241,0.3)]'
                                : 'bg-white/[0.02] border-transparent hover:bg-white/[0.04] hover:border-white/[0.08]'
                                }`}
                        >
                            <div className="flex items-center gap-3">
                                <div className={`p-2 rounded-lg transition-all duration-300 ${isSelected
                                    ? 'bg-indigo-500/20 text-indigo-400 shadow-[0_0_10px_rgba(99,102,241,0.2)]'
                                    : 'bg-zinc-800/80 text-zinc-500 group-hover:text-zinc-300'
                                    }`}>
                                    {isSelected ? <Check className="w-4 h-4" /> : <format.icon className="w-4 h-4" />}
                                </div>
                                <div className="text-left">
                                    <div className="flex items-center gap-2">
                                        <span className={`font-bold text-xs ${isSelected ? 'text-white' : 'text-zinc-300'}`}>
                                            .{format.id}
                                        </span>
                                        {format.badge && (
                                            <span className={`text-[8px] px-1.5 py-0.5 rounded-full font-bold uppercase tracking-wider ${format.badge === 'Recommended'
                                                ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                                : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                                                }`}>
                                                {format.badge}
                                            </span>
                                        )}
                                    </div>
                                    <div className="text-[10px] text-zinc-600 mt-0.5">{format.label}</div>
                                    <div className="text-[9px] text-zinc-700 mt-0.5">{format.desc}</div>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Download & Copy */}
            <div className="mt-4 pt-4 border-t border-white/[0.06] space-y-3">
                <button
                    onClick={handleDownload}
                    disabled={isDownloading}
                    className="w-full bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-600 hover:from-indigo-500 hover:to-violet-500 text-white font-bold py-3.5 px-5 rounded-xl flex items-center justify-center gap-2 transition-all duration-300 shadow-lg hover:shadow-indigo-500/25 group btn-glow active:scale-[0.98] disabled:opacity-50"
                >
                    {isDownloading ? (
                        <>
                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            Preparing...
                        </>
                    ) : (
                        <>
                            <Download className="w-4 h-4 group-hover:-translate-y-0.5 transition-transform duration-200" />
                            Download .{selectedFormat}
                        </>
                    )}
                </button>

                {/* Copy URL */}
                <button
                    onClick={handleCopyUrl}
                    className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] hover:border-white/[0.1] text-zinc-400 text-xs font-semibold rounded-xl transition-all duration-200 active:scale-[0.98]"
                >
                    {copiedUrl ? (
                        <>
                            <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                            <span className="text-emerald-400">Copied!</span>
                        </>
                    ) : (
                        <>
                            <Copy className="w-3.5 h-3.5" />
                            Copy Model URL
                        </>
                    )}
                </button>

                {/* Info badges */}
                <div className="flex items-center justify-center gap-4">
                    <div className="flex items-center gap-1.5 text-[9px] text-zinc-600">
                        <Shield className="w-3 h-3" />
                        <span>Secure</span>
                    </div>
                    <div className="flex items-center gap-1.5 text-[9px] text-zinc-600">
                        <Zap className="w-3 h-3" />
                        <span>Optimized</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
