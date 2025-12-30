// resources/js/pages/wallets/Records/Components/Stats/StatusBreakdown.tsx
// VERSION: 2.0 - Always visible, toggle button removed
// LAST UPDATED: 2025-12-30
// PURPOSE: Shows detailed stats for Pending, Cancelled, and Total transactions

import React from 'react';
import { Card } from '@/components/ui/card';

interface StatusStats {
    income: number;
    expense: number;
    net: number;
}

interface StatsBreakdown {
    completed: StatusStats;
    pending: StatusStats;
    cancelled: StatusStats;
    total: StatusStats;
}

interface StatusBreakdownProps {
    stats: StatsBreakdown;
}

export default function StatusBreakdown({ stats }: StatusBreakdownProps) {
    return (
        <Card className="space-y-3 p-2">
            <div className='grid grid-cols-3 gap-2'>
                {/* Pending Stats */}
                {(stats.pending.income > 0 || stats.pending.expense > 0) && (
                    <div>
                        <div className="mb-1 flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                            <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Pending Transactions
                            </h3>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <StatCard
                                label="Income"
                                value={stats.pending.income}
                                bgColor="bg-yellow-50/40 dark:bg-yellow-900/20"
                                textColor="text-yellow-700 dark:text-yellow-400"
                            />
                            <StatCard
                                label="Expense"
                                value={stats.pending.expense}
                                bgColor="bg-yellow-50/40 dark:bg-yellow-900/20"
                                textColor="text-yellow-700 dark:text-yellow-400"
                            />
                            <StatCard
                                label="Net"
                                value={stats.pending.net}
                                bgColor="bg-yellow-50/40 dark:bg-yellow-900/20"
                                textColor="text-yellow-700 dark:text-yellow-400"
                            />
                        </div>
                    </div>
                )}

                {/* Cancelled Stats */}
                {(stats.cancelled.income > 0 || stats.cancelled.expense > 0) && (
                    <div>
                        <div className="mb-1 flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-gray-500"></div>
                            <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Cancelled Transactions
                            </h3>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <StatCard
                                label="Income"
                                value={stats.cancelled.income}
                                bgColor="bg-gray-100 dark:bg-gray-700"
                                textColor="text-gray-600 dark:text-gray-300"
                            />
                            <StatCard
                                label="Expense"
                                value={stats.cancelled.expense}
                                bgColor="bg-gray-100 dark:bg-gray-700"
                                textColor="text-gray-600 dark:text-gray-300"
                            />
                            <StatCard
                                label="Net"
                                value={stats.cancelled.net}
                                bgColor="bg-gray-100 dark:bg-gray-700"
                                textColor="text-gray-600 dark:text-gray-300"
                            />
                        </div>
                    </div>
                )}

                {/* Total Summary */}
                <div>
                    <div className="mb-1 flex items-center gap-2">
                        <div className="h-2 w-2 rounded-full bg-purple-500"></div>
                        <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            Total (All Status)
                        </h3>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                        <StatCard
                            label="Income"
                            value={stats.total.income}
                            bgColor="bg-purple-50 dark:bg-purple-900/20"
                            textColor="text-purple-700 dark:text-purple-400"
                            isBold
                        />
                        <StatCard
                            label="Expense"
                            value={stats.total.expense}
                            bgColor="bg-purple-50 dark:bg-purple-900/20"
                            textColor="text-purple-700 dark:text-purple-400"
                            isBold
                        />
                        <StatCard
                            label="Net"
                            value={stats.total.net}
                            bgColor="bg-purple-50 dark:bg-purple-900/20"
                            textColor="text-purple-700 dark:text-purple-400"
                            isBold
                        />
                    </div>
                </div>
            </div>
        </Card>
    );
}

// Helper Component
interface StatCardProps {
    label: string;
    value: number;
    bgColor: string;
    textColor: string;
    isBold?: boolean;
}

function StatCard({ label, value, bgColor, textColor, isBold = false }: StatCardProps) {
    return (
        <div className={`rounded-sm p-2 ${bgColor}`}>
            <p className="text-[10px] text-gray-600 dark:text-gray-400">{label}</p>
            <p className={`${isBold ? 'text-balance' : 'text-sm'} font-bold ${textColor}`}>
                {value < 0 && '-'}৳{Math.abs(value).toLocaleString('en-BD')}
            </p>
        </div>
    );
}
