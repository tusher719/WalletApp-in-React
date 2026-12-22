// resources/js/pages/wallets/transactions/components/ProgressCircle.tsx
// VERSION: 3.0 - Animated Progress with Number Countdown + Minimalistic Effects
// LAST UPDATED: 2025-01-15

import { useEffect, useState } from 'react';

interface ProgressCircleProps {
    percent: number;
    bgColor: string;
}

export default function ProgressCircle({ percent, bgColor }: ProgressCircleProps) {
    const [animatedPercent, setAnimatedPercent] = useState(0);
    const [mounted, setMounted] = useState(false);
    
    const size = 140;
    const strokeWidth = 12;
    const center = size / 2;
    const radius = center - strokeWidth / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (animatedPercent / 100) * circumference;

    // Animate on mount
    useEffect(() => {
        setMounted(true);
        let startTime: number;
        const duration = 2000; // 2 seconds

        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing: ease-out-cubic
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            setAnimatedPercent(Math.floor(percent * easeOutCubic));

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setAnimatedPercent(percent);
            }
        };

        requestAnimationFrame(animate);
    }, [percent]);

    return (
        <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-4 backdrop-blur-sm dark:border-neutral-800 dark:bg-neutral-800/50">
            <div className="flex items-center justify-center">
                <div 
                    className="relative transition-all duration-500 hover:scale-105" 
                    style={{ 
                        width: `${size}px`, 
                        height: `${size}px`,
                        opacity: mounted ? 1 : 0
                    }}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width={size}
                        height={size}
                        viewBox={`0 0 ${size} ${size}`}
                        style={{
                            transform: 'rotate(-90deg)',
                            display: 'block',
                        }}
                    >
                        {/* Background circle */}
                        <circle
                            cx={center}
                            cy={center}
                            r={radius}
                            fill="none"
                            stroke="currentColor"
                            className="text-neutral-200 dark:text-neutral-700"
                            strokeWidth={strokeWidth}
                            opacity="0.6"
                        />
                        
                        {/* Animated progress circle */}
                        <circle
                            cx={center}
                            cy={center}
                            r={radius}
                            fill="none"
                            stroke={bgColor}
                            strokeWidth={strokeWidth}
                            strokeLinecap="round"
                            strokeDasharray={`${circumference} ${circumference}`}
                            strokeDashoffset={strokeDashoffset}
                            style={{
                                transition: 'stroke-dashoffset 2s cubic-bezier(0.4, 0, 0.2, 1)',
                                filter: `drop-shadow(0 0 8px ${bgColor}40)`,
                            }}
                        />
                    </svg>
                    
                    {/* Animated center text */}
                    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                        <span 
                            className="text-3xl font-bold transition-all duration-300"
                            style={{ color: bgColor }}
                        >
                            {animatedPercent}%
                        </span>
                        <span className="text-xs text-neutral-500 dark:text-neutral-400">Complete</span>
                    </div>
                </div>
            </div>
        </div>
    );
}