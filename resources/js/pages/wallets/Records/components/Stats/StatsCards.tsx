// resources/js/pages/wallets/Records/Components/Stats/StatsCards.tsx
// VERSION: 6.0 - Ultra Compact: Icon + Amount Only (No Labels)

import React from 'react';
import { TrendingUp, TrendingDown, Wallet } from 'lucide-react';

interface StatusStats {
    income: number;
    expense: number;
    net: number;
}

interface Props {
    stats: StatusStats;
    title?: string;
}

export default function StatsCards({ stats, title = "Completed Transactions" }: Props) {
    const cards = [
        {
            label: 'Income',
            value: stats.income,
            icon: TrendingUp,
            gradient: 'from-emerald-500 to-green-600',
            bg: 'bg-emerald-50 dark:bg-emerald-900/20',
            iconBg: 'bg-emerald-500',
            textColor: 'text-emerald-700 dark:text-emerald-400'
        },
        {
            label: 'Expense',
            value: stats.expense,
            icon: TrendingDown,
            gradient: 'from-rose-500 to-red-600',
            bg: 'bg-rose-50 dark:bg-rose-900/20',
            iconBg: 'bg-rose-500',
            textColor: 'text-rose-700 dark:text-rose-400'
        },
        {
            label: 'Net',
            value: stats.net,
            icon: stats.net >= 0 ? Wallet : TrendingDown,
            gradient: stats.net >= 0 ? 'from-violet-500 to-purple-600' : 'from-orange-500 to-amber-600',
            bg: stats.net >= 0 ? 'bg-violet-50 dark:bg-violet-900/20' : 'bg-orange-50 dark:bg-orange-900/20',
            iconBg: stats.net >= 0 ? 'bg-violet-500' : 'bg-orange-500',
            textColor: stats.net >= 0 ? 'text-violet-700 dark:text-violet-400' : 'text-orange-700 dark:text-orange-400'
        }
    ];

    return (
        <div className="space-y-2 sm:space-y-4">
            {/* ✅ Title */}
            <h3 className="text-[10px] sm:text-sm font-semibold text-gray-700 dark:text-gray-300 px-1 sm:px-0">
                {title}
            </h3>

            {/* ✅ MOBILE: Ultra Compact Flex Row - Icon + Amount Only (< 768px) */}
            <div className="md:hidden flex items-center gap-1.5">
                {cards.map((card) => {
                    const IconComponent = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="flex-1 rounded-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm"
                        >
                            <div className="flex items-center justify-center gap-1.5 px-2 py-1.5">
                                {/* Icon */}
                                <div className={`rounded-sm ${card.iconBg} p-1 flex-shrink-0`}>
                                    <IconComponent className="h-3 w-3 text-white" />
                                </div>

                                {/* Amount Only (No Label) */}
                                <p className={`text-xs font-bold ${card.textColor} leading-tight truncate`}>
                                    {card.value < 0 && '-'}৳{Math.abs(card.value).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ✅ DESKTOP: Your Original Design (≥ 768px) */}
            <div className="hidden md:grid grid-cols-3 gap-4">
                {cards.map((card) => {
                    const IconComponent = card.icon;
                    return (
                        <div
                            key={card.label}
                            className="rounded-sm border border-gray-200 bg-white px-2 py-2 shadow-sm dark:border-gray-700 dark:bg-gray-800"
                        >
                            <div className="flex items-start justify-between">
                                <div className={`rounded-sm ${card.iconBg} p-1`}>
                                    <IconComponent className="h-4 w-4 text-white" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-medium text-gray-600 dark:text-gray-400">
                                        {card.label}
                                    </p>
                                    <p className={`text-balance font-bold ${card.textColor}`}>
                                        {card.value < 0 && '-'}৳{Math.abs(card.value).toLocaleString('en-BD')}
                                    </p>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
