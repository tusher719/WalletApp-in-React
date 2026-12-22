// resources/js/pages/wallets/transactions/components/StatsCards.tsx
// VERSION: 2.0 - Animated Cards with Countdown Effect
// LAST UPDATED: 2025-01-15

import { Target, PiggyBank, Gift, Scale } from 'lucide-react';
import clsx from 'clsx';
import { useEffect, useState } from 'react';

interface StatsCardsProps {
    target: number;
    totalSaved: number;
    gift: number;
    balance: number;
}

// Animated Number Component
const AnimatedNumber = ({ value, duration = 1500 }: { value: number; duration?: number }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime: number;
        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(value * easeOutQuart));

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                setCount(value);
            }
        };

        requestAnimationFrame(animate);
    }, [value, duration]);

    return <>{count.toLocaleString()}</>;
};

export default function StatsCards({ target, totalSaved, gift, balance }: StatsCardsProps) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const cards = [
        { icon: Target, label: 'Target', value: target, color: 'blue', delay: 0 },
        { icon: PiggyBank, label: 'Total Saved', value: totalSaved, color: 'green', delay: 100 },
        { icon: Gift, label: 'Gifts', value: gift, color: 'purple', delay: 200 },
        { icon: Scale, label: 'Balance', value: balance, color: balance >= 0 ? 'green' : 'red', delay: 300 }
    ];

    const getColorClasses = (color: string) => {
        const colors = {
            blue: 'border border-blue-500/20 bg-blue-50/70 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400',
            green: 'border border-emerald-500/20 bg-emerald-50/70 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400',
            purple: 'border border-purple-500/20 bg-purple-50/70 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400',
            red: 'border border-rose-500/20 bg-rose-50/70 text-rose-600 dark:bg-rose-500/10 dark:text-rose-400'
        };
        return colors[color as keyof typeof colors];
    };

    return (
        <div className="grid grid-cols-2 gap-2">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`rounded-lg p-2.5 transition-all duration-300 hover:scale-[1.02] ${getColorClasses(card.color)}`}
                    style={{
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                        transitionDelay: `${card.delay}ms`
                    }}
                >
                    <div className="flex items-center justify-between">
                        <card.icon className="h-5 w-5 opacity-70 transition-all duration-200" />
                        <div className="text-right">
                            <p className="text-[10px] text-neutral-500 dark:text-neutral-400">{card.label}</p>
                            <p className="text-base font-bold text-neutral-900 dark:text-white">
                                &#x09f3;<AnimatedNumber value={card.value} />
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}