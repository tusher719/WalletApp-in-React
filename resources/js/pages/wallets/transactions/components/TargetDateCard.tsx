// resources/js/pages/wallets/transactions/components/TargetDateCard.tsx
// VERSION: 2.0 - Animated Timeline with Countdown Effect
// LAST UPDATED: 2025-01-15

import { Calendar, Clock, AlertCircle, CalendarCheck, ArrowRight } from 'lucide-react';
import clsx from 'clsx';
import { useEffect, useState } from 'react';

interface TargetDateCardProps {
    targetDate?: string | null;
    currentDate?: string | null;
}

// Animated Number Component
const AnimatedNumber = ({ value }: { value: number }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime: number;
        const duration = 1000;

        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(value * easeOutQuart));

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(value);
            }
        };

        requestAnimationFrame(animate);
    }, [value]);

    return <>{count}</>;
};

export default function TargetDateCard({ targetDate, currentDate }: TargetDateCardProps) {
    const [mounted, setMounted] = useState(false);
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!targetDate) return null;

    const today = new Date();
    const target = new Date(targetDate);
    const current = currentDate ? new Date(currentDate) : null;

    let totalDays = 0;
    let daysFromStart = 0;
    let daysRemaining = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

    if (current) {
        totalDays = Math.ceil((target.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
        daysFromStart = Math.ceil((today.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
    }

    const progressPercent = totalDays > 0 ? Math.min(100, Math.max(0, Math.round((daysFromStart / totalDays) * 100))) : 0;

    useEffect(() => {
        setTimeout(() => setProgress(progressPercent), 300);
    }, [progressPercent]);

    let statusColor = 'text-blue-400';
    let statusBg = 'border-blue-500 bg-blue-500/10';
    let statusIcon = <Clock className="h-4 w-4" />;
    let statusText = '';

    if (daysRemaining > 7) {
        statusColor = 'text-green-400';
        statusBg = 'border-green-500 bg-green-500/10';
        statusIcon = <Clock className="h-4 w-4 text-green-400" />;
        statusText = `${daysRemaining} days left`;
    } else if (daysRemaining > 0) {
        statusColor = 'text-yellow-400';
        statusBg = 'border-yellow-500 bg-yellow-500/10';
        statusIcon = <AlertCircle className="h-4 w-4 text-yellow-400 animate-pulse" />;
        statusText = `${daysRemaining} days left`;
    } else if (daysRemaining === 0) {
        statusColor = 'text-orange-400';
        statusBg = 'border-orange-500 bg-orange-500/10';
        statusIcon = <AlertCircle className="h-4 w-4 text-orange-400 animate-bounce" />;
        statusText = 'Due today!';
    } else {
        statusColor = 'text-red-400';
        statusBg = 'border-red-500 bg-red-500/10';
        statusIcon = <AlertCircle className="h-4 w-4 text-red-400 animate-pulse" />;
        statusText = `${Math.abs(daysRemaining)} days overdue`;
    }

    return (
        <div className="space-y-2">
            {current ? (
                <>
                    <div 
                        className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 transition-all duration-300 dark:border-neutral-800 dark:bg-neutral-800/50"
                        style={{
                            opacity: mounted ? 1 : 0,
                            transform: mounted ? 'translateY(0)' : 'translateY(10px)'
                        }}
                    >
                        <div className="mb-2 flex items-center justify-between">
                            <h4 className="text-xs font-semibold text-neutral-800 dark:text-neutral-300">Timeline</h4>
                            <span className="text-[10px] font-bold text-neutral-500">
                                <AnimatedNumber value={totalDays} /> days total
                            </span>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="flex-1">
                                <div className="flex items-center gap-1.5">
                                    <CalendarCheck className="h-3.5 w-3.5 text-blue-500" />
                                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Start</span>
                                </div>
                                <p className="mt-0.5 text-xs font-semibold text-neutral-900 dark:text-white">
                                    {current.toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </p>
                            </div>

                            <ArrowRight className="h-4 w-4 flex-shrink-0 text-neutral-400 dark:text-neutral-600" />

                            <div className="flex-1 text-right">
                                <div className="flex items-center justify-end gap-1.5">
                                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Target</span>
                                    <Calendar className="h-3.5 w-3.5 text-rose-500" />
                                </div>
                                <p className="mt-0.5 text-xs font-semibold text-neutral-900 dark:text-white">
                                    {target.toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric',
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="mt-3">
                            <div className="mb-1 flex items-center justify-between">
                                <span className="text-[10px] text-neutral-500">
                                    Day <AnimatedNumber value={Math.max(0, daysFromStart)} /> of <AnimatedNumber value={totalDays} />
                                </span>
                                <span className="text-[10px] font-bold text-neutral-400">
                                    <AnimatedNumber value={progressPercent} />%
                                </span>
                            </div>
                            <div className="h-1.5 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                                <div
                                    className="h-full rounded-full bg-emerald-500 transition-all duration-1000"
                                    style={{ 
                                        width: `${progress}%`,
                                    }}
                                />
                            </div>
                        </div>
                    </div>

                    <div
                        className={`rounded-lg border-l-4 p-2 transition-all duration-500 hover:scale-105 ${statusBg}`}
                        style={{
                            opacity: mounted ? 1 : 0,
                            transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                            transitionDelay: '200ms'
                        }}
                    >
                        <div className="flex items-center gap-2">
                            {statusIcon}
                            <span className={`text-sm font-bold ${statusColor}`}>{statusText}</span>
                        </div>
                    </div>
                </>
            ) : (
                <div 
                    className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 transition-all duration-300 dark:border-neutral-800 dark:bg-neutral-800/50"
                    style={{
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateY(0)' : 'translateY(10px)'
                    }}
                >
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Calendar className="h-5 w-5 text-neutral-400" />
                            <div>
                                <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Target Date</p>
                                <p className="text-sm font-semibold text-neutral-900 dark:text-white">
                                    {target.toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'short',
                                        day: 'numeric',
                                    })}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5">
                            {statusIcon}
                            <span className={`text-xs font-semibold ${statusColor}`}>{statusText}</span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}