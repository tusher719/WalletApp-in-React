// resources/js/pages/wallets/Account/Activity/Body.tsx
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: Activity/Body.tsx
Version: v4.1.0
Last Updated: 2025-01-17

✅ Completed Features:
- Tab navigation (Balance Chart / Records)
- Pass previousPeriod to BalanceChart
- Dynamic grouping support (daily/monthly)
- Loading state indicator
- Clean tab switching

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Pass all required props to BalanceChart
- Keep tab state management simple
- Show loading indicator when refreshing

DON'T:
- Remove previousPeriod prop
- Change tab structure
- Modify only: ['records', 'stats', 'dailyTrend', 'monthlyTrend'] in router calls

📊 Version Bump Rules:
- Patch (x.x.1): Style tweaks
- Minor (x.1.0): New prop passed
- Major (5.0.0): Complete restructure

📜 Updates Log:
- v4.1.0 (2025-01-17): Added previousPeriod prop to BalanceChart
- v4.0.0 (2025-01-17): Dynamic Daily/Monthly Grouping
- v3.0.0 (Initial): Two tabs with Balance Chart & Records
========================================
*/

import { useState } from 'react';
import { TrendingUp, Receipt } from 'lucide-react';
import BalanceChart from './BalanceChart';
import RecordsList from '@/pages/wallets/Records/components/Records/RecordsList';

interface BodyProps {
    account: any;
    records: any;
    stats: any;
    dailyTrend: any[];
    monthlyTrend: any[];
    groupBy?: string;
    previousPeriod?: any;
    isRefreshing?: boolean;
}

export default function Body({
    account,
    records,
    stats,
    dailyTrend,
    monthlyTrend,
    groupBy = 'monthly',
    previousPeriod,
    isRefreshing
}: BodyProps) {
    const [activeTab, setActiveTab] = useState('balance');

    return (
        <div className="bg-white dark:bg-gray-900">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200 dark:border-gray-800">
                <div className="flex">
                    <button
                        onClick={() => setActiveTab('balance')}
                        className={`flex items-center gap-2 border-b-2 px-6 py-4 text-sm font-semibold transition-all ${
                            activeTab === 'balance'
                                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                                : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                        }`}
                    >
                        <TrendingUp className="h-4 w-4" />
                        Balance Chart
                        {isRefreshing && (
                            <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                        )}
                    </button>
                    <button
                        onClick={() => setActiveTab('records')}
                        className={`flex items-center gap-2 border-b-2 px-6 py-4 text-sm font-semibold transition-all ${
                            activeTab === 'records'
                                ? 'border-emerald-600 text-emerald-600 dark:border-emerald-400 dark:text-emerald-400'
                                : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                        }`}
                    >
                        <Receipt className="h-4 w-4" />
                        Records ({stats.transaction_count})
                    </button>
                </div>
            </div>

            {/* Tab Content */}
            <div className="p-4">
                {activeTab === 'balance' ? (
                    <BalanceChart
                        account={account}
                        stats={stats}
                        dailyTrend={dailyTrend || []}
                        monthlyTrend={monthlyTrend || []}
                        groupBy={groupBy}
                        previousPeriod={previousPeriod} // ✅ Pass to chart
                    />
                ) : (
                    <RecordsList
                        records={records}
                        isLoading={false}
                        accountFilter={account.id}
                        showAccountName={false}
                    />
                )}
            </div>
        </div>
    );
}
