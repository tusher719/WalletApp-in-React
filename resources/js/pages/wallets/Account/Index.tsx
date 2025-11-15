// resources/js/pages/wallets/Account/Index.jsx
// VERSION: 2.0 - Added Archive support
// LAST UPDATED: 2025-01-16

import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import Header from './Header';
import MainContent from './MainContent';
import Sidebar from './Sidebar';

const breadcrumbs = [{ title: 'Accounts', href: '/account/index' }];

export default function AccountIndex({ accounts, showArchived = false }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={showArchived ? 'Archived Accounts' : 'Accounts'} />
            <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-indigo-50/30 to-purple-50/30 dark:from-neutral-950 dark:via-indigo-950/50 dark:to-purple-950/50">
                {/* Animated Background */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-blob absolute top-0 -left-4 h-64 w-64 rounded-full bg-indigo-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-500 dark:opacity-30"></div>
                    <div className="animate-blob animation-delay-2000 absolute top-1/3 right-0 h-64 w-64 rounded-full bg-purple-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-500 dark:opacity-30"></div>
                    <div className="animate-blob animation-delay-4000 absolute bottom-0 left-20 h-64 w-64 rounded-full bg-pink-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-pink-500 dark:opacity-30"></div>
                </div>
                <Header />
                <div className="grid grid-cols-5 gap-4 p-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-5 lg:grid-rows-1">
                    <Sidebar showArchived={showArchived} />
                    <MainContent accounts={accounts} showArchived={showArchived} />
                </div>
            </div>
        </AppLayout>
    );
}
