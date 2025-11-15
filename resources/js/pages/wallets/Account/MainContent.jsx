// resources/js/Pages/wallets/Account/MainContent.jsx
// VERSION: 4.0 - Added Archive view support with permanent delete
// LAST UPDATED: 2025-01-16

import { Link, router } from '@inertiajs/react';
import { DollarSign, HandCoins, PiggyBank, Smartphone, TrendingUp, Wallet, Activity, Archive, Trash2, RotateCcw } from 'lucide-react';
import Swal from 'sweetalert2';

const accountIcons = {
    cash: DollarSign,
    bank: PiggyBank,
    card: Wallet,
    mobile: Smartphone,
    investment: TrendingUp,
    other: Wallet,
};

export default function MainContent({ accounts, showArchived }) {
    const handleRestore = (account, e) => {
        e.preventDefault();
        e.stopPropagation();

        Swal.fire({
            title: 'Restore Account?',
            html: `Restore <strong style="color: #10b981;">"${account.name}"</strong> from archive?`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, restore it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.put(route('account.update', account.slug), {
                    ...account,
                    status: 'active',
                }, {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: 'Restored!',
                            text: 'Account has been restored.',
                            timer: 2000,
                            showConfirmButton: false,
                            toast: true,
                            position: 'top-end',
                        });
                    },
                });
            }
        });
    };

    const handlePermanentDelete = (account, e) => {
        e.preventDefault();
        e.stopPropagation();

        Swal.fire({
            title: 'Permanent Delete?',
            html: `<div style="color: #ef4444; font-weight: bold; margin-bottom: 8px;">⚠️ WARNING ⚠️</div>
                   Delete <strong style="color: #ef4444;">"${account.name}"</strong> permanently?
                   <div style="font-size: 14px; color: #6b7280; margin-top: 8px;">This action CANNOT be undone!</div>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete forever!',
            cancelButtonText: 'Cancel',
            input: 'checkbox',
            inputPlaceholder: 'I understand this is permanent',
            inputValidator: (result) => {
                return !result && 'You must confirm to proceed!';
            }
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('account.destroy', account.slug), {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        Swal.fire({
                            icon: 'success',
                            title: 'Deleted Forever!',
                            text: 'Account has been permanently deleted.',
                            timer: 2000,
                            showConfirmButton: false,
                            toast: true,
                            position: 'top-end',
                        });
                    },
                    onError: (errors) => {
                        Swal.fire({
                            icon: 'error',
                            title: 'Failed!',
                            text: Object.values(errors).join(', '),
                            toast: true,
                            position: 'top-end',
                            timer: 3000,
                            showConfirmButton: false,
                        });
                    },
                });
            }
        });
    };

    return (
        <div className="col-span-4 row-span-1 rounded p-4 sm:col-span-2 md:col-span-2 lg:col-span-4 dark:bg-gray-800">
            <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {showArchived ? (
                        <span className="flex items-center gap-2">
                            <Archive className="h-5 w-5 text-purple-600" />
                            Archived Accounts
                        </span>
                    ) : (
                        'Accounts Overview'
                    )}
                </h2>
                {showArchived && (
                    <span className="rounded-full bg-purple-100 px-3 py-1 text-xs font-semibold text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                        {accounts.length} archived
                    </span>
                )}
            </div>

            {accounts.length > 0 ? (
                <ul className="grid gap-4">
                    {accounts.map((account) => {
                        const Icon = accountIcons[account.account_type] || Wallet;
                        return (
                            <li key={account.id} className={`group relative rounded-lg p-4 shadow-sm transition-all hover:shadow-md ${
                                showArchived
                                    ? 'bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-200 dark:border-purple-800'
                                    : 'bg-white dark:bg-gray-700 cursor-pointer'
                            }`}>
                                <Link
                                    href={showArchived ? '#' : `/account/activity/${account.slug}`}
                                    className={`block w-full ${showArchived ? 'pointer-events-none' : ''}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-3">
                                            <div
                                                className={`flex h-12 w-12 items-center justify-center rounded-lg border shadow-sm transition-transform ${
                                                    showArchived ? 'opacity-60' : 'group-hover:scale-105 border-gray-300 dark:border-gray-500'
                                                }`}
                                                style={{ backgroundColor: account.color || '#ab47bc' }}
                                            >
                                                <Icon className="h-6 w-6 text-white" />
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                                                    {account.name}
                                                    {showArchived && (
                                                        <span className="ml-2 text-xs text-purple-600 dark:text-purple-400">(Archived)</span>
                                                    )}
                                                </h3>
                                                <p className="text-sm text-gray-500 dark:text-gray-400">
                                                    {account.account_type}
                                                </p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="text-lg font-bold text-gray-900 dark:text-white">
                                                    <span className="text-sm text-gray-400">{account.currency || 'BDT'} </span>
                                                    {new Intl.NumberFormat('en-US').format(account.amount)}
                                                </p>
                                            </div>
                                            {!showArchived && (
                                                <Activity className="h-5 w-5 text-gray-400 transition-transform group-hover:translate-x-1" />
                                            )}
                                        </div>
                                    </div>
                                </Link>

                                {/* Archive Actions - Show only in archive view */}
                                {showArchived && (
                                    <div className="mt-3 flex gap-2 border-t border-purple-200 pt-3 dark:border-purple-800">
                                        <button
                                            onClick={(e) => handleRestore(account, e)}
                                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-green-600 bg-white px-4 py-2 text-sm font-semibold text-green-600 transition-all hover:bg-green-600 hover:text-white dark:bg-gray-800"
                                        >
                                            <RotateCcw className="h-4 w-4" />
                                            Restore
                                        </button>
                                        <button
                                            onClick={(e) => handlePermanentDelete(account, e)}
                                            className="flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-red-600 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-all hover:bg-red-600 hover:text-white dark:bg-gray-800"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                            Delete Forever
                                        </button>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <div className="text-center py-12">
                    {showArchived ? (
                        <>
                            <Archive className="mx-auto h-16 w-16 text-purple-400 dark:text-purple-500" />
                            <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No archived accounts</p>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Deleted accounts will appear here</p>
                        </>
                    ) : (
                        <>
                            <Wallet className="mx-auto h-16 w-16 text-gray-400 dark:text-gray-500" />
                            <p className="mt-4 text-lg font-medium text-gray-900 dark:text-white">No accounts found</p>
                            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">Create your first account to get started</p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
