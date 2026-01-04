import React from 'react';
import { Wallet, TrendingUp, TrendingDown, PiggyBank } from 'lucide-react';

interface Props {
    summary: {
        total_balance: number;
        current_income: number;
        current_expense: number;
        current_savings: number;
        income_change: number;
        expense_change: number;
        savings_change: number;
    };
    accountCount: number;
}

export default function SummaryCards({ summary, accountCount }: Props) {
    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const PercentBadge = ({ value, inverse = false }: { value: number; inverse?: boolean }) => {
        if (value === 0) return null;

        const isPositive = value > 0;
        const isGood = inverse ? !isPositive : isPositive;
        const color = isGood ? 'text-green-600' : 'text-red-600';
        const bgColor = isGood ? 'bg-green-50 dark:bg-green-900/20' : 'bg-red-50 dark:bg-red-900/20';

        return (
            <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-xs font-bold ${bgColor} ${color}`}>
                {isPositive ? '↑' : '↓'} {Math.abs(value)}%
            </span>
        );
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Total Balance */}
            <div className="bg-gradient-to-br from-indigo-500 to-indigo-600 dark:from-indigo-600 dark:to-indigo-700 rounded-xl p-4 text-white shadow-sm">
                <div className="flex items-center justify-between mb-2">
                    <Wallet className="w-7 h-7 opacity-80" />
                    <div className='flex flex-col items-end'>
                        <p className="text-indigo-100 text-xs font-medium">Total Balance</p>
                        <p className="text-2xl font-bold mt-1">{formatCurrency(summary.total_balance)}</p>
                    </div>
                </div>
                <p className="text-xs text-indigo-200 mt-1">{accountCount} Accounts</p>
            </div>

            {/* Income */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-green-50 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                        <TrendingUp className="w-4 h-4 text-green-600 dark:text-green-400" />
                    </div>
                    <div className="flex flex-col items-end">
                        <p className="text-gray-600 dark:text-gray-400 text-xs">Income</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatCurrency(summary.current_income)}
                        </p>
                    </div>
                </div>
                    <PercentBadge value={summary.income_change} />

            </div>

            {/* Expense */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-red-50 dark:bg-red-900/20 rounded-lg flex items-center justify-center">
                        <TrendingDown className="w-4 h-4 text-red-600 dark:text-red-400" />
                    </div>
                    <div className='flex flex-col items-end'>
                                        <p className="text-gray-600 dark:text-gray-400 text-xs">Expenses</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                    {formatCurrency(summary.current_expense)}
                </p>
                    </div>
                </div>
                    <PercentBadge value={summary.expense_change} inverse />

            </div>

            {/* Savings */}
            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex items-center justify-between mb-2">
                    <div className="w-8 h-8 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                        <PiggyBank className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div className='flex flex-col items-end'>
                                        <p className="text-gray-600 dark:text-gray-400 text-xs">Net Savings</p>
                <p className={`text-2xl font-bold mt-1 ${
                    summary.current_savings >= 0
                        ? 'text-green-600 dark:text-green-400'
                        : 'text-red-600 dark:text-red-400'
                }`}>
                    {summary.current_savings >= 0 ? '+' : '-'}{formatCurrency(summary.current_savings)}
                </p>
                    </div>
                </div>
                    <PercentBadge value={summary.savings_change} />

            </div>
        </div>
    );
}
