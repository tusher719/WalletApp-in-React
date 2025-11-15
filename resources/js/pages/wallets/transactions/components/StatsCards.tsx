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
            blue: 'from-blue-500/10 to-blue-600/5 text-blue-400',
            green: 'from-green-500/10 to-green-600/5 text-green-400',
            purple: 'from-purple-500/10 to-purple-600/5 text-purple-400',
            red: 'from-red-500/10 to-red-600/5 text-red-400'
        };
        return colors[color as keyof typeof colors];
    };

    return (
        <div className="grid grid-cols-2 gap-2">
            {cards.map((card) => (
                <div
                    key={card.label}
                    className={`rounded-lg bg-gradient-to-br p-2 transition-all duration-500 hover:scale-105 ${getColorClasses(card.color)}`}
                    style={{
                        opacity: mounted ? 1 : 0,
                        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                        transitionDelay: `${card.delay}ms`
                    }}
                >
                    <div className="flex items-center justify-between">
                        <card.icon className="mb-1 h-6 w-6 opacity-50 transition-all duration-300 hover:opacity-100 hover:scale-110" />
                        <div>
                            <p className="text-[10px] text-neutral-400">{card.label}</p>
                            <p className="text-lg font-bold">
                                $<AnimatedNumber value={card.value} />
                            </p>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}