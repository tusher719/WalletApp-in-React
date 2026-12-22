// resources/js/pages/wallets/Account/Index.tsx
// VERSION: 3.0 - Unified Layout & Single Color Palette

import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import MainContent from './MainContent';
import Sidebar from './Sidebar';

const breadcrumbs = [{ title: 'Accounts', href: '/account/index' }];

export default function AccountIndex({ accounts, showArchived = false }: { accounts: any[]; showArchived?: boolean }) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={showArchived ? 'Archived Accounts' : 'Accounts'} />
            <div className="space-y-4">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
                            {showArchived ? 'Archived Accounts' : 'Accounts'}
                        </h1>
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">
                            Manage all your financial accounts, balances, and institutions
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
                    <Sidebar showArchived={showArchived} />
                    <MainContent accounts={accounts} showArchived={showArchived} />
                </div>
            </div>
        </AppLayout>
    );
}
