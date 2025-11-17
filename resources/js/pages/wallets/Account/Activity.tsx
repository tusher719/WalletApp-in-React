// resources/js/pages/wallets/Account/Activity.jsx
// VERSION: 3.0 - Added records, stats, and monthlyTrend
// LAST UPDATED: 2025-01-17

import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import Body from './Activity/Body';
import Header from './Activity/Header';
import Records from './Activity/Records';

export default function Activity({ account, records, stats, monthlyTrend }) {
    const breadcrumbs = [
        { title: 'Accounts', href: route('account.index') },
        { title: account.name, href: `/account/activity/${account.slug}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Account - ${account.name}`} />
            <div className="container mx-auto p-4">
                <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-700">
                    <Header account={account} />
                    <Records account={account} />
                    <Body
                        account={account}
                        records={records}
                        stats={stats}
                        monthlyTrend={monthlyTrend}
                    />
                </div>
            </div>
        </AppLayout>
    );
}
