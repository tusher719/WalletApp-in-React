// resources/js/pages/wallets/Records/Components/Stats/StatusBreakdown.tsx
// VERSION: 4.0 - Ultra Compact: Icon + Amount Only (No Labels on Mobile)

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
    isExpanded?: boolean;
    onToggle?: () => void;
    [key: string]: any;
}

export default function StatusBreakdown({ stats }: StatusBreakdownProps) {
    return (
        <Card className="p-2 sm:p-3">
            {/* ✅ MOBILE: Ultra Compact Single Row - Icon + Amount Only (< 768px) */}
            <div className="md:hidden">
                {/* Title with Indicator */}
                <div className="mb-1.5 flex items-center gap-1.5">
                    <div className="h-1.5 w-1.5 rounded-full bg-emerald-500"></div>
                    <h3 className="text-[9px] font-semibold text-gray-700 dark:text-gray-300">
                        Total (All Status)
                    </h3>
                </div>

                {/* Total Stats - Flex Row */}
                <div className="flex items-center gap-1.5">
                    {/* Income */}
                    <div className="flex-1 rounded-sm bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/60">
                        <div className="flex items-center justify-center gap-1 px-1.5 py-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-emerald-500 flex-shrink-0"></div>
                            <p className="text-[10px] font-bold text-emerald-800 dark:text-emerald-300 truncate">
                                ৳{stats.total.income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>

                    {/* Expense */}
                    <div className="flex-1 rounded-sm bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/60">
                        <div className="flex items-center justify-center gap-1 px-1.5 py-1">
                            <div className="h-1.5 w-1.5 rounded-full bg-rose-500 flex-shrink-0"></div>
                            <p className="text-[10px] font-bold text-rose-700 dark:text-rose-400 truncate">
                                ৳{stats.total.expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>

                    {/* Net */}
                    <div className="flex-1 rounded-sm bg-emerald-50/60 dark:bg-emerald-950/20 border border-emerald-200/60 dark:border-emerald-800/60">
                        <div className="flex items-center justify-center gap-1 px-1.5 py-1">
                            <div className={`h-1.5 w-1.5 rounded-full flex-shrink-0 ${stats.total.net >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
                            <p className={`text-[10px] font-bold truncate ${stats.total.net >= 0 ? 'text-emerald-800 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-400'}`}>
                                {stats.total.net >= 0 ? '+' : ''}৳{Math.abs(stats.total.net).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Pending & Cancelled - Compact if exists */}
                {((stats.pending.income > 0 || stats.pending.expense > 0) ||
                  (stats.cancelled.income > 0 || stats.cancelled.expense > 0)) && (
                    <div className="mt-1.5 pt-1.5 border-t border-gray-200 dark:border-gray-700 space-y-1">

                        {/* Pending */}
                        {(stats.pending.income > 0 || stats.pending.expense > 0) && (
                            <div className="flex items-center gap-1">
                                <div className="h-1 w-1 rounded-full bg-yellow-500"></div>
                                <span className="text-[8px] text-gray-600 dark:text-gray-400 mr-1">Pending:</span>
                                <span className="text-[9px] font-semibold text-yellow-700 dark:text-yellow-400">
                                    ৳{stats.pending.income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                                <span className="text-[8px] text-gray-400">/</span>
                                <span className="text-[9px] font-semibold text-yellow-700 dark:text-yellow-400">
                                    ৳{stats.pending.expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                            </div>
                        )}

                        {/* Cancelled */}
                        {(stats.cancelled.income > 0 || stats.cancelled.expense > 0) && (
                            <div className="flex items-center gap-1">
                                <div className="h-1 w-1 rounded-full bg-gray-500"></div>
                                <span className="text-[8px] text-gray-600 dark:text-gray-400 mr-1">Cancelled:</span>
                                <span className="text-[9px] font-semibold text-gray-600 dark:text-gray-400">
                                    ৳{stats.cancelled.income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                                <span className="text-[8px] text-gray-400">/</span>
                                <span className="text-[9px] font-semibold text-gray-600 dark:text-gray-400">
                                    ৳{stats.cancelled.expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ✅ DESKTOP: Your Original 3-Column Layout (≥ 768px) */}
            <div className="hidden md:block">
                <div className="grid grid-cols-3 gap-2">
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
                            <div className="h-2 w-2 rounded-full bg-emerald-500"></div>
                            <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                Total (All Status)
                            </h3>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <StatCard
                                label="Income"
                                value={stats.total.income}
                                bgColor="bg-emerald-50 dark:bg-emerald-950/20"
                                textColor="text-emerald-800 dark:text-emerald-300"
                                isBold
                            />
                            <StatCard
                                label="Expense"
                                value={stats.total.expense}
                                bgColor="bg-rose-50 dark:bg-rose-950/20"
                                textColor="text-rose-700 dark:text-rose-400"
                                isBold
                            />
                            <StatCard
                                label="Net"
                                value={stats.total.net}
                                bgColor="bg-emerald-50 dark:bg-emerald-950/20"
                                textColor={stats.total.net >= 0 ? "text-emerald-800 dark:text-emerald-300" : "text-rose-700 dark:text-rose-400"}
                                isBold
                            />
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
}

// Desktop Helper Component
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
