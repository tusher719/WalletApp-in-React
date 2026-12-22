import React, { useState } from 'react';
import { Link } from '@inertiajs/react';
import { Clock, TrendingDown, ArrowRight, ArrowUpRight, ArrowDownRight, ArrowRightLeft } from 'lucide-react';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';

interface Transaction {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    category: { name: string; category_icon: string; color: string };
    subcategory?: { name: string };
}

interface Category {
    id: number;
    name: string;
    icon: string;
    color: string;
    total: number;
    count: number;
    percentage: number;
}

interface Props {
    recentTransactions: Transaction[];
    topCategories: Category[];
}

export default function RecentActivity({ recentTransactions, topCategories }: Props) {
    const [activeTab, setActiveTab] = useState<'transactions' | 'categories'>('transactions');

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
        return <ArrowRightLeft className="w-4 h-4" />;
    };

    const getTypeColor = (type: string) => {
        if (type === 'income') return 'text-green-600 bg-green-50 dark:bg-green-900/20';
        if (type === 'expense') return 'text-red-600 bg-red-50 dark:bg-red-900/20';
        return 'text-blue-600 bg-blue-50 dark:bg-blue-900/20';
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            {/* Header with Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between px-4 py-3">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">Recent Activity</h3>
                    <Link
                        href="/wallet/records"
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-medium flex items-center gap-1"
                    >
                        View All
                        <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 px-4 pb-3">
                    <button
                        onClick={() => setActiveTab('transactions')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            activeTab === 'transactions'
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                                : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'
                        }`}
                    >
                        <Clock className="w-3.5 h-3.5" />
                        Transactions
                    </button>
                    <button
                        onClick={() => setActiveTab('categories')}
                        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            activeTab === 'categories'
                                ? 'bg-emerald-50 dark:bg-emerald-900/20 text-emerald-600 dark:text-emerald-400'
                                : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'
                        }`}
                    >
                        <TrendingDown className="w-3.5 h-3.5" />
                        Top Categories
                    </button>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                {activeTab === 'transactions' ? (
                    // Transactions List
                    recentTransactions.length > 0 ? (
                        <div className="space-y-2">
                            {recentTransactions.slice(0, 6).map((transaction) => (
                                <div
                                    key={transaction.id}
                                    className="flex items-center gap-3 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg transition-colors"
                                >
                                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0 ${getTypeColor(transaction.type)}`}>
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
                            <Clock className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                            <p className="text-xs text-gray-500 dark:text-gray-400">No recent transactions</p>
                        </div>
                    )
                ) : (
                    // Categories List
                    topCategories.length > 0 ? (
                        <div className="space-y-3">
                            {topCategories.map((category) => (
                                <div key={category.id} className="flex items-center gap-3">
                                    <div
                                        className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                                        style={{ backgroundColor: `${category.color}15` }}
                                    >
                                        <IconDisplay
                                            iconName={category.icon}
                                            size="sm"
                                            className="w-5 h-5"
                                            style={{ color: category.color }}
                                            showTooltip={false}
                                        />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between mb-1">
                                            <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                                {category.name}
                                            </span>
                                            <span className="text-xs font-bold text-gray-700 dark:text-gray-300 ml-2">
                                                {formatCurrency(category.total)}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className="h-full rounded-full transition-all duration-300"
                                                    style={{
                                                        width: `${category.percentage}%`,
                                                        backgroundColor: category.color
                                                    }}
                                                />
                                            </div>
                                            <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 w-10 text-right">
                                                {category.percentage}%
                                            </span>
                                        </div>
                                        <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                                            {category.count} transactions
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8">
                            <TrendingDown className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                            <p className="text-xs text-gray-500 dark:text-gray-400">No spending data</p>
                        </div>
                    )
                )}
            </div>
        </div>
    );
}
