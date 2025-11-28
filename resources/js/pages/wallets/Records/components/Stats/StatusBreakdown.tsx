// resources/js/pages/wallets/Records/Components/Stats/StatusBreakdown.tsx
// VERSION: 1.0 - Status-wise Transaction Breakdown
// LAST UPDATED: 2025-01-16
// PURPOSE: Shows detailed stats for Pending and Cancelled transactions

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Eye, EyeOff } from 'lucide-react';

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
    isExpanded: boolean;
    onToggle: () => void;
}

export default function StatusBreakdown({ stats, isExpanded, onToggle }: StatusBreakdownProps) {
    return (
        <div className="space-y-4">
            {/* Toggle Button */}
            <div className="flex justify-center">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onToggle}
                    className="h-8 gap-2 text-xs"
                >
                    {isExpanded ? <EyeOff className="h-3 w-3" /> : <Eye className="h-3 w-3" />}
                    {isExpanded ? 'Hide Status Breakdown' : 'Show All Status'}
                </Button>
            </div>

            {/* Expanded Breakdown */}
            {isExpanded && (
                <Card className="space-y-3 p-4">
                    <div className='grid grid-cols-3 gap-2 '>

                    {/* Pending Stats */}
                    {(stats.pending.income > 0 || stats.pending.expense > 0) && (
                        <div>
                            <div className="mb-2 flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                                <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                    Pending Transactions
                                </h3>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                                <StatCard
                                    label="Income"
                                    value={stats.pending.income}
                                    bgColor="bg-yellow-50 dark:bg-yellow-900/20"
                                    textColor="text-yellow-700 dark:text-yellow-400"
                                />
                                <StatCard
                                    label="Expense"
                                    value={stats.pending.expense}
                                    bgColor="bg-yellow-50 dark:bg-yellow-900/20"
                                    textColor="text-yellow-700 dark:text-yellow-400"
                                />
                                <StatCard
                                    label="Net"
                                    value={stats.pending.net}
                                    bgColor="bg-yellow-50 dark:bg-yellow-900/20"
                                    textColor="text-yellow-700 dark:text-yellow-400"
                                />
                            </div>
                        </div>
                    )}

                    {/* Cancelled Stats */}
                    {(stats.cancelled.income > 0 || stats.cancelled.expense > 0) && (
                        <div>
                            <div className="mb-2 flex items-center gap-2">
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
                        <div className="mb-2 flex items-center gap-2">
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
            )}
        </div>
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
        <div className={`rounded-lg p-2 ${bgColor}`}>
            <p className="text-[10px] text-gray-600 dark:text-gray-400">{label}</p>
            <p className={`${isBold ? 'text-base' : 'text-sm'} font-bold ${textColor}`}>
                ৳{value.toLocaleString('en-BD')}
            </p>
        </div>
    );
}
