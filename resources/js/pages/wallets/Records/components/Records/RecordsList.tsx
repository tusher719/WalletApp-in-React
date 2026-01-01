// resources/js/pages/wallets/Records/Components/Records/RecordsList.tsx
// VERSION: 9.0 - PHASE 1: Responsive + Complete Dark Mode (Design Maintained)

import { Card } from '@/components/ui/card';
import { ArrowDown, ArrowUp, Calendar, Minus, TrendingDown, TrendingUp, Wallet } from 'lucide-react';
import { memo } from 'react';
import RecordsListSkeleton from '../Skeletons/RecordsListSkeleton';
import RecordCard from './RecordCard';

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
    transaction_time: string;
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
    selectedRecords?: number[];
    onSelectRecord?: (id: number) => void;
    onEdit?: (record: Record) => void;
    onShow?: (record: Record) => void;
    onDelete?: (id: number) => void;
}

// ✅ RESPONSIVE: Percentage Badge Component with better mobile sizing
const PercentageBadge = memo(({ current, previous, type }: { current: number; previous: number; type: 'income' | 'expense' | 'net' }) => {
    if (previous === 0) {
        return (
            <div className="flex items-center gap-0.5">
                <Minus className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                <span className="text-[8px] font-medium sm:text-[9px]">N/A</span>
            </div>
        );
    }

    const change = ((current - previous) / previous) * 100;
    const isPositive = change > 0;
    const isNegative = change < 0;
    const isGood = type === 'expense' ? isNegative : isPositive;

    if (Math.abs(change) < 0.01) {
        return (
            <div className="flex items-center gap-0.5 opacity-70">
                <Minus className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
                <span className="text-[8px] font-medium sm:text-[9px]">0%</span>
            </div>
        );
    }

    return (
        <div className={`flex items-center gap-0.5 ${isGood ? 'opacity-100' : 'opacity-70'}`}>
            {isPositive ? <ArrowUp className="h-2 w-2 sm:h-2.5 sm:w-2.5" /> : <ArrowDown className="h-2 w-2 sm:h-2.5 sm:w-2.5" />}
            <span className="text-[8px] font-bold sm:text-[9px]">{Math.abs(change).toFixed(0)}%</span>
        </div>
    );
});

PercentageBadge.displayName = 'PercentageBadge';

