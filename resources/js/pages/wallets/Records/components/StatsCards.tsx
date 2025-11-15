// resources/js/pages/wallets/Records/Components/StatsCards.tsx

import React, { useMemo } from 'react';
import { TrendingUp, TrendingDown, ArrowRightLeft, Wallet } from 'lucide-react';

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
        const completed = records.filter(r => r.status === 'completed');

        const income = completed
            .filter(r => r.type === 'income')
            .reduce((sum, r) => sum + r.amount, 0);

        const expense = completed
            .filter(r => r.type === 'expense')
            .reduce((sum, r) => sum + r.amount, 0);

        const transfers = completed
            .filter(r => r.type === 'transfer')
            .reduce((sum, r) => sum + r.amount, 0);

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
            color: 'text-green-600 bg-green-50 dark:bg-green-900/20',
            iconColor: 'text-green-600'
        },
        {
            label: 'Total Expense',
            value: stats.expense,
            icon: TrendingDown,
            color: 'text-red-600 bg-red-50 dark:bg-red-900/20',
            iconColor: 'text-red-600'
        },
        {
            label: 'Transfers',
            value: stats.transfers,
            icon: ArrowRightLeft,
            color: 'text-blue-600 bg-blue-50 dark:bg-blue-900/20',
            iconColor: 'text-blue-600'
        },
        {
            label: 'Net Income',
            value: stats.net,
            icon: Wallet,
            color: stats.net >= 0
                ? 'text-green-600 bg-green-50 dark:bg-green-900/20'
                : 'text-red-600 bg-red-50 dark:bg-red-900/20',
            iconColor: stats.net >= 0 ? 'text-green-600' : 'text-red-600'
        }
    ];

    return (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            {cards.map((card) => {
                const Icon = card.icon;
                return (
                    <div
                        key={card.label}
                        className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700"
                    >
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                {card.label}
                            </span>
                            <div className={`p-2 rounded-lg ${card.color}`}>
                                <Icon className={`w-4 h-4 ${card.iconColor}`} />
                            </div>
                        </div>
                        <div className="text-xl font-bold text-gray-900 dark:text-white">
                            ৳{card.value.toLocaleString('en-BD', { minimumFractionDigits: 2 })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
