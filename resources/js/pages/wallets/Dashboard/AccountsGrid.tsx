import React from 'react';
import { Link } from '@inertiajs/react';
import { CreditCard, Wallet, Plus, ArrowRight } from 'lucide-react';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';

interface Account {
    id: number;
    name: string;
    slug: string;
    account_type: string;
    amount: number;
    currency: string;
    color: string;
    icon: string;
}

interface Props {
    accounts: Account[];
}

export default function AccountsGrid({ accounts }: Props) {
    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-blue-50 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                        <Wallet className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Accounts</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{accounts.length} active</p>
                    </div>
                </div>
                <Link
                    href="/account/index"
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium flex items-center gap-1"
                >
                    Manage
                    <ArrowRight className="w-3 h-3" />
                </Link>
            </div>

            {/* Accounts Grid */}
            {accounts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {accounts.slice(0, 4).map((account) => (
                        <Link
                            key={account.id}
                            href={`/account/activity/${account.slug}`}
                            className="block bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg p-3 transition-all group"
                        >
                            <div className="flex items-center gap-2 mb-2">
                                <div
                                    className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0"
                                    style={{ backgroundColor: `${account.color}15` }}
                                >
                                    {account.icon ? (
                                        <IconDisplay
                                            iconName={account.icon}
                                            size="sm"
                                            className="w-4 h-4"
                                            style={{ color: account.color }}
                                            showTooltip={false}
                                        />
                                    ) : (
                                        <CreditCard className="w-4 h-4" style={{ color: account.color }} />
                                    )}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                        {account.name}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 capitalize">
                                        {account.account_type}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-end justify-between">
                                <div>
                                    <p className="text-base font-bold text-gray-900 dark:text-white">
                                        {formatCurrency(account.amount)}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                        {account.currency}
                                    </p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Wallet className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-2">No Accounts Yet</p>
                    <Link
                        href="/account/index"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 dark:text-indigo-400 text-xs font-medium rounded-lg hover:bg-indigo-100 dark:hover:bg-indigo-900/30 transition-colors"
                    >
                        <Plus className="w-3.5 h-3.5" />
                        Create Account
                    </Link>
                </div>
            )}

            {/* View All Link if more than 4 accounts */}
            {accounts.length > 4 && (
                <Link
                    href="/account/index"
                    className="block mt-3 text-center text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
                >
                    View all {accounts.length} accounts →
                </Link>
            )}
        </div>
    );
}
