// resources/js/pages/wallets/Account/Activity/Body.jsx
// VERSION: 3.0 - Two Tabs: Balance Chart & Records
// LAST UPDATED: 2025-01-17

import { useState } from 'react';
import { TrendingUp, Receipt } from 'lucide-react';
import BalanceChart from './BalanceChart';
import RecordsList from '@/pages/wallets/Records/components/Records/RecordsList';

export default function Body({ account, records, stats, monthlyTrend }) {
    const [activeTab, setActiveTab] = useState('balance');

    return (
        <div className="bg-white dark:bg-gray-800">
            {/* ✅ Tab Navigation */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex">
                    <button
                        onClick={() => setActiveTab('balance')}
                        className={`flex items-center gap-2 border-b-2 px-6 py-4 text-sm font-semibold transition-all ${
                            activeTab === 'balance'
                                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                                : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                        }`}
                    >
                        <TrendingUp className="h-4 w-4" />
                        Balance
                    </button>
                    <button
                        onClick={() => setActiveTab('records')}
                        className={`flex items-center gap-2 border-b-2 px-6 py-4 text-sm font-semibold transition-all ${
                            activeTab === 'records'
                                ? 'border-blue-600 text-blue-600 dark:border-blue-400 dark:text-blue-400'
                                : 'border-transparent text-gray-600 hover:border-gray-300 hover:text-gray-900 dark:text-gray-400 dark:hover:text-gray-200'
                        }`}
                    >
                        <Receipt className="h-4 w-4" />
                        Records ({stats.transaction_count})
                    </button>
                </div>
            </div>

            {/* ✅ Tab Content */}
            <div className="p-4">
                {activeTab === 'balance' ? (
                    <BalanceChart
                        account={account}
                        stats={stats}
                        monthlyTrend={monthlyTrend}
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
