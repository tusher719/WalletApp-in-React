// resources/js/pages/wallets/Account/Activity/BalanceChart.jsx
// VERSION: 1.0 - Account Balance Statistics & Chart
// LAST UPDATED: 2025-01-17

import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ArrowRightLeft, Wallet } from 'lucide-react';

export default function BalanceChart({ account, stats, monthlyTrend }) {
    // ✅ Calculate net balance
    const netBalance = stats.total_income - stats.total_expense + stats.total_transfers_in - stats.total_transfers_out;
    const currentBalance = parseFloat(account.amount);

    return (
        <div className="space-y-4">
            {/* ✅ Stats Grid */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                {/* Current Balance */}
                <Card className="overflow-hidden">
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-4 text-white">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold">Current Balance</p>
                            <Wallet className="h-5 w-5 opacity-80" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">
                            ৳{currentBalance.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>
                        <p className="text-xs opacity-90">{account.currency}</p>
                    </div>
                </Card>

                {/* Total Income */}
                <Card className="overflow-hidden">
                    <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-4 text-white">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold">Total Income</p>
                            <TrendingUp className="h-5 w-5 opacity-80" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">
                            ৳{stats.total_income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>
                        <p className="text-xs opacity-90">All time</p>
                    </div>
                </Card>

                {/* Total Expense */}
                <Card className="overflow-hidden">
                    <div className="bg-gradient-to-br from-red-500 to-rose-500 p-4 text-white">
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold">Total Expense</p>
                            <TrendingDown className="h-5 w-5 opacity-80" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">
                            ৳{stats.total_expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>
                        <p className="text-xs opacity-90">All time</p>
                    </div>
                </Card>

                {/* Net Balance */}
                <Card className="overflow-hidden">
                    <div className={`p-4 text-white ${
                        netBalance >= 0
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500'
                            : 'bg-gradient-to-br from-orange-500 to-red-500'
                    }`}>
                        <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold">Net Balance</p>
                            <ArrowRightLeft className="h-5 w-5 opacity-80" />
                        </div>
                        <p className="mt-2 text-2xl font-bold">
                            {netBalance >= 0 ? '+' : ''}৳{Math.abs(netBalance).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>
                        <p className="text-xs opacity-90">Income - Expense</p>
                    </div>
                </Card>
            </div>

            {/* ✅ Transfer Stats */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                <Card className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Transfers Out</p>
                            <p className="text-xl font-bold text-orange-600 dark:text-orange-400">
                                ৳{stats.total_transfers_out.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                        <div className="rounded-lg bg-orange-100 p-3 dark:bg-orange-900/30">
                            <ArrowRightLeft className="h-6 w-6 rotate-90 text-orange-600 dark:text-orange-400" />
                        </div>
                    </div>
                </Card>

                <Card className="p-4">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Transfers In</p>
                            <p className="text-xl font-bold text-blue-600 dark:text-blue-400">
                                ৳{stats.total_transfers_in.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </p>
                        </div>
                        <div className="rounded-lg bg-blue-100 p-3 dark:bg-blue-900/30">
                            <ArrowRightLeft className="h-6 w-6 -rotate-90 text-blue-600 dark:text-blue-400" />
                        </div>
                    </div>
                </Card>
            </div>

            {/* ✅ Monthly Trend Visualization */}
            <Card className="p-4">
                <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
                    Monthly Trend (Last 6 Months)
                </h3>

                {Object.keys(monthlyTrend).length > 0 ? (
                    <div className="space-y-3">
                        {Object.entries(monthlyTrend).map(([month, data]) => {
                            const income = data.find(d => d.type === 'income')?.total || 0;
                            const expense = data.find(d => d.type === 'expense')?.total || 0;
                            const net = income - expense;
                            const maxValue = Math.max(income, expense, 1);

                            return (
                                <div key={month} className="space-y-2">
                                    <div className="flex items-center justify-between">
                                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                                            {new Date(month + '-01').toLocaleDateString('en-US', {
                                                month: 'short',
                                                year: 'numeric'
                                            })}
                                        </p>
                                        <p className={`text-sm font-bold ${
                                            net >= 0 ? 'text-green-600' : 'text-red-600'
                                        }`}>
                                            {net >= 0 ? '+' : ''}৳{net.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                        </p>
                                    </div>

                                    {/* Progress Bars */}
                                    <div className="space-y-1">
                                        {/* Income Bar */}
                                        {income > 0 && (
                                            <div className="flex items-center gap-2">
                                                <span className="w-16 text-xs text-green-600">Income</span>
                                                <div className="flex-1">
                                                    <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                                        <div
                                                            className="h-full rounded-full bg-gradient-to-r from-green-500 to-emerald-500"
                                                            style={{ width: `${(income / maxValue) * 100}%` }}
                                                        />
                                                    </div>
                                                </div>
                                                <span className="w-20 text-right text-xs font-medium text-gray-600 dark:text-gray-400">
                                                    ৳{income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                </span>
                                            </div>
                                        )}

                                        {/* Expense Bar */}
                                        {expense > 0 && (
                                            <div className="flex items-center gap-2">
                                                <span className="w-16 text-xs text-red-600">Expense</span>
                                                <div className="flex-1">
                                                    <div className="h-3 overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
                                                        <div
                                                            className="h-full rounded-full bg-gradient-to-r from-red-500 to-rose-500"
                                                            style={{ width: `${(expense / maxValue) * 100}%` }}
                                                        />
                                                    </div>
                                                </div>
                                                <span className="w-20 text-right text-xs font-medium text-gray-600 dark:text-gray-400">
                                                    ৳{expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                </span>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className="py-12 text-center">
                        <p className="text-gray-500 dark:text-gray-400">No transaction data available</p>
                        <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
                            Start adding transactions to see trends
                        </p>
                    </div>
                )}
            </Card>

            {/* ✅ Transaction Summary */}
            <Card className="p-4">
                <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">
                    Summary
                </h3>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Total Transactions</p>
                        <p className="mt-1 text-2xl font-bold text-gray-900 dark:text-white">
                            {stats.transaction_count}
                        </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Account Type</p>
                        <p className="mt-1 text-2xl font-bold capitalize text-gray-900 dark:text-white">
                            {account.account_type}
                        </p>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-4 dark:border-gray-700">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Status</p>
                        <div className="mt-1 flex items-center gap-2">
                            <div className={`h-3 w-3 rounded-full ${
                                account.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                            }`} />
                            <p className="text-lg font-bold capitalize text-gray-900 dark:text-white">
                                {account.status}
                            </p>
                        </div>
                    </div>
                </div>
            </Card>
        </div>
    );
}
