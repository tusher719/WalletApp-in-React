// resources/js/pages/wallets/Records/Components/Stats/StatsCards.tsx
// VERSION: 2.2 - Progress bar at bottom
// LAST UPDATED: 2025-01-17

import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, ArrowRightLeft, Wallet, Sparkles } from 'lucide-react';

interface Record {
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    status: string;
}

interface Props {
    records: Record[];
}

export default function StatsCards({ records }: Props) {
    const stats = useMemo(() => {
        // ✅ Safety check for records
        if (!records || !Array.isArray(records) || records.length === 0) {
            return {
                income: 0,
                expense: 0,
                transfers: 0,
                net: 0
            };
        }

        const completed = records.filter(r => r?.status === 'completed');

        // ✅ FIX: Convert to number and handle invalid values
        const income = completed
            .filter(r => r?.type === 'income')
            .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

        const expense = completed
            .filter(r => r?.type === 'expense')
            .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

        const transfers = completed
            .filter(r => r?.type === 'transfer')
            .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

        return {
            income,
            expense,
            transfers,
            net: income - expense
        };
    }, [records]);

    const cards = [
        {
            label: 'Total Income',
            value: stats.income,
            icon: TrendingUp,
            gradient: 'from-emerald-500 to-green-600',
            bg: 'bg-emerald-50 dark:bg-emerald-900/20',
            iconBg: 'bg-emerald-500',
            textColor: 'text-emerald-700 dark:text-emerald-400',
            shadowColor: 'shadow-emerald-500/20'
        },
        {
            label: 'Total Expense',
            value: stats.expense,
            icon: TrendingDown,
            gradient: 'from-rose-500 to-red-600',
            bg: 'bg-rose-50 dark:bg-rose-900/20',
            iconBg: 'bg-rose-500',
            textColor: 'text-rose-700 dark:text-rose-400',
            shadowColor: 'shadow-rose-500/20'
        },
        {
            label: 'Transfers',
            value: stats.transfers,
            icon: ArrowRightLeft,
            gradient: 'from-blue-500 to-cyan-600',
            bg: 'bg-blue-50 dark:bg-blue-900/20',
            iconBg: 'bg-blue-500',
            textColor: 'text-blue-700 dark:text-blue-400',
            shadowColor: 'shadow-blue-500/20'
        },
        {
            label: 'Net Balance',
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {cards.map((card, index) => {
                const IconComponent = card.icon;
                return (
                    <div
                        key={card.label}
                        className={`group relative overflow-hidden rounded-sm border border-gray-200 bg-white px-5 py-3 shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-700 dark:bg-gray-800 ${card.shadowColor}`}
                        style={{ animationDelay: `${index * 100}ms` }}
                    >
                        {/* Animated Background */}
                        <div className={`absolute inset-0 bg-gradient-to-br ${card.gradient} opacity-0 transition-opacity duration-300 group-hover:opacity-5`}></div>

                        {/* Shine Effect */}
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

                        {/* Content */}
                        <div className="relative flex items-center justify-between">
                            <div className={`rounded-xl ${card.iconBg} p-1.5 shadow-lg transition-transform duration-300 group-hover:scale-110 group-hover:rotate-3`}>
                                <IconComponent className="h-6 w-6 text-white" />
                            </div>

                            <div className="space-y-1">
                                <p className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                    {card.label}
                                </p>
                                <div className="flex items-baseline gap-1">
                                    <p className={`text-2xl font-medium ${card.textColor} transition-all duration-300 group-hover:scale-105`}>
                                        {card.value < 0 && '-'}৳
                                        {Math.abs(card.value).toLocaleString('en-BD', {
                                            minimumFractionDigits: 2,
                                            maximumFractionDigits: 2
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Progress Bar for Net Balance - At Bottom */}
                        {index === 3 && (
                            <div className="relative mt-1">
                                <div className="h-1 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                    <div
                                        className={`h-full rounded-full bg-gradient-to-r ${card.gradient} transition-all duration-500`}
                                        style={{
                                            width: stats.income > 0
                                                ? `${Math.min((Math.abs(stats.net) / stats.income) * 100, 100)}%`
                                                : '0%'
                                        }}
                                    ></div>
                                </div>
                            </div>
                        )}

                        {/* Sparkles Icon - Top Right Corner */}
                        {index === 3 && stats.net >= 0 && (
                            <div className="absolute right-3 top-3">
                                <Sparkles className="h-5 w-5 animate-pulse text-violet-500" />
                            </div>
                        )}

                        {/* Decorative Circle */}
                        <div className={`absolute -right-4 -top-6 h-20 w-20 rounded-sm ${card.bg} opacity-50 blur-2xl transition-all duration-300 group-hover:scale-150`}></div>
                    </div>
                );
            })}
        </div>
    );
}
