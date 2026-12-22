import React from 'react';
import { Wallet, TrendingUp, TrendingDown, PiggyBank, ArrowUpRight, ArrowDownRight } from 'lucide-react';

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
    const formatCurrency = (amount: number, forceSign = false) => {
        const num = amount || 0;
        const formatted = Math.abs(num).toLocaleString('en-BD', { maximumFractionDigits: 0 });
        const sign = num < 0 ? '-' : forceSign && num > 0 ? '+' : '';
        return `${sign}৳${formatted}`;
    };

    const PercentBadge = ({ value, inverse = false }: { value: number; inverse?: boolean }) => {
        if (!value || value === 0) return null;

        const isPositive = value > 0;
        const isGood = inverse ? !isPositive : isPositive;
        const color = isGood ? 'text-emerald-700 dark:text-emerald-300' : 'text-rose-700 dark:text-rose-300';
        const bgColor = isGood ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200/60 dark:border-emerald-800/40' : 'bg-rose-50 dark:bg-rose-950/40 border-rose-200/60 dark:border-rose-800/40';
        const IconComponent = isPositive ? ArrowUpRight : ArrowDownRight;

        return (
            <span className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full border text-[11px] font-semibold ${bgColor} ${color}`}>
                <IconComponent className="h-3 w-3" />
                {Math.abs(value)}%
            </span>
        );
    };

    return (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Total Balance Card */}
            <div className="group relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600 via-emerald-700 to-teal-800 p-5 text-white shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-0.5">
                <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-white/10 blur-xl transition-all group-hover:scale-125" />
                <div className="relative flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md shadow-inner">
                        <Wallet className="h-5 w-5 text-white" />
                    </div>
                    <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold tracking-wide backdrop-blur-sm text-emerald-50">
                        {accountCount} {accountCount === 1 ? 'Account' : 'Accounts'}
                    </span>
                </div>
                <div className="relative mt-4">
                    <p className="text-xs font-medium text-emerald-100 uppercase tracking-wider">Total Balance</p>
                    <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-white">
                        {formatCurrency(summary.total_balance)}
                    </p>
                </div>
            </div>

            {/* Income Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                        <TrendingUp className="h-5 w-5" />
                    </div>
                    <PercentBadge value={summary.income_change} />
                </div>
                <div className="mt-4">
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Income</p>
                    <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-neutral-900 dark:text-white">
                        {formatCurrency(summary.current_income)}
                    </p>
                </div>
            </div>

            {/* Expenses Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400">
                        <TrendingDown className="h-5 w-5" />
                    </div>
                    <PercentBadge value={summary.expense_change} inverse />
                </div>
                <div className="mt-4">
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Expenses</p>
                    <p className="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 text-neutral-900 dark:text-white">
                        {formatCurrency(summary.current_expense)}
                    </p>
                </div>
            </div>

            {/* Net Savings Card */}
            <div className="group relative overflow-hidden rounded-2xl border border-neutral-200/80 bg-white/90 p-5 shadow-xs backdrop-blur-md transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 dark:border-neutral-800 dark:bg-neutral-900/90">
                <div className="flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600 dark:bg-teal-950/50 dark:text-teal-400">
                        <PiggyBank className="h-5 w-5" />
                    </div>
                    <PercentBadge value={summary.savings_change} />
                </div>
                <div className="mt-4">
                    <p className="text-xs font-medium text-neutral-500 dark:text-neutral-400 uppercase tracking-wider">Net Savings</p>
                    <p className={`text-2xl sm:text-3xl font-extrabold tracking-tight mt-1 ${
                        (summary.current_savings || 0) >= 0
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-rose-600 dark:text-rose-400'
                    }`}>
                        {formatCurrency(summary.current_savings, true)}
                    </p>
                </div>
            </div>
        </div>
    );
}
