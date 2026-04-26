'use client';

import { useStore } from '../store/useStore';
import { PanelLeftClose, Package, Clock, Trash2, Search, Box, AlertTriangle, X, ExternalLink } from 'lucide-react';
import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';

interface HistoryItem {
    id: string;
    prompt: string;
    created_at: string;
    status: string;
    modelUrl: string | null;
}

export default function HistoryDrawer() {
    const { isHistoryOpen, setHistoryOpen, setCurrentJob, setCurrentPrompt, addNotification } = useStore();
    const [historyList, setHistoryList] = useState<HistoryItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [deletingId, setDeletingId] = useState<string | null>(null);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [isClearing, setIsClearing] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const fetchHistory = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await axios.get(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/history`);
            setHistoryList(res.data.history);
        } catch (err) {
            console.error("Could not fetch history", err);
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (!isHistoryOpen) return;
        fetchHistory();
    }, [isHistoryOpen, fetchHistory]);

    const handleLoadModel = (item: HistoryItem) => {
        if (item.status !== 'completed' || !item.modelUrl) {
            addNotification('info', 'This model is not available for preview');
            return;
        }
        setCurrentJob({
            id: item.id,
            prompt: item.prompt,
            status: 'completed',
            progress: 100,
            modelUrl: item.modelUrl,
        });
        setCurrentPrompt(item.prompt);
        setHistoryOpen(false);
    };

    const handleDeleteItem = async (itemId: string) => {
        setDeletingId(itemId);
        try {
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/history/${itemId}`);
            setHistoryList(prev => prev.filter(item => item.id !== itemId));
            addNotification('success', 'History item deleted');
        } catch (err) {
            console.error("Failed to delete history item", err);
            addNotification('error', 'Failed to delete history item');
        } finally {
            setDeletingId(null);
        }
    };

    const handleClearAll = async () => {
        setIsClearing(true);
        try {
            await axios.delete(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'}/api/history`);
            setHistoryList([]);
            setShowClearConfirm(false);
            addNotification('success', 'All history cleared');
        } catch (err) {
            console.error("Failed to clear history", err);
            addNotification('error', 'Failed to clear history');
        } finally {
            setIsClearing(false);
        }
    };

    const filteredList = historyList.filter(item =>
        item.prompt.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Close on Escape key
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isHistoryOpen) {
                setHistoryOpen(false);
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [isHistoryOpen, setHistoryOpen]);

    return (
        <>
            {/* Overlay */}
            {isHistoryOpen && (
                <div
                    className="fixed inset-0 bg-black/70 backdrop-blur-md z-40 transition-opacity animate-fade-in"
                    onClick={() => setHistoryOpen(false)}
                />
            )}

            {/* Drawer */}
            <div
                className={`fixed top-0 left-0 h-full w-[340px] bg-[#0a0a0f]/95 backdrop-blur-2xl border-r border-white/[0.06] z-50 transform transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] shadow-[20px_0_60px_-10px_rgba(0,0,0,0.8)] ${isHistoryOpen ? 'translate-x-0' : '-translate-x-full'
                    }`}
            >
                <div className="flex flex-col h-full text-white">
                    {/* Header */}
                    <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-xl bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                                <Clock className="w-4 h-4 text-indigo-400" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold">History</h2>
                                <span className="text-[10px] text-zinc-500 font-medium">{historyList.length} generations</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            {historyList.length > 0 && (
                                <button
                                    onClick={() => setShowClearConfirm(true)}
                                    className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all duration-200 active:scale-90"
                                    title="Clear all history"
                                >
                                    <Trash2 className="w-4 h-4" />
                                </button>
                            )}
                            <button
                                onClick={() => setHistoryOpen(false)}
                                className="p-2 text-zinc-500 hover:text-white hover:bg-white/10 rounded-xl transition-all duration-200 active:scale-90"
                            >
                                <PanelLeftClose className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    {/* Clear All Confirmation */}
                    {showClearConfirm && (
                        <div className="mx-4 mt-3 p-4 rounded-xl bg-red-500/10 border border-red-500/20 animate-scale-in">
                            <div className="flex items-start gap-3">
                                <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center shrink-0 mt-0.5">
                                    <AlertTriangle className="w-4 h-4 text-red-400" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-xs font-semibold text-red-300 mb-1">Clear all history?</p>
                                    <p className="text-[10px] text-red-400/60 leading-relaxed mb-3">
                                        This will permanently delete all {historyList.length} items and their model files. This cannot be undone.
                                    </p>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={handleClearAll}
                                            disabled={isClearing}
                                            className="px-3 py-1.5 bg-red-500/80 hover:bg-red-500 text-white text-[11px] font-bold rounded-lg transition-all duration-200 disabled:opacity-50 active:scale-95"
                                        >
                                            {isClearing ? 'Deleting...' : 'Delete All'}
                                        </button>
                                        <button
                                            onClick={() => setShowClearConfirm(false)}
                                            className="px-3 py-1.5 bg-white/5 hover:bg-white/10 text-zinc-400 text-[11px] font-semibold rounded-lg transition-all duration-200 active:scale-95"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setShowClearConfirm(false)}
                                    className="p-1 text-zinc-600 hover:text-zinc-400 transition-colors"
                                >
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        </div>
                    )}

                    {/* Search */}
                    <div className="p-4 pb-2">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-600" />
                            <input
                                type="text"
                                placeholder="Search models..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full bg-white/[0.03] border border-white/[0.06] rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-indigo-500/30 focus:bg-white/[0.05] transition-all duration-200"
                            />
                        </div>
                    </div>

                    {/* Loading */}
                    {isLoading && (
                        <div className="flex items-center justify-center py-8">
                            <div className="w-6 h-6 border-2 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin" />
                        </div>
                    )}

                    {/* List */}
                    <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-3 custom-scrollbar">
                        {filteredList.map((item, idx) => (
                            <div
                                key={item.id}
                                onClick={() => handleLoadModel(item)}
                                className={`group relative glass-card rounded-xl p-3 cursor-pointer transition-all duration-300 card-lift ${deletingId === item.id ? 'opacity-50 scale-95 pointer-events-none' : ''
                                    } ${item.status === 'completed' ? 'hover:border-indigo-500/20' : 'opacity-70'}`}
                                style={{ animationDelay: `${idx * 50}ms` }}
                            >
                                {/* Thumbnail */}
                                <div className="w-full h-28 bg-gradient-to-br from-[#0d0d14] to-[#111118] rounded-lg mb-3 flex items-center justify-center overflow-hidden relative">
                                    <div className="absolute inset-0 bg-gradient-to-tr from-indigo-900/10 to-transparent" />
                                    {item.status === 'completed' ? (
                                        <div className="flex flex-col items-center gap-1">
                                            <Package className="w-8 h-8 text-indigo-500/40 group-hover:text-indigo-400/60 transition-colors duration-300" />
                                            <span className="text-[9px] text-indigo-400/50 font-medium uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity">
                                                Click to load
                                            </span>
                                        </div>
                                    ) : (
                                        <Package className="w-8 h-8 text-zinc-800" />
                                    )}
                                </div>

                                {/* Info */}
                                <h4 className="text-xs font-semibold line-clamp-2 leading-snug text-zinc-300 group-hover:text-white transition-colors duration-200">
                                    {item.prompt}
                                </h4>
                                <div className="text-[10px] text-zinc-600 mt-2 flex items-center justify-between">
                                    <span className="font-medium">{new Date(item.created_at).toLocaleDateString()}</span>
                                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${item.status === 'completed'
                                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                        : item.status === 'failed'
                                            ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                                            : 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                                        }`}>
                                        {item.status}
                                    </span>
                                </div>

                                {/* Delete button */}
                                <button
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        handleDeleteItem(item.id);
                                    }}
                                    className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-red-500/80 text-zinc-400 hover:text-white opacity-0 group-hover:opacity-100 rounded-lg backdrop-blur-xl transition-all duration-200 active:scale-90"
                                    title="Delete this item"
                                >
                                    <Trash2 className="w-3.5 h-3.5" />
                                </button>
                            </div>
                        ))}

                        {!isLoading && filteredList.length === 0 && (
                            <div className="text-center mt-16 space-y-3">
                                <div className="w-12 h-12 rounded-2xl bg-zinc-800/50 flex items-center justify-center mx-auto">
                                    <Box className="w-5 h-5 text-zinc-700" />
                                </div>
                                <p className="text-sm text-zinc-600 font-medium">
                                    {searchQuery ? 'No matching models' : 'No models generated yet'}
                                </p>
                                <p className="text-[10px] text-zinc-700">
                                    {searchQuery ? 'Try a different search term' : 'Start creating to see your history here'}
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-white/[0.06] text-center">
                        <button
                            onClick={fetchHistory}
                            className="text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors duration-200"
                        >
                            Refresh History
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
