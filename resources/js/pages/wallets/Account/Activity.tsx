// resources/js/pages/wallets/Account/Activity.jsx
// VERSION: 2.0 - Simplified with updated Header
// LAST UPDATED: 2025-01-16

import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import Body from './Activity/Body';
import Header from './Activity/Header';
import Records from './Activity/Records';

export default function Activity({ account }) {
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
                    <Body />
                </div>

                <div className="mt-4 rounded-lg bg-white p-6 shadow-sm dark:bg-gray-700">
                    <h2 className="text-xl font-bold text-gray-900 dark:text-white">Transaction History</h2>
                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Coming soon...</p>
                </div>
            </div>
        </AppLayout>
    );
}
