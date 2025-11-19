// resources/js/pages/wallets/Account/Activity.tsx
// VERSION: 4.0 - Added localStorage DateRange Integration
// LAST UPDATED: 2025-01-17
// FEATURES: Auto-loads date range from Records page via localStorage

import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Body from './Activity/Body';
import Header from './Activity/Header';
import Records from './Activity/Records';

const STORAGE_KEY = 'records_date_range';

export default function Activity({ account, records, stats, dailyTrend, monthlyTrend, groupBy, dateRange }) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const breadcrumbs = [
        { title: 'Accounts', href: route('account.index') },
        { title: account.name, href: `/account/activity/${account.slug}` },
    ];

    // ✅ Load date range from localStorage and refresh data
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            try {
                const parsed = JSON.parse(saved);

                // Check if current page already has these dates
                const currentStart = dateRange?.start_date;
                const currentEnd = dateRange?.end_date;

                // If dates are different, refresh with new dates
                if (parsed.start_date && parsed.end_date) {
                    if (currentStart !== parsed.start_date || currentEnd !== parsed.end_date) {
                        setIsRefreshing(true);

                        router.get(
                            route('account.activity', account.slug),
                            {
                                start_date: parsed.start_date,
                                end_date: parsed.end_date
                            },
                            {
                                preserveState: true,
                                preserveScroll: true,
                                onFinish: () => setIsRefreshing(false)
                            }
                        );
                    }
                }
            } catch (error) {
                console.error('Failed to parse saved date range:', error);
            }
        }
    }, []); // Only run on mount

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Account - ${account.name}`} />
            <div className="container mx-auto p-4">
                {/* ✅ Date Range Badge */}
                {dateRange?.start_date && dateRange?.end_date && (
                    <div className="mb-4 flex items-center justify-center gap-2 rounded-lg bg-blue-50 p-3 dark:bg-blue-900/20">
                        <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                            📅 Showing data from
                        </span>
                        <span className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                            {new Date(dateRange.start_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </span>
                        <span className="text-sm text-blue-600 dark:text-blue-400">to</span>
                        <span className="rounded bg-blue-600 px-2 py-1 text-xs font-bold text-white">
                            {new Date(dateRange.end_date).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric'
                            })}
                        </span>
                    </div>
                )}

                <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-700">
                    <Header account={account} />
                    <Records account={account} />
                    <Body
                        account={account}
                        records={records}
                        stats={stats}
                        dailyTrend={dailyTrend}
                        monthlyTrend={monthlyTrend}
                        groupBy={groupBy}
                        isRefreshing={isRefreshing}
                    />
                </div>
            </div>
        </AppLayout>
    );
}

/*
========================================
📝 PROJECT MEMORY - Activity Page
========================================

Status (Short):
- ✅ localStorage Integration: Done
- ✅ Auto Date Range Load: Done
- ✅ Date Range Badge Display: Done
- ✅ Chart Refresh on Mount: Done

Current Features:
1. ✅ Loads saved date range from Records page (localStorage)
2. ✅ Auto-refreshes data with correct dates on page load
3. ✅ Shows date range badge at top
4. ✅ Prevents unnecessary reloads if dates match

Backend Integration:
- ✅ Receives: account, records, stats, dailyTrend, monthlyTrend, groupBy, dateRange
- ✅ Uses groupBy to determine daily vs monthly display

Next Steps:
- ❌ Add manual date picker in Activity page (Optional)
- ❌ Add "Reset to All Time" button (Optional)

Instructions for AI:
1. This file handles localStorage date sync with Records page
2. Chart component (Body/BalanceChart) handles the actual visualization
3. Keep date logic here, display logic in chart components
4. If adding features, update this comment section
*/
