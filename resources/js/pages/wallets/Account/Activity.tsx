// resources/js/pages/wallets/Account/Activity.tsx
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: Activity.tsx
Version: v4.2.0
Last Updated: 2025-01-17

✅ Completed Features:
- localStorage date range integration
- Auto-refresh on mount with saved dates
- Removed date badge (moved to Header)
- Pass dateRange prop to Header
- Pass previousPeriod to Body
- Clean component structure

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Keep localStorage sync logic
- Pass all required props to Header and Body
- Maintain breadcrumb structure

DON'T:
- Re-add date badge here (it's in Header now)
- Remove auto-refresh logic
- Change STORAGE_KEY constant

📊 Version Bump Rules:
- Patch (x.x.1): Small prop changes
- Minor (x.2.0): Logic improvements (DONE)
- Major (5.0.0): Complete restructure

📜 Updates Log:
- v4.2.0 (2025-01-17): Added previousPeriod prop to Body
- v4.1.0 (2025-01-17): Removed date badge, passed dateRange to Header
- v4.0.0 (2025-01-17): Added localStorage DateRange Integration
========================================
*/

import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import Body from './Activity/Body';
import Header from './Activity/Header';
import Records from './Activity/Records';

const STORAGE_KEY = 'records_date_range';

interface ActivityProps {
    account: any;
    records: any;
    stats: any;
    dailyTrend: any[];
    monthlyTrend: any[];
    groupBy?: any;
    dateRange?: any;
    previousPeriod?: any;
}

export default function Activity({
    account,
    records,
    stats,
    dailyTrend = [],
    monthlyTrend = [],
    groupBy,
    dateRange,
    previousPeriod
}: ActivityProps) {
    const [isRefreshing, setIsRefreshing] = useState(false);

    const breadcrumbs = [
        { title: 'Accounts', href: route('account.index') },
        { title: account.name, href: `/account/activity/${account.slug}` },
    ];

    // Load date range from localStorage and refresh data
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);

        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                const currentStart = dateRange?.start_date;
                const currentEnd = dateRange?.end_date;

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
    }, []);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Account - ${account.name}`} />
            <div className="container mx-auto p-4">
                <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-700">
                    <Header account={account} dateRange={dateRange} />
                    <Records account={account} />
                    <Body
                        account={account}
                        records={records}
                        stats={stats}
                        dailyTrend={dailyTrend.map((item: any) => {
                            const dateObj = new Date(item.date);
                            const dayShort = dateObj.toLocaleDateString('en-US', { weekday: 'short' });
                            const dayNum = dateObj.getDate();
                            return { ...item, displayLabel: `${dayShort} ${dayNum}` }; // Mon 2, Tue 3 …
                        })}
                        monthlyTrend={monthlyTrend}
                        groupBy={groupBy}
                        previousPeriod={previousPeriod} // ✅ Pass to Body
                        isRefreshing={isRefreshing}
                    />
                </div>
            </div>
        </AppLayout>
    );
}
