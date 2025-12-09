// resources/js/pages/wallets/Records/Components/Stats/StatsCards.tsx
// VERSION: 4.0 - FIXED: Horizontal flex layout for side-by-side display

import React from 'react';
import { TrendingUp, TrendingDown, Wallet, Sparkles } from 'lucide-react';

interface StatusStats {
    income: number;
    expense: number;
    net: number;
}

interface Props {
    stats: StatusStats;
    title?: string;
}

export default function StatsCards({ stats, title = "Statistics" }: Props) {
    const cards = [
        {
            label: 'Income',
            value: stats.income,
            icon: TrendingUp,
            gradient: 'from-emerald-500 to-green-600',
            bg: 'bg-emerald-50 dark:bg-emerald-900/20',
            iconBg: 'bg-emerald-500',
            textColor: 'text-emerald-700 dark:text-emerald-400',
            shadowColor: 'shadow-emerald-500/20'
        },
        {
            label: 'Expense',
            value: stats.expense,
            icon: TrendingDown,
            gradient: 'from-rose-500 to-red-600',
            bg: 'bg-rose-50 dark:bg-rose-900/20',
            iconBg: 'bg-rose-500',
            textColor: 'text-rose-700 dark:text-rose-400',
            shadowColor: 'shadow-rose-500/20'
        },
        {
            label: 'Net',
            value: stats.net,
            icon: stats.net >= 0 ? Wallet : TrendingDown,
            gradient: stats.net >= 0 ? 'from-violet-500 to-purple-600' : 'from-orange-500 to-amber-600',
            bg: stats.net >= 0 ? 'bg-violet-50 dark:bg-violet-900/20' : 'bg-orange-50 dark:bg-orange-900/20',
            iconBg: stats.net >= 0 ? 'bg-violet-500' : 'bg-orange-500',
            textColor: stats.net >= 0 ? 'text-violet-700 dark:text-violet-400' : 'text-orange-700 dark:text-orange-400',
            shadowColor: stats.net >= 0 ? 'shadow-violet-500/20' : 'shadow-orange-500/20'
        }
    ];

    return (
        <div className="rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-4 shadow-sm">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">{title}</h3>

            {/* ✅ CHANGED: grid-cols-1 to grid-cols-3 for horizontal layout */}
            <div className="grid grid-cols-3 gap-3">
                {cards.map((card, index) => {
                    const IconComponent = card.icon;
                    return (
                        <div
                            key={card.label}
                            className={`group relative overflow-hidden rounded-lg border border-gray-200 bg-white px-3 py-3 shadow-sm transition-all duration-300 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 ${card.shadowColor}`}
                        >
                            {/* Animated Background */}
                            <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-5`}></div>

                            {/* Content - Vertical Stack */}
                            <div className="relative flex items-center justify-between text-center gap-2">
                                <div className={`rounded-lg ${card.iconBg} p-2 shadow-sm`}>
                                    <IconComponent className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-gray-600 dark:text-gray-400 mb-1">
                                        {card.label}
                                    </p>
                                    <p className={`text-lg font-bold ${card.textColor}`}>
                                        {card.value < 0 && '-'}৳
                                        {Math.abs(card.value).toLocaleString('en-BD', {
                                            minimumFractionDigits: 0,
                                            maximumFractionDigits: 0
                                        })}
                                    </p>
                                </div>

                                {/* Sparkles for positive net */}
                                {index === 2 && stats.net >= 0 && (
                                    <div className="absolute top-2 right-2">
                                        <Sparkles className="h-4 w-4 animate-pulse text-violet-500" />
                                    </div>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
