// resources/js/pages/wallets/Account/Activity.tsx
// FIXED: Missing imports + onUpdate handler

import AppLayout from '@/layouts/app-layout';
import { Head, useForm } from '@inertiajs/react';
import Body from './Activity/Body';
import Header from './Activity/Header';
import Records from './Activity/Records';
import { accountIcons, type AccountType } from './Activity/accountIcons';

interface Account {
    id: number;
    account_type: AccountType;
    name: string;
    color?: string;
    currency?: string;
    amount: number;
    slug: string;
}

export default function Activity({ account }: { account: Account }) {
    const {
        data,
        setData,
        put,
        delete: destroy,
        processing,
    } = useForm({
        name: account.name,
        color: account.color || '#ab47bc',
        account_type: account.account_type,
        amount: account.amount,
        currency: account.currency || 'BDT',
        slug: account.slug,
    });

    const handleUpdate = () => {
        put(route('account.update', account.id), {
            onSuccess: () => {
                alert('Account updated successfully!');
            },
        });
    };

    const handleDelete = () => {
        if (confirm('Are you sure you want to delete this account?')) {
            destroy(route('account.destroy', account.id), {
                onSuccess: () => {
                    window.location.href = route('account.index');
                },
            });
        }
    };

    const breadcrumbs = [
        { title: 'Accounts', href: route('account.index') },
        { title: account.name, href: `/account/activity/${account.slug}` },
    ];

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={`Account - ${account.name}`} />
            <div className="container mx-auto p-4">
                <h1 className="mb-4 text-2xl font-bold text-gray-900 dark:text-white">{account.name}</h1>

                <div className="overflow-hidden rounded-lg bg-white shadow-sm dark:bg-gray-700">
                    <Header 
                        account={account} 
                        onDelete={handleDelete} 
                        onUpdate={handleUpdate} 
                        processing={processing} 
                    />
                    <Records account={account} />
                    <Body />
                </div>

                <div className="mt-4 rounded-lg bg-white p-6 shadow-sm dark:bg-gray-700">
                    <h2 className="text-xl font-bold">Transaction History</h2>
                    <p className="mt-2 text-sm text-gray-500">Coming soon...</p>
                </div>
            </div>
        </AppLayout>
    );
}