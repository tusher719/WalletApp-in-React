// resources/js/Pages/wallets/Account/MainContent.jsx
// VERSION: 5.0 - Ultra Modern Archive UI with Beautiful Colors
// LAST UPDATED: 2025-01-16

import { Link, router } from '@inertiajs/react';
import { DollarSign, HandCoins, PiggyBank, Smartphone, TrendingUp, Wallet, Activity, Archive, Trash2, RotateCcw, Sparkles, AlertTriangle } from 'lucide-react';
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
            html: `<div style="font-size: 16px; margin-bottom: 12px;">Restore account</div>
                   <div style="color: #10b981; font-weight: bold; font-size: 18px;">"${account.name}"</div>
                   <div style="font-size: 14px; color: #6b7280; margin-top: 8px;">This will make the account active again</div>`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: '✨ Yes, restore it!',
            cancelButtonText: 'Cancel',
            background: '#1f2937',
            color: '#fff',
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
                            title: '🎉 Restored!',
                            text: 'Account has been restored successfully.',
                            timer: 2000,
                            showConfirmButton: false,
                            toast: true,
                            position: 'top-end',
                            background: '#10b981',
                            color: '#fff',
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
            title: '⚠️ Permanent Delete',
            html: `<div style="background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%); padding: 16px; border-radius: 12px; margin: 16px 0;">
                       <div style="color: white; font-weight: bold; font-size: 18px; margin-bottom: 8px;">⚠️ DANGER ZONE ⚠️</div>
                       <div style="color: #fee2e2; font-size: 14px;">This action cannot be undone</div>
                   </div>
                   <div style="font-size: 16px; margin: 12px 0;">Delete account</div>
                   <div style="color: #ef4444; font-weight: bold; font-size: 18px;">"${account.name}"</div>
                   <div style="font-size: 14px; color: #9ca3af; margin-top: 12px;">forever?</div>`,
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: '🗑️ Delete Forever',
            cancelButtonText: 'Cancel',
            input: 'checkbox',
            inputPlaceholder: 'I understand this is permanent',
            background: '#1f2937',
            color: '#fff',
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
                            title: '🗑️ Deleted Forever!',
                            text: 'Account has been permanently removed.',
                            timer: 2000,
                            showConfirmButton: false,
                            toast: true,
                            position: 'top-end',
                            background: '#dc2626',
                            color: '#fff',
                        });
                    },
                    onError: (errors) => {
                        Swal.fire({
                            icon: 'error',
                            title: '❌ Failed!',
                            text: Object.values(errors).join(', '),
                            toast: true,
                            position: 'top-end',
                            timer: 3000,
                            showConfirmButton: false,
                            background: '#ef4444',
                            color: '#fff',
                        });
                    },
                });
            }
        });
    };

    return (
        <div className="col-span-4 row-span-1 rounded p-4 sm:col-span-2 md:col-span-2 lg:col-span-4">
            {/* Header Section */}
            <div className={`mb-6 overflow-hidden rounded-2xl p-6 shadow-xl transition-all ${
                showArchived
                    ? 'bg-gradient-to-br from-violet-500 via-purple-500 to-fuchsia-500'
                    : 'bg-gradient-to-br from-indigo-500 via-blue-500 to-cyan-500'
            }`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-white/20 p-3 backdrop-blur-sm">
                            {showArchived ? (
                                <Archive className="h-6 w-6 text-white" />
                            ) : (
                                <Wallet className="h-6 w-6 text-white" />
                            )}
                        </div>
                        <div>
                            <h2 className="text-2xl font-bold text-white">
                                {showArchived ? 'Archived Accounts' : 'Accounts Overview'}
                            </h2>
                            <p className="text-sm text-white/80">
                                {showArchived
                                    ? 'Deleted accounts waiting for restore or permanent deletion'
                                    : 'Manage your financial accounts'}
                            </p>
                        </div>
                    </div>
                    {showArchived && (
                        <div className="rounded-xl bg-white/20 px-4 py-2 backdrop-blur-sm">
                            <p className="text-2xl font-bold text-white">{accounts.length}</p>
                            <p className="text-xs text-white/80">archived</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Accounts Grid */}
            {accounts.length > 0 ? (
                <ul className="grid gap-4">
                    {accounts.map((account) => {
                        const Icon = accountIcons[account.account_type] || Wallet;
                        return (
                            <li key={account.id} className={`group relative overflow-hidden rounded-2xl shadow-lg transition-all duration-300 ${
                                showArchived
                                    ? 'bg-gradient-to-br from-violet-50 via-purple-50 to-fuchsia-50 dark:from-violet-950/30 dark:via-purple-950/30 dark:to-fuchsia-950/30 border-2 border-violet-200 dark:border-violet-800 hover:shadow-violet-500/50'
                                    : 'bg-white dark:bg-gray-800 cursor-pointer hover:shadow-2xl hover:-translate-y-1'
                            }`}>
                                {/* Animated Background Gradient */}
                                {showArchived && (
                                    <div className="absolute inset-0 bg-gradient-to-r from-violet-400/10 via-purple-400/10 to-fuchsia-400/10 opacity-0 transition-opacity duration-300 group-hover:opacity-100"></div>
                                )}

                                {/* Shine Effect */}
                                <div className="absolute inset-0 -translate-x-full animate-[shimmer_3s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent"></div>

                                <Link
                                    href={showArchived ? '#' : `/account/activity/${account.slug}`}
                                    className={`relative block p-5 ${showArchived ? 'pointer-events-none' : ''}`}
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            {/* Icon Container */}
                                            <div className="relative">
                                                <div
                                                    className={`flex h-16 w-16 items-center justify-center rounded-2xl shadow-xl transition-all duration-300 ${
                                                        showArchived
                                                            ? 'opacity-75 group-hover:opacity-100 group-hover:scale-110'
                                                            : 'group-hover:scale-110 group-hover:rotate-3'
                                                    }`}
                                                    style={{
                                                        backgroundColor: account.color || '#ab47bc',
                                                        boxShadow: `0 10px 30px -10px ${account.color || '#ab47bc'}50`
                                                    }}
                                                >
                                                    <Icon className="h-8 w-8 text-white" />
                                                </div>
                                                {showArchived && (
                                                    <div className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-violet-500 text-white shadow-lg">
                                                        <Archive className="h-3 w-3" />
                                                    </div>
                                                )}
                                            </div>

                                            {/* Account Info */}
                                            <div>
                                                <div className="flex items-center gap-2">
                                                    <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                                        {account.name}
                                                    </h3>
                                                    {showArchived && (
                                                        <span className="flex items-center gap-1 rounded-full bg-violet-500 px-2 py-0.5 text-xs font-semibold text-white">
                                                            <Sparkles className="h-3 w-3" />
                                                            Archived
                                                        </span>
                                                    )}
                                                </div>
                                                <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                    {account.account_type}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Amount Display */}
                                        <div className="text-right">
                                            <p className="text-2xl font-bold text-gray-900 dark:text-white">
                                                {new Intl.NumberFormat('en-US').format(account.amount)}
                                            </p>
                                            <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                                                {account.currency || 'BDT'}
                                            </p>
                                            {!showArchived && (
                                                <Activity className="ml-auto mt-1 h-5 w-5 text-gray-400 transition-transform group-hover:translate-x-2" />
                                            )}
                                        </div>
                                    </div>
                                </Link>

                                {/* Archive Actions */}
                                {showArchived && (
                                    <div className="relative border-t border-violet-200 bg-gradient-to-r from-violet-50/50 to-fuchsia-50/50 p-4 dark:border-violet-800 dark:from-violet-950/50 dark:to-fuchsia-950/50">
                                        <div className="flex gap-3">
                                            {/* Restore Button */}
                                            <button
                                                onClick={(e) => handleRestore(account, e)}
                                                className="group/btn relative flex flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-emerald-500 to-green-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-emerald-500/50"
                                            >
                                                <div className="absolute inset-0 bg-gradient-to-r from-emerald-400 to-green-500 opacity-0 transition-opacity group-hover/btn:opacity-100"></div>
                                                <RotateCcw className="relative h-4 w-4 transition-transform group-hover/btn:rotate-180" />
                                                <span className="relative">Restore</span>
                                            </button>

                                            {/* Delete Forever Button */}
                                            <button
                                                onClick={(e) => handlePermanentDelete(account, e)}
                                                className="group/btn relative flex flex-1 cursor-pointer items-center justify-center gap-2 overflow-hidden rounded-xl bg-gradient-to-r from-red-500 to-rose-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:scale-105 hover:shadow-red-500/50"
                                            >
                                                <div className="absolute inset-0 bg-gradient-to-r from-red-400 to-rose-500 opacity-0 transition-opacity group-hover/btn:opacity-100"></div>
                                                <AlertTriangle className="relative h-4 w-4 animate-pulse" />
                                                <span className="relative">Delete Forever</span>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            ) : (
                /* Empty State */
                <div className={`text-center rounded-2xl p-16 ${
                    showArchived
                        ? 'bg-gradient-to-br from-violet-50 to-fuchsia-50 dark:from-violet-950/30 dark:to-fuchsia-950/30'
                        : 'bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900'
                }`}>
                    {showArchived ? (
                        <>
                            <div className="inline-flex rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-600 p-6 shadow-2xl">
                                <Archive className="h-16 w-16 text-white" />
                            </div>
                            <p className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">No archived accounts</p>
                            <p className="mt-2 text-gray-600 dark:text-gray-400">Deleted accounts will appear here for recovery</p>
                        </>
                    ) : (
                        <>
                            <div className="inline-flex rounded-full bg-gradient-to-br from-indigo-500 to-cyan-600 p-6 shadow-2xl">
                                <Wallet className="h-16 w-16 text-white" />
                            </div>
                            <p className="mt-6 text-2xl font-bold text-gray-900 dark:text-white">No accounts found</p>
                            <p className="mt-2 text-gray-600 dark:text-gray-400">Create your first account to get started</p>
                        </>
                    )}
                </div>
            )}
        </div>
    );
}
