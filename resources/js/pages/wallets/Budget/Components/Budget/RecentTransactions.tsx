// resources/js/components/Budget/RecentTransactions.tsx
import React from 'react';
import { Transaction } from './types';
import { formatCurrency, formatDate } from './utils';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';

interface RecentTransactionsProps {
    transactions: Transaction[];
}

export const RecentTransactions: React.FC<RecentTransactionsProps> = ({ transactions }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 mt-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Recent Transactions</h3>
            {transactions.length > 0 ? (
                <div className="space-y-2">
                    {transactions.slice(0, 10).map((transaction) => (
                        <div key={transaction.id} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors">
                            <div className="flex items-center gap-2">
                                <div
                                    className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                    style={{ backgroundColor: transaction.category?.color ? `${transaction.category.color}20` : '#f3f4f6' }}
                                >
                                    {transaction.category?.category_icon && (
                                        <IconDisplay
                                            iconName={transaction.category.category_icon}
                                            size="sm"
                                            className="w-4 h-4"
                                            style={{ color: transaction.category.color || 'currentColor' }}
                                        />
                                    )}
                                </div>
                                <div>
                                    <p className="font-medium text-gray-900 dark:text-white text-sm">
                                        {transaction.category?.name || 'Unknown'}
                                        {transaction.subcategory && (
                                            <span className="text-gray-500 dark:text-gray-400"> • {transaction.subcategory.name}</span>
                                        )}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(transaction.transaction_date)}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <p className="font-bold text-red-600 text-sm">-{formatCurrency(transaction.amount)}</p>
                                {transaction.account && (
                                    <p className="text-xs text-gray-500 dark:text-gray-400">{transaction.account.name}</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-6 text-sm">No transactions yet</p>
            )}
        </div>
    );
};
