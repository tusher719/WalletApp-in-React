// resources/js/pages/wallets/transactions/components/TransactionBreakdown.tsx
// VERSION: 2.0 - Animated Bars with Countdown Effect
// LAST UPDATED: 2025-01-15

import { TrendingUp, TrendingDown, DollarSign } from 'lucide-react';
import { useEffect, useState } from 'react';

interface TransactionBreakdownProps {
    income: number;
    expense: number;
    gift: number;
    incomePercent: number;
    expensePercent: number;
    giftPercent: number;
    incomeCount: number;
    expenseCount: number;
    giftCount: number;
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

export default function TransactionBreakdown({
    income,
    expense,
    gift,
    incomePercent,
    expensePercent,
    giftPercent,
    incomeCount,
    expenseCount,
    giftCount,
}: TransactionBreakdownProps) {
    const [mounted, setMounted] = useState(false);
    const [animatedIncome, setAnimatedIncome] = useState(0);
    const [animatedExpense, setAnimatedExpense] = useState(0);
    const [animatedGift, setAnimatedGift] = useState(0);

    useEffect(() => {
        setMounted(true);
        
        // Animate bars with stagger effect
        setTimeout(() => setAnimatedIncome(incomePercent), 100);
        setTimeout(() => setAnimatedExpense(expensePercent), 300);
        setTimeout(() => setAnimatedGift(giftPercent), 500);
    }, [incomePercent, expensePercent, giftPercent]);

    const items = [
        { 
            icon: TrendingUp, 
            label: 'Income', 
            count: incomeCount, 
            value: income, 
            percent: animatedIncome,
            color: 'green',
            gradient: 'from-green-500 to-green-400'
        },
        { 
            icon: TrendingDown, 
            label: 'Expense', 
            count: expenseCount, 
            value: expense, 
            percent: animatedExpense,
            color: 'red',
            gradient: 'from-red-500 to-red-400'
        },
        { 
            icon: DollarSign, 
            label: 'Gift', 
            count: giftCount, 
            value: gift, 
            percent: animatedGift,
            color: 'purple',
            gradient: 'from-purple-500 to-purple-400'
        }
    ];

    return (
        <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/50">
            <h3 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-white">Transaction Breakdown</h3>
            <div className="space-y-2">
                {items.map((item, index) => (
                    <div 
                        key={item.label}
                        style={{
                            opacity: mounted ? 1 : 0,
                            transform: mounted ? 'translateX(0)' : 'translateX(-10px)',
                            transition: `all 0.5s ease ${index * 150}ms`
                        }}
                    >
                        <div className="mb-1 flex items-center justify-between text-xs">
                            <span className={`flex items-center gap-1 font-medium ${
                                item.color === 'green' ? 'text-emerald-600 dark:text-emerald-400' :
                                item.color === 'red' ? 'text-rose-600 dark:text-rose-400' :
                                'text-purple-600 dark:text-purple-400'
                            }`}>
                                <item.icon className="h-3 w-3" />
                                {item.label} ({item.count})
                            </span>
                            <span className="font-bold text-neutral-900 dark:text-white">
                                &#x09f3;<AnimatedNumber value={item.value} />
                            </span>
                        </div>
                        <div className="relative h-2 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                            <div
                                className={`transition-bar-width h-full rounded-full bg-gradient-to-r ${item.gradient}`}
                                style={{ width: `${item.percent}%` }}
                            />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}