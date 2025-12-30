// resources/js/pages/wallets/Records/Components/Stats/StatsCards.tsx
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

export default function StatsCards({ stats, title = "Statistics" }: Props) {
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
        <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-700 dark:text-gray-300">{title}</h3>

            {/* Mobile Grid */}
            <div className="md:hidden grid grid-cols-1 gap-3">
                {cards.map((card, index) => {
                    const IconComponent = card.icon;
                    return (
                        <div
                            key={card.label}
                            className={`rounded-sm border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-gray-700 dark:bg-gray-800`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className={`rounded-sm ${card.iconBg} p-2`}>
                                        <IconComponent className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                            {card.label}
                                        </p>
                                        <p className={`text-lg font-bold ${card.textColor}`}>
                                            {card.value < 0 && '-'}৳
                                            {Math.abs(card.value).toLocaleString('en-BD')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Desktop Grid */}
            <div className="hidden md:grid grid-cols-3 gap-4">
                {cards.map((card, index) => {
                    const IconComponent = card.icon;
                    return (
                        <div
                            key={card.label}
                            className={`rounded-sm border border-gray-200 bg-white px-2 py-2 shadow-sm dark:border-gray-700 dark:bg-gray-800`}
                        >
                            <div className="flex items-start justify-between">
                                <div className={`rounded-sm ${card.iconBg} p-1`}>
                                    <IconComponent className="h-6 w-6 text-white" />
                                </div>
                                <div className="text-right">
                                    <p className="text-[10px] font-medium text-gray-600 dark:text-gray-400">
                                        {card.label}
                                    </p>
                                    <p className={`text-balance font-bold ${card.textColor}`}>
                                        {card.value < 0 && '-'}৳
                                        {Math.abs(card.value).toLocaleString('en-BD')}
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
