// resources/js/pages/wallets/Records/Components/RecordsList.tsx
// VERSION: 6.0 - WITH PERCENTAGE COMPARISON
// LAST UPDATED: 2025-01-17
// FEATURE: Shows percentage change from previous day

import React from 'react';
import RecordCard from './RecordCard';
import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Wallet, ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
}

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    note?: string;
    status: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: any;
    tags: Tag[];
}

interface PaginatedRecords {
    data: Record[];
    total: number;
}

interface Props {
    records: PaginatedRecords;
    isLoading: boolean;
    onEdit?: (record: Record) => void;
    onShow?: (record: Record) => void;
    onDelete?: (id: number) => void;
    accountFilter?: number; // ✅ Optional: Filter by account ID
    showAccountName?: boolean; // ✅ Optional: Show/hide account name in cards
}

// Skeleton Loader
const RecordSkeleton = () => (
    <Card className="p-3">
        <div className="flex items-start gap-3">
            <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
            <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
    </Card>
);

// ✅ Percentage Badge Component
const PercentageBadge = ({ current, previous, type }: { current: number; previous: number; type: 'income' | 'expense' | 'net' }) => {
    if (previous === 0) {
        return (
            <div className="flex items-center gap-0.5">
                <Minus className="h-2.5 w-2.5" />
                <span className="text-[9px] font-medium">N/A</span>
            </div>
        );
    }

    const change = ((current - previous) / previous) * 100;
    const isPositive = change > 0;
    const isNegative = change < 0;

    // For expense, decrease is good
    const isGood = type === 'expense' ? isNegative : isPositive;

    if (Math.abs(change) < 0.01) {
        return (
            <div className="flex items-center gap-0.5 opacity-70">
                <Minus className="h-2.5 w-2.5" />
                <span className="text-[9px] font-medium">0%</span>
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-0.5 ${isGood ? 'opacity-100' : 'opacity-70'}`}>
            {isPositive ? (
                <ArrowUp className="h-2.5 w-2.5" />
            ) : (
                <ArrowDown className="h-2.5 w-2.5" />
            )}
            <span className="text-[9px] font-bold">
                {Math.abs(change).toFixed(0)}%
            </span>
        </div>
    );
};

export default function RecordsList({
    records,
    isLoading,
    onEdit = () => {},
    onShow = () => {},
    onDelete = () => {},
    accountFilter,
    showAccountName = true
}: Props) {
    // Loading state
    if (isLoading) {
        return (
            <div className="space-y-2">
                <RecordSkeleton />
                <RecordSkeleton />
                <RecordSkeleton />
            </div>
        );
    }

    // Empty state
    if (!records?.data || records.data.length === 0) {
        return (
            <Card className="p-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No transactions found</p>
            </Card>
        );
    }

    // Group records by date
    const groupedRecords = records.data.reduce((acc, record) => {
        const date = record.transaction_date;
        if (!acc[date]) acc[date] = [];
        acc[date].push(record);
        return acc;
    }, {} as Record<string, Record[]>);

    // Calculate daily stats
    const calculateDayStats = (dayRecords: Record[]) => {
        const completed = dayRecords.filter(r => r.status === 'completed');
        const income = completed
            .filter(r => r.type === 'income')
            .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        const expense = completed
            .filter(r => r.type === 'expense')
            .reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        return { income, expense, net: income - expense };
    };

    // ✅ Calculate stats for all dates (for comparison)
    const allDatesStats = Object.entries(groupedRecords).reduce((acc, [date, dateRecords]) => {
        acc[date] = calculateDayStats(dateRecords);
        return acc;
    }, {} as Record<string, { income: number; expense: number; net: number }>);

    // ✅ Get previous day's stats
    const getPreviousDayStats = (currentDate: string) => {
        const current = new Date(currentDate);
        const sortedDates = Object.keys(allDatesStats).sort();
        const currentIndex = sortedDates.indexOf(currentDate);

        if (currentIndex > 0) {
            return allDatesStats[sortedDates[currentIndex - 1]];
        }
        return { income: 0, expense: 0, net: 0 };
    };

    return (
        <div className="space-y-4">
            {Object.entries(groupedRecords).map(([date, dateRecords]) => {
                const dayStats = calculateDayStats(dateRecords);
                const previousStats = getPreviousDayStats(date);
                const currentDate = new Date(date);
                const showYear = currentDate.getFullYear() !== new Date().getFullYear();

                return (
                    <div key={date} className="space-y-2">
                        {/* ✨ Premium Date Header with Stats */}
                        <Card className="overflow-hidden border-l-4 border-l-purple-500 bg-gradient-to-r from-gray-50 to-white p-0 dark:from-gray-800 dark:to-gray-900">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                                {/* Date Info Section */}
                                <div className="flex items-center gap-3">
                                    {/* Date Box */}
                                    <div className="relative flex-shrink-0">
                                        <div className="flex h-8 w-8 flex-col items-center justify-center rounded-sm bg-purple-100 shadow-sm dark:bg-purple-900/30">
                                            <p className="text-sm font-bold leading-none text-purple-700 dark:text-purple-400">
                                                {currentDate.getDate()}
                                            </p>
                                            <p className="text-[10px] font-semibold uppercase text-purple-600 dark:text-purple-500">
                                                {currentDate.toLocaleDateString('en-US', { month: 'short' })}
                                            </p>
                                        </div>

                                        {/* Year Badge */}
                                        {showYear && (
                                            <div className="absolute -bottom-1 -right-1 flex h-5 items-center rounded-full bg-amber-400 px-1.5 shadow-md">
                                                <p className="text-[9px] font-bold text-amber-900">
                                                    {currentDate.getFullYear()}
                                                </p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Date Name + Transaction Count */}
                                    <div className="flex flex-col">
                                        <div className="flex items-baseline gap-2">
                                            <p className="text-sm font-bold text-gray-900 dark:text-white">
                                                {currentDate.toLocaleDateString('en-US', { weekday: 'long' })}
                                            </p>
                                            {/* Transaction Count Badge */}
                                            <div className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-purple-500 px-1.5">
                                                <p className="text-[10px] font-bold text-white">
                                                    {dateRecords.length}
                                                </p>
                                            </div>
                                        </div>
                                        {/* <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                            {dateRecords.length} transaction{dateRecords.length !== 1 ? 's' : ''}
                                        </p> */}
                                    </div>
                                </div>

                                {/* ✅ Stats Badges with Percentage */}
                                <div className="flex flex-wrap items-center gap-2">
                                    {/* Income Badge */}
                                    {dayStats.income > 0 && (
                                        <div className="flex items-center gap-2 rounded-sm bg-green-100 px-2 py-0.5 shadow-sm dark:bg-green-900/30">
                                            <TrendingUp className="h-3 w-3 text-green-600 dark:text-green-400" />
                                            <div className="flex flex-col">
                                                <p className="text-xs font-bold leading-none text-green-700 dark:text-green-400">
                                                    ৳{dayStats.income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                </p>
                                                <div className="mt-0.5 flex items-center text-green-600 dark:text-green-500">
                                                    <PercentageBadge
                                                        current={dayStats.income}
                                                        previous={previousStats.income}
                                                        type="income"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Expense Badge */}
                                    {dayStats.expense > 0 && (
                                        <div className="flex items-center gap-2 rounded-sm px-2 py-0.5 bg-red-100 shadow-sm dark:bg-red-900/30">
                                            <TrendingDown className="h-3 w-3 text-red-600 dark:text-red-400" />
                                            <div className="flex flex-col">
                                                <p className="text-xs font-bold leading-none text-red-700 dark:text-red-400">
                                                    ৳{dayStats.expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                </p>
                                                <div className="mt-0.5 flex items-center text-red-600 dark:text-red-500">
                                                    <PercentageBadge
                                                        current={dayStats.expense}
                                                        previous={previousStats.expense}
                                                        type="expense"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Net Balance Badge */}
                                    <div className={`flex items-center gap-2 rounded-sm px-2 py-0.5 shadow-md ${
                                        dayStats.net >= 0
                                            ? 'bg-gradient-to-r from-blue-500 to-cyan-500'
                                            : 'bg-gradient-to-r from-orange-500 to-red-500'
                                    }`}>
                                        <Wallet className="h-4 w-4 text-white" />
                                        <div className="flex flex-col">
                                            <p className="text-xs font-bold leading-none text-white">
                                                {dayStats.net >= 0 ? '+' : ''}৳{Math.abs(dayStats.net).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                            </p>
                                            <div className="mt-0.5 flex items-center text-white/90">
                                                <PercentageBadge
                                                    current={dayStats.net}
                                                    previous={previousStats.net}
                                                    type="net"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* Records for this date */}
                        <div className="space-y-2 pl-2">
                            {dateRecords.map((record) => (
                                <RecordCard
                                    key={record.id}
                                    record={record}
                                    onEdit={onEdit}
                                    onShow={onShow}
                                    onDelete={onDelete}
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
