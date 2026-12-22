import React from 'react';
import { Link } from '@inertiajs/react';
import { CreditCard, Wallet, Plus, ArrowRight, ArrowUpRight, ArrowDownRight, Calendar } from 'lucide-react';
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

interface Transaction {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    category: { name: string; category_icon: string; color: string };
    subcategory?: { name: string };
}

interface Props {
    accounts: Account[];
    recentTransactions?: Transaction[];
}

export default function AccountsGrid({ accounts, recentTransactions = [] }: Props) {
    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getTypeIcon = (type: string) => {
        if (type === 'income') return <ArrowUpRight className="w-4 h-4" />;
        if (type === 'expense') return <ArrowDownRight className="w-4 h-4" />;
        return <CreditCard className="w-4 h-4" />;
    };

    const getTypeColor = (type: string) => {
        if (type === 'income') return 'text-green-600 bg-green-50 dark:bg-green-900/20';
        if (type === 'expense') return 'text-red-600 bg-red-50 dark:bg-red-900/20';
        return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Accounts Section - Takes 2 columns */}
            <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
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
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium flex items-center gap-1"
                    >
                        Manage
                        <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>

                {/* Accounts Flex Grid */}
                {accounts.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                        {accounts.map((account) => (
                            <Link
                                key={account.id}
                                href={`/account/activity/${account.slug}`}
                                className="flex items-center gap-2 bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg p-2 transition-all group min-w-[160px]"
                            >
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
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                        {account.name}
                                    </p>
                                    <p className="text-base font-bold text-gray-900 dark:text-white">
                                        {formatCurrency(account.amount)}
                                    </p>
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
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400 text-xs font-medium rounded-lg hover:bg-emerald-100 dark:hover:bg-emerald-900/30 transition-colors"
                        >
                            <Plus className="w-3.5 h-3.5" />
                            Create Account
                        </Link>
                    </div>
                )}
            </div>

            {/* Last 10 Transactions - Takes 1 column */}
            <div className="lg:col-span-1 bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-bold text-gray-900 dark:text-white">Last 10 Transactions</h3>
                    <Link
                        href="/wallet/records"
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium flex items-center gap-1"
                    >
                        View All
                        <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>

                {recentTransactions && recentTransactions.length > 0 ? (
                    <div className="space-y-2 max-h-[400px] overflow-y-auto">
                        {recentTransactions.slice(0, 10).map((transaction) => (
                            <div
                                key={transaction.id}
                                className="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(transaction.type)}`}>
                                    {getTypeIcon(transaction.type)}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                        {transaction.category?.name || (transaction.type === 'transfer' ? 'Transfer' : 'Uncategorized')}
                                    </p>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400">
                                        {formatDate(transaction.transaction_date)}
                                    </p>
                                </div>
                                <span className={`text-xs font-bold whitespace-nowrap ${
                                    transaction.type === 'income'
                                        ? 'text-green-600 dark:text-green-400'
                                        : 'text-red-600 dark:text-red-400'
                                }`}>
                                    {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                                </span>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-8">
                        <Calendar className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                        <p className="text-xs text-gray-500 dark:text-gray-400">No recent transactions</p>
                    </div>
                )}
            </div>
        </div>
    );
}
