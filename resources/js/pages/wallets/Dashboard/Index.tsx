import '../../../../css/dashboard.css';
import type { DateRangeOutput } from '@/components/DateRangePicker/index';
import DateRangePicker from '@/components/DateRangePicker/index';
import { useTransactionModal } from '@/contexts/TransactionModalContext';
import AuthenticatedLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import React from 'react';
import { Button } from '@/components/ui/button';
import AccountsGrid from './AccountsGrid';
import BudgetGrid from './BudgetGrid';
import CategorySpendingChart from './CategorySpendingChart';
import ComparisonChart from './ComparisonChart';
import RecentActivity from './RecentActivity';
import SpendingChart from './SpendingChart';
import SummaryCards from './SummaryCards';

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

    // Handle DateRangePicker change
    const handleDateRangeChange = (range: DateRangeOutput) => {
        if (!range.start_date || !range.end_date) {
            return;
        }

        // Navigate to dashboard with new date range
        router.get(
            '/dashboard',
            {
                start_date: range.start_date,
                end_date: range.end_date,
            },
            {
                preserveState: false,
                preserveScroll: false,
            },
        );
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
        <AuthenticatedLayout user={auth.user} breadcrumbs={[{ title: 'Dashboard', href: '/dashboard' }]}>
            <Head title="Dashboard" />

            <div className="dashboard-view space-y-5 pb-6">
                {/* Header with Date Picker & Add Transaction Button */}
                <div className="dashboard-toolbar flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-neutral-900 dark:text-white">Dashboard</h1>
                        <p className="mt-0.5 text-xs text-neutral-500 dark:text-neutral-400">
                            Financial overview &middot; {dateRange?.label || 'Current Period'}
                        </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="dashboard-actions flex flex-wrap items-center gap-2 sm:gap-3">
                        {/* Date Picker */}
                        {dateRange && (
                            <DateRangePicker value={dateRangeValue} onChange={handleDateRangeChange} placeholder="Select date range" />
                        )}

                        {/* Add Transaction Button */}
                        <Button
                            onClick={() => openModal()}
                            className="gap-2 shadow-xs cursor-pointer font-semibold"
                        >
                            <Plus className="h-4 w-4" />
                            <span className="hidden sm:inline">Add Transaction</span>
                            <span className="sm:hidden">Add</span>
                        </Button>
                    </div>
                </div>

                {/* Loading State */}
                {!summary || !dateRange ? (
                    <div className="flex h-64 items-center justify-center">
                        <div className="text-center">
                            <div className="inline-block h-8 w-8 animate-spin rounded-full border-b-2 border-emerald-600"></div>
                            <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">Loading dashboard...</p>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Summary Cards */}
                        <SummaryCards summary={summary} accountCount={accounts?.length || 0} />

                        {/* Main Charts Row */}
                        <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-[minmax(0,2fr)_minmax(280px,1fr)]">
                            {/* Spending Chart - Takes 2 columns */}
                            <div className="min-w-0">
                                {trendData && trendData.length > 0 ? (
                                    <SpendingChart trendData={trendData} selectedPeriod={period} dateRange={dateRange} />
                                ) : (
                                    <div className="rounded-xl border border-neutral-200/80 bg-white p-8 text-center shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
                                        <p className="text-sm text-neutral-500 dark:text-neutral-400">No spending data available for this range</p>
                                    </div>
                                )}
                            </div>

                            {/* Budget Grid - Takes 1 column */}
                            <div className="min-w-0">
                                <BudgetGrid budgets={budgets || []} />
                            </div>
                        </div>



                        {/* Category Spending & Recent Activity Row */}
                        <div className="grid grid-cols-1 items-stretch gap-5 xl:grid-cols-2">
                            {/* Category Spending Chart */}
                            <CategorySpendingChart
                                topCategories={topCategories || []}
                                totalExpense={summary.current_expense}
                                totalIncome={summary.current_income}
                            />

                            {/* Recent Activity (Transactions + Categories) */}
                            <RecentActivity recentTransactions={recentTransactions || []} topCategories={topCategories || []} />
                        </div>

                        {/* Accounts Grid - Full Width with populated recentTransactions */}
                        <AccountsGrid accounts={accounts || []} />

                        {comparison && <ComparisonChart comparison={comparison} dateRange={dateRange} />}
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
