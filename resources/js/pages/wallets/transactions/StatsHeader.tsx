// resources/js/pages/wallets/transactions/StatsHeader.tsx
// VERSION: 2.0 - Smaller & modern design
// LAST UPDATED: 2025-01-13

import { ArrowDownCircle, ArrowUpCircle, PiggyBank } from 'lucide-react';

interface StatsHeaderProps {
    totalIncome: number;
    totalExpense: number;
    totalSavings: number;
}

export default function StatsHeader({ totalIncome, totalExpense, totalSavings }: StatsHeaderProps) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Total Income */}
            <div className="group relative overflow-hidden rounded-lg border border-green-500/30 bg-gradient-to-br from-green-500/10 to-green-600/5 p-3 backdrop-blur-sm transition-all hover:border-green-500/50">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-wide text-green-400/70">Total Income</p>
                        <p className="mt-0.5 text-xl font-bold text-white">${totalIncome.toLocaleString()}</p>
                    </div>
                    <ArrowUpCircle className="h-8 w-8 text-green-400/30 transition-all group-hover:text-green-400/50" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-green-500/0 via-green-500/5 to-green-500/0 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>

            {/* Total Expense */}
            <div className="group relative overflow-hidden rounded-lg border border-red-500/30 bg-gradient-to-br from-red-500/10 to-red-600/5 p-3 backdrop-blur-sm transition-all hover:border-red-500/50">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-wide text-red-400/70">Total Expense</p>
                        <p className="mt-0.5 text-xl font-bold text-white">${totalExpense.toLocaleString()}</p>
                    </div>
                    <ArrowDownCircle className="h-8 w-8 text-red-400/30 transition-all group-hover:text-red-400/50" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-red-500/0 via-red-500/5 to-red-500/0 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>

            {/* Total Savings */}
            <div className="group relative overflow-hidden rounded-lg border border-blue-500/30 bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-3 backdrop-blur-sm transition-all hover:border-blue-500/50">
                <div className="flex items-center justify-between">
                    <div>
                        <p className="text-[10px] font-medium uppercase tracking-wide text-blue-400/70">Total Savings</p>
                        <p className="mt-0.5 text-xl font-bold text-white">${totalSavings.toLocaleString()}</p>
                    </div>
                    <PiggyBank className="h-8 w-8 text-blue-400/30 transition-all group-hover:text-blue-400/50" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 via-blue-500/5 to-blue-500/0 opacity-0 transition-opacity group-hover:opacity-100" />
            </div>
        </div>
    );
}