function RecordsList({ records, isLoading, selectedRecords = [], onSelectRecord, onEdit = () => {}, onShow = () => {}, onDelete = () => {} }: Props) {
    // Loading state
    if (isLoading) {
        return <RecordsListSkeleton count={10} />;
    }

    // ✅ IMPROVED: Empty state with better dark mode
    if (!records?.data || records.data.length === 0) {
        return (
            <div className="flex h-full items-center justify-center px-4">
                <Card className="border-gray-200 bg-white p-6 text-center sm:p-8 dark:border-gray-700 dark:bg-gray-800">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 sm:h-20 sm:w-20 dark:bg-gray-700">
                        <Calendar className="h-8 w-8 text-gray-400 sm:h-10 sm:w-10 dark:text-gray-500" />
                    </div>
                    <h3 className="mb-2 text-base font-semibold text-gray-900 sm:text-lg dark:text-white">No transactions found</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Try adjusting your filters or create your first transaction</p>
                </Card>
            </div>
        );
    }

    // Group records by date
    const groupedRecords = records.data.reduce(
        (acc, record) => {
            const date = record.transaction_date;
            if (!acc[date]) acc[date] = [];
            acc[date].push(record);
            return acc;
        },
        {} as Record<string, Record[]>,
    );

    // Calculate daily stats
    const calculateDayStats = (dayRecords: Record[]) => {
        const completed = dayRecords.filter((r) => r.status === 'completed');
        const income = completed.filter((r) => r.type === 'income').reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        const expense = completed.filter((r) => r.type === 'expense').reduce((sum, r) => sum + (Number(r.amount) || 0), 0);
        return { income, expense, net: income - expense };
    };

    // Calculate stats for all dates
    const allDatesStats = Object.entries(groupedRecords).reduce(
        (acc, [date, dateRecords]) => {
            acc[date] = calculateDayStats(dateRecords);
            return acc;
        },
        {} as Record<string, { income: number; expense: number; net: number }>,
    );

    // Get previous day's stats
    const getPreviousDayStats = (currentDate: string) => {
        const sortedDates = Object.keys(allDatesStats).sort();
        const currentIndex = sortedDates.indexOf(currentDate);
        if (currentIndex > 0) {
            return allDatesStats[sortedDates[currentIndex - 1]];
        }
        return { income: 0, expense: 0, net: 0 };
    };

    return (
        <div className="h-full space-y-3 overflow-y-auto px-3 py-3 sm:space-y-4 sm:px-4 sm:py-4">
            {Object.entries(groupedRecords).map(([date, dateRecords]) => {
                const dayStats = calculateDayStats(dateRecords);
                const previousStats = getPreviousDayStats(date);
                const currentDate = new Date(date);
                const showYear = currentDate.getFullYear() !== new Date().getFullYear();

                return (
                    <div key={date} className="space-y-2">
                        {/* ✅ RESPONSIVE: Date Header with Stats */}
                        <Card className="overflow-hidden border-l-3 bg-gradient-to-r from-gray-50 to-white p-2 shadow-sm sm:p-2.5 dark:from-gray-800 dark:to-gray-900">
                            <div className="flex gap-2 sm:gap-3 lg:flex-row lg:items-center lg:justify-between">
                                {/* ✅ RESPONSIVE: Date Info Section */}
                                <div className="flex items-center gap-1 sm:gap-1">
                                    <div className="mr-2 h-6 w-1 rounded-sm bg-purple-500 dark:bg-purple-400"></div>
                                    <div className="relative flex-shrink-0">
                                        <div className="flex h-10 w-20 items-center justify-center rounded-sm px-2 sm:h-6 sm:w-20 sm:px-3">
                                            <p className="mr-1 text-base leading-none font-bold text-purple-700 sm:text-sm dark:text-purple-400">
                                                {currentDate.getDate()}
                                            </p>
                                            <p className="text-[9px] font-semibold text-purple-600 uppercase sm:text-sm dark:text-purple-500">
                                                {currentDate.toLocaleDateString('en-US', { month: 'short' })},
                                            </p>
                                            <p className="ml-1 text-[9px] font-semibold text-purple-600 uppercase sm:text-sm dark:text-purple-500">
                                                {currentDate.getFullYear()}
                                            </p>
                                        </div>
                                        {/* {showYear && (
                                            <div className="absolute -bottom-1 -right-1 flex h-4 sm:h-5 items-center rounded-full bg-amber-400 dark:bg-amber-500 px-1 sm:px-1.5 shadow-md">
                                                <p className="text-[8px] sm:text-[9px] font-bold text-amber-900 dark:text-amber-950">
                                                    {currentDate.getFullYear()}
                                                </p>
                                            </div>
                                        )} */}
                                    </div>

                                    <div className="flex min-w-0 flex-col">
                                        <div className="flex items-baseline gap-1.5 sm:gap-2">
                                            <p className="ml-1 truncate text-xs font-bold text-gray-900 sm:text-sm dark:text-white">
                                                ({currentDate.toLocaleDateString('en-US', { weekday: 'short' })})
                                            </p>
                                            <div className="flex h-4 min-w-[16px] flex-shrink-0 items-center justify-center rounded bg-purple-500 px-0.5 sm:h-4 dark:bg-purple-600">
                                                <p className="text-[8px] font-bold text-white sm:text-[10px]">{dateRecords.length}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* ✅ RESPONSIVE: Stats Badges */}
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                    {/* Income Badge */}
                                    {dayStats.income > 0 && (
                                        <div className="flex items-center gap-1.5 rounded-sm border border-green-200 bg-green-100 px-2 py-1 shadow-sm sm:gap-2 dark:border-green-800 dark:bg-green-900/30">
                                            <TrendingUp className="h-3 w-3 flex-shrink-0 text-green-600 sm:h-3.5 sm:w-3.5 dark:text-green-400" />
                                            <div className="flex items-center gap-0.5 sm:gap-1">
                                                <p className="text-[10px] leading-none font-bold text-green-700 sm:text-xs dark:text-green-400">
                                                    ৳{dayStats.income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                </p>
                                                <div className="flex items-center text-green-600 dark:text-green-500">
                                                    <PercentageBadge current={dayStats.income} previous={previousStats.income} type="income" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Expense Badge */}
                                    {dayStats.expense > 0 && (
                                        <div className="flex items-center gap-1.5 rounded-sm border border-red-200 bg-red-100 px-2 py-1 shadow-sm sm:gap-2 dark:border-red-800 dark:bg-red-900/30">
                                            <TrendingDown className="h-3 w-3 flex-shrink-0 text-red-600 sm:h-3.5 sm:w-3.5 dark:text-red-400" />
                                            <div className="flex items-center gap-0.5 sm:gap-1">
                                                <p className="text-[10px] leading-none font-bold text-red-700 sm:text-xs dark:text-red-400">
                                                    ৳{dayStats.expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                </p>
                                                <div className="flex items-center text-red-600 dark:text-red-500">
                                                    <PercentageBadge current={dayStats.expense} previous={previousStats.expense} type="expense" />
                                                </div>
                                            </div>
                                        </div>
                                    )}

                                    {/* Net Badge */}
                                    <div
                                        className={`flex items-center gap-1.5 rounded-sm border px-2 py-1 shadow-md sm:gap-2 ${
                                            dayStats.net >= 0
                                                ? 'border-blue-400 bg-gradient-to-r from-blue-500 to-cyan-500 dark:border-blue-500 dark:from-blue-600 dark:to-cyan-600'
                                                : 'border-orange-400 bg-gradient-to-r from-orange-500 to-red-500 dark:border-orange-500 dark:from-orange-600 dark:to-red-600'
                                        }`}
                                    >
                                        <Wallet className="h-3 w-3 flex-shrink-0 text-white sm:h-4 sm:w-4" />
                                        <div className="flex items-center gap-0.5 sm:gap-1">
                                            <p className="text-[10px] leading-none font-bold text-white sm:text-xs">
                                                {dayStats.net >= 0 ? '+' : ''}৳
                                                {Math.abs(dayStats.net).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                            </p>
                                            <div className="flex items-center text-white/90">
                                                <PercentageBadge current={dayStats.net} previous={previousStats.net} type="net" />
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        {/* ✅ RESPONSIVE: Records for this date */}
                        <div className="space-y-2 pl-1 sm:pl-2">
                            {dateRecords.map((record) => (
                                <RecordCard
                                    key={record.id}
                                    record={record}
                                    isSelected={selectedRecords.includes(record.id)}
                                    onSelect={onSelectRecord}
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

export default memo(RecordsList);
