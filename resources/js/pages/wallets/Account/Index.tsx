import AppLayout from '@/layouts/app-layout';
import { Head } from '@inertiajs/react';
import Header from './Header';
import MainContent from './MainContent';
import Sidebar from './Sidebar';

const breadcrumbs = [{ title: 'Accounts', href: '/account/index' }];

interface Account {
    id: number;
    name: string;
}

interface AccountIndexProps {
    accounts: Account[];
}

export default function AccountIndex({ accounts }: AccountIndexProps) {
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Accounts" />
            <Header />
            <div className="grid grid-cols-5 gap-4 p-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-5 lg:grid-rows-1">
                <Sidebar />
                <MainContent accounts={accounts} />
            </div>
        </AppLayout>
    );
}
