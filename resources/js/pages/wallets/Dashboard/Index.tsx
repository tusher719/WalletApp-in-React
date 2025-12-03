import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import SummaryCards from './SummaryCards';
import SpendingChart from './SpendingChart';
import ComparisonChart from './ComparisonChart';
import BudgetGrid from './BudgetGrid';
import RecentActivity from './RecentActivity';
import AccountsGrid from './AccountsGrid';
import CategorySpendingChart from './CategorySpendingChart';
import DashboardDatePicker from './DashboardDatePicker';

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
    const [selectedPeriod, setSelectedPeriod] = useState(period);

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

    const handlePeriodChange = (newPeriod: string) => {
        console.log('Period changing to:', newPeriod);
        setSelectedPeriod(newPeriod);
        router.get('/dashboard', { period: newPeriod }, {
            preserveState: false,
            preserveScroll: false,
        });
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title="Dashboard" />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-4 space-y-4">

                    {/* Header with Date Picker */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                            <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                                Financial overview and insights
                            </p>
                        </div>
                        {dateRange && (
                            <DashboardDatePicker
                                selectedPeriod={selectedPeriod}
                                dateRange={dateRange}
                                onPeriodChange={handlePeriodChange}
                            />
                        )}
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
                                            selectedPeriod={selectedPeriod}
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
    );
}
