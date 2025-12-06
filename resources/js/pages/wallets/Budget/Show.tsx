// resources/js/pages/wallets/Budget/Show.tsx
import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import { BudgetHeader } from './Components/Budget/BudgetHeader';
import { BudgetProgress } from './Components/Budget/BudgetProgress';
import { BudgetTabs } from './Components/Budget/BudgetTabs';
import { DailySpendingChart } from './Components/Budget/DailySpendingChart';
import { PeriodStatsCards } from './Components/Budget/PeriodStatsCards';
import { BreakdownTab } from './Components/Budget/BreakdownTab';
import { RecentTransactions } from './Components/Budget/RecentTransactions';
import { Budget, Transaction, BreakdownItem, PeriodStats, DailySpendingItem } from './Components/Budget/types';
import { getChartDataUpToToday } from './Components/Budget/utils';

interface Props {
    auth: any;
    budget: Budget;
    transactions: Transaction[];
    dailySpending: DailySpendingItem[];
    categoryBreakdown: BreakdownItem[];
    subcategoryBreakdown: BreakdownItem[];
    tagBreakdown: BreakdownItem[];
    accountBreakdown: BreakdownItem[];
    periodStats: PeriodStats;
}

export default function Show({
    auth,
    budget,
    transactions = [],
    dailySpending = [],
    categoryBreakdown = [],
    subcategoryBreakdown = [],
    tagBreakdown = [],
    accountBreakdown = [],
    periodStats
}: Props) {
    const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'subcategories' | 'tags' | 'accounts'>('overview');

    const chartData = getChartDataUpToToday(dailySpending);

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={`Budget: ${budget.name}`} />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                <BudgetHeader budget={budget} />

                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <BudgetProgress budget={budget} periodStats={periodStats} />
                    </div>
                </div>

                <BudgetTabs
                    activeTab={activeTab}
                    setActiveTab={setActiveTab}
                    categoryCount={categoryBreakdown.length}
                    subcategoryCount={subcategoryBreakdown.length}
                    tagCount={tagBreakdown.length}
                    accountCount={accountBreakdown.length}
                />

                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    {activeTab === 'overview' && (
                        <div className="space-y-4">
                            <DailySpendingChart
                                chartData={chartData}
                                periodStats={periodStats}
                                budget={budget}
                            />
                            <PeriodStatsCards periodStats={periodStats} />
                        </div>
                    )}

                    {activeTab === 'categories' && (
                        <BreakdownTab title="Category Breakdown" data={categoryBreakdown} />
                    )}

                    {activeTab === 'subcategories' && (
                        <BreakdownTab title="Subcategory Breakdown" data={subcategoryBreakdown} />
                    )}

                    {activeTab === 'tags' && (
                        <BreakdownTab title="Tag Breakdown" data={tagBreakdown} />
                    )}

                    {activeTab === 'accounts' && (
                        <BreakdownTab title="Account Breakdown" data={accountBreakdown} />
                    )}

                    <RecentTransactions transactions={transactions} />
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
