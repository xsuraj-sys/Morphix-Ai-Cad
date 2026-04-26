import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface GenerationJob {
    id: string;
    prompt: string;
    status: 'idle' | 'parsing' | 'generating' | 'texturing' | 'optimizing' | 'completed' | 'failed';
    progress: number;
    modelUrl?: string;
    thumbnails?: string[];
    attributes?: Record<string, any>;
    format?: string;
    error?: string;
    stage?: string;
}

export interface User {
    id: string;
    email: string;
    name: string;
    token: string;
    provider: string;
}

interface Notification {
    id: string;
    type: 'success' | 'error' | 'info';
    message: string;
    timestamp: number;
}

interface AppState {
    currentPrompt: string;
    setCurrentPrompt: (prompt: string) => void;

    currentJob: GenerationJob | null;
    setCurrentJob: (job: GenerationJob | null) => void;
    updateJobStatus: (data: Partial<GenerationJob>) => void;
    clearCurrentJob: () => void;

    history: GenerationJob[];
    addToHistory: (job: GenerationJob) => void;

    isHistoryOpen: boolean;
    setHistoryOpen: (isOpen: boolean) => void;

    user: User | null;
    setUser: (user: User | null) => void;
    logout: () => void;

    notifications: Notification[];
    addNotification: (type: Notification['type'], message: string) => void;
    dismissNotification: (id: string) => void;
}

export const useStore = create<AppState>()(
    persist(
        (set) => ({
            currentPrompt: '',
            setCurrentPrompt: (prompt) => set({ currentPrompt: prompt }),

            currentJob: null,
            setCurrentJob: (job) => set({ currentJob: job }),
            updateJobStatus: (data) =>
                set((state) => ({
                    currentJob: state.currentJob ? { ...state.currentJob, ...data } : null,
                })),
            clearCurrentJob: () => set({ currentJob: null, currentPrompt: '' }),

            history: [],
            addToHistory: (job) => set((state) => ({ history: [job, ...state.history] })),

            isHistoryOpen: false,
            setHistoryOpen: (isOpen) => set({ isHistoryOpen: isOpen }),

            user: null,
            setUser: (user) => set({ user }),
            logout: () => set({ user: null }),

            notifications: [],
            addNotification: (type, message) =>
                set((state) => ({
                    notifications: [
                        ...state.notifications,
                        { id: `${Date.now()}-${Math.random()}`, type, message, timestamp: Date.now() },
                    ],
                })),
            dismissNotification: (id) =>
                set((state) => ({
                    notifications: state.notifications.filter((n) => n.id !== id),
                })),
        }),
        {
            name: 'morphix-storage',
            // Only persist user and history, not ephemeral job state
            partialize: (state) => ({
                user: state.user,
                history: state.history,
            }),
        }
    )
);
