'use client';

import { useStore } from '../store/useStore';
import { useEffect } from 'react';
import { CheckCircle2, XCircle, Info, X } from 'lucide-react';

export default function NotificationToast() {
    const { notifications, dismissNotification } = useStore();

    // Auto-dismiss after 5 seconds
    useEffect(() => {
        if (notifications.length === 0) return;
        const latest = notifications[notifications.length - 1];
        const timer = setTimeout(() => {
            dismissNotification(latest.id);
        }, 5000);
        return () => clearTimeout(timer);
    }, [notifications, dismissNotification]);

    if (notifications.length === 0) return null;

    return (
        <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 max-w-sm">
            {notifications.slice(-3).map((notification) => {
                const config = {
                    success: {
                        icon: CheckCircle2,
                        bg: 'bg-emerald-500/10',
                        border: 'border-emerald-500/20',
                        iconColor: 'text-emerald-400',
                        textColor: 'text-emerald-300',
                    },
                    error: {
                        icon: XCircle,
                        bg: 'bg-rose-500/10',
                        border: 'border-rose-500/20',
                        iconColor: 'text-rose-400',
                        textColor: 'text-rose-300',
                    },
                    info: {
                        icon: Info,
                        bg: 'bg-indigo-500/10',
                        border: 'border-indigo-500/20',
                        iconColor: 'text-indigo-400',
                        textColor: 'text-indigo-300',
                    },
                }[notification.type];

                const Icon = config.icon;

                return (
                    <div
                        key={notification.id}
                        className={`${config.bg} ${config.border} border backdrop-blur-2xl rounded-xl p-4 flex items-start gap-3 shadow-2xl animate-slide-in-right min-w-[280px]`}
                    >
                        <Icon className={`w-5 h-5 ${config.iconColor} shrink-0 mt-0.5`} />
                        <p className={`text-sm ${config.textColor} font-medium flex-1`}>
                            {notification.message}
                        </p>
                        <button
                            onClick={() => dismissNotification(notification.id)}
                            className="p-1 text-zinc-500 hover:text-zinc-300 transition-colors shrink-0"
                        >
                            <X className="w-3.5 h-3.5" />
                        </button>
                    </div>
                );
            })}
        </div>
    );
}
