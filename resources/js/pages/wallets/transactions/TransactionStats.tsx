// resources/js/pages/wallets/transactions/TransactionStats.tsx
// VERSION: 1.0
// LAST UPDATED: 2025-01-13

import { BarChart3, CheckCircle2, CircleDollarSign, TrendingDown, TrendingUp, Wallet } from 'lucide-react';

interface TransactionStatsProps {
    stats: {
        totalTransactions: number;
        activeTransactions: number;
        totalGoal: number;
        totalSaved: number;
        totalGifts: number;
        completionRate: number;
    };
}

export default function TransactionStats({ stats }: TransactionStatsProps) {
    return (
        <div
            className="animate-fadeIn space-y-3 rounded-lg border border-neutral-200 bg-white/80 p-4 backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80"
            style={{ animationDelay: '0.2s' }}
        >
            <div className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5 text-teal-600 dark:text-teal-400" />
                <h2 className="text-lg font-bold text-neutral-900 dark:text-white">Statistics</h2>
            </div>

            <div className="space-y-3">
                {/* Total Transactions */}
                <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-blue-50 to-blue-100 p-3 dark:from-blue-900/30 dark:to-blue-800/30">
                    <div className="flex items-center gap-2">
                        <Wallet className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Total</span>
                    </div>
                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400">{stats.totalTransactions}</span>
                </div>

                {/* Active */}
                <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-green-50 to-green-100 p-3 dark:from-green-900/30 dark:to-green-800/30">
                    <div className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" />
                        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Active</span>
                    </div>
                    <span className="text-lg font-bold text-green-600 dark:text-green-400">{stats.activeTransactions}</span>
                </div>

                {/* Total Goal */}
                <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-purple-50 to-purple-100 p-3 dark:from-purple-900/30 dark:to-purple-800/30">
                    <div className="flex items-center gap-2">
                        <TrendingUp className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Total Goal</span>
                    </div>
                    <span className="text-lg font-bold text-purple-600 dark:text-purple-400">
                        ${stats.totalGoal.toLocaleString()}
                    </span>
                </div>

                {/* Total Saved */}
                <div className="flex items-center justify-between rounded-lg bg-gradient-to-r from-teal-50 to-teal-100 p-3 dark:from-teal-900/30 dark:to-teal-800/30">
                    <div className="flex items-center gap-2">
                        <CircleDollarSign className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Total Saved</span>
                    </div>
                    <span className="text-lg font-bold text-teal-600 dark:text-teal-400">
                        ${stats.totalSaved.toLocaleString()}
                    </span>
                </div>

                {/* Completion Rate */}
                <div className="rounded-lg bg-neutral-50 p-3 dark:bg-neutral-800/50">
                    <div className="mb-2 flex items-center justify-between">
                        <span className="text-sm font-medium text-neutral-700 dark:text-neutral-300">Completion Rate</span>
                        <span className="text-sm font-bold text-teal-600 dark:text-teal-400">{stats.completionRate}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
                        <div
                            className="h-full rounded-full bg-gradient-to-r from-teal-600 to-cyan-600 transition-all duration-500"
                            style={{ width: `${stats.completionRate}%` }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}
