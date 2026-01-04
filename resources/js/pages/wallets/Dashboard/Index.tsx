import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import { ConfigProvider, theme } from 'antd';
import { Plus } from 'lucide-react';
import { useTransactionModal } from '@/contexts/TransactionModalContext';
import AuthenticatedLayout from '@/layouts/app-layout';
import SummaryCards from './SummaryCards';
import SpendingChart from './SpendingChart';
import ComparisonChart from './ComparisonChart';
import BudgetGrid from './BudgetGrid';
import RecentActivity from './RecentActivity';
import AccountsGrid from './AccountsGrid';
import CategorySpendingChart from './CategorySpendingChart';
import DateRangePicker from '@/components/DateRangePicker/index';
import type { DateRangeOutput } from '@/components/DateRangePicker/index';

interface Props {
    auth: any;
    summary: {
        total_balance: number;
        current_income: number;
        current_expense: number;
        current_savings: number;
        income_change: number;
        expense_change: number;
        savings_change: number;
        total_transactions: number;
        avg_daily_expense: number;
    };
    comparison: {
        current: any;
        previous: any;
        year_ago: any;
    };
    period: string;
    dateRange: {
        start: string;
        end: string;
        label: string;
    };
    accounts: any[];
    trendData: any[];
    recentTransactions: any[];
    topCategories: any[];
    budgets: any[];
}

export default function DashboardIndex({
    auth,
    summary = {
        total_balance: 0,
        current_income: 0,
        current_expense: 0,
        current_savings: 0,
        income_change: 0,
        expense_change: 0,
        savings_change: 0,
        total_transactions: 0,
        avg_daily_expense: 0,
    },
    comparison = { current: {}, previous: {}, year_ago: {} },
    period = 'this_month',
    dateRange = { start: '', end: '', label: 'This Month' },
    accounts = [],
    trendData = [],
    recentTransactions = [],
    topCategories = [],
    budgets = [],
}: Props) {
    const { openModal } = useTransactionModal();

    const [isDarkMode, setIsDarkMode] = useState(() => {
        if (typeof window !== 'undefined') {
            return document.documentElement.classList.contains('dark');
        }
        return false;
    });

    // Watch for dark mode changes
    React.useEffect(() => {
        const observer = new MutationObserver((mutations) => {
            mutations.forEach((mutation) => {
                if (mutation.attributeName === 'class') {
                    setIsDarkMode(document.documentElement.classList.contains('dark'));
                }
            });
        });

        observer.observe(document.documentElement, {
            attributes: true,
            attributeFilter: ['class']
        });

        return () => observer.disconnect();
    }, []);

    // Debug: Log props on mount
    React.useEffect(() => {
        console.log('Dashboard Props:', {
            period,
            dateRange,
            trendDataLength: trendData?.length,
            summaryKeys: Object.keys(summary || {}),
            accountsCount: accounts?.length,
            comparison,
        });
    }, []);

    // Handle DateRangePicker change
    const handleDateRangeChange = (range: DateRangeOutput) => {
        console.log('Date range changed:', range);

        if (!range.start_date || !range.end_date) {
            return;
        }

        // Navigate to dashboard with new date range
        router.get('/dashboard', {
            start_date: range.start_date,
            end_date: range.end_date,
        }, {
            preserveState: false,
            preserveScroll: false,
        });
    };

    // Convert backend dateRange to DateRangePicker format
    const dateRangeValue = React.useMemo(() => {
        if (dateRange?.start && dateRange?.end) {
            return {
                from: new Date(dateRange.start),
                to: new Date(dateRange.end),
            };
        }
        return undefined;
    }, [dateRange]);

    return (
        <ConfigProvider
            theme={{
                algorithm: isDarkMode ? theme.darkAlgorithm : theme.defaultAlgorithm,
                token: {
                    colorPrimary: '#6366f1',
                    borderRadius: 8,
                },
            }}
        >
            <AuthenticatedLayout user={auth.user}>
                <Head title="Dashboard" />

                <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                    <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4">

                        {/* ✅ UPDATED: Header with Date Picker & Add Transaction Button */}
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                                <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                                    Financial overview and insights
                                </p>
                            </div>

                            {/* ✅ NEW: Action Buttons */}
                            <div className="flex items-center justify-between gap-2 sm:gap-3">
                                {/* Date Picker */}
                                {dateRange && (
                                    <DateRangePicker
                                        value={dateRangeValue}
                                        onChange={handleDateRangeChange}
                                        placeholder="Select date range"
                                    />
                                )}

                                {/* Add Transaction Button */}
                                <button
                                    onClick={() => openModal()}
                                    className="h-10 px-4 sm:px-5 bg-gradient-to-r from-emerald-600 to-green-600 dark:from-emerald-500 dark:to-green-500 text-white rounded-lg font-semibold text-sm flex items-center justify-center gap-2 hover:from-emerald-700 hover:to-green-700 dark:hover:from-emerald-600 dark:hover:to-green-600 shadow-lg shadow-emerald-900/20 dark:shadow-emerald-500/20 transition-all hover:scale-105"
                                >
                                    <Plus className="h-4 w-4" />
                                    <span className="hidden sm:inline">Add Transaction</span>
                                    <span className="sm:hidden">Add</span>
                                </button>
                            </div>
                        </div>

                        {/* Loading State */}
                        {!summary || !dateRange ? (
                            <div className="flex items-center justify-center h-64">
                                <div className="text-center">
                                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
                                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">Loading dashboard...</p>
                                </div>
                            </div>
                        ) : (
                            <>
                                {/* Summary Cards */}
                                <SummaryCards
                                    summary={summary}
                                    accountCount={accounts?.length || 0}
                                />

                                {/* Main Charts Row */}
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                                    {/* Spending Chart - Takes 2 columns */}
                                    <div className="lg:col-span-2">
                                        {trendData && trendData.length > 0 ? (
                                            <SpendingChart
                                                trendData={trendData}
                                                selectedPeriod={period}
                                                dateRange={dateRange}
                                            />
                                        ) : (
                                            <div className="bg-white dark:bg-gray-800 rounded-xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                                                <p className="text-center text-gray-500 dark:text-gray-400">No spending data available</p>
                                            </div>
                                        )}
                                    </div>

                                    {/* Budget Grid - Takes 1 column */}
                                    <div className="lg:col-span-1">
                                        <BudgetGrid budgets={budgets || []} />
                                    </div>
                                </div>

                                {/* Comparison Chart - Full Width */}
                                {comparison && (
                                    <ComparisonChart
                                        comparison={comparison}
                                        dateRange={dateRange}
                                    />
                                )}

                                {/* Category Spending & Recent Activity Row */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                    {/* Category Spending Chart */}
                                    <CategorySpendingChart
                                        topCategories={topCategories || []}
                                        totalExpense={summary.current_expense}
                                        totalIncome={summary.current_income}
                                    />

                                    {/* Recent Activity (Transactions + Categories) */}
                                    <RecentActivity
                                        recentTransactions={recentTransactions || []}
                                        topCategories={topCategories || []}
                                    />
                                </div>

                                {/* Accounts Grid - Full Width */}
                                <AccountsGrid accounts={accounts || []} />
                            </>
                        )}
                    </div>
                </div>
            </AuthenticatedLayout>
        </ConfigProvider>
    );
}
