import React from 'react';
import { Link } from '@inertiajs/react';
import { Target, AlertCircle, TrendingUp, ArrowRight } from 'lucide-react';

interface Budget {
    id: number;
    name: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    is_over_budget: boolean;
    is_near_limit: boolean;
    period: string;
}

interface Props {
    budgets: Budget[];
}

export default function BudgetGrid({ budgets }: Props) {
    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const getProgressColor = (budget: Budget) => {
        if (budget.is_over_budget) return 'bg-red-500';
        if (budget.is_near_limit) return 'bg-orange-500';
        return 'bg-green-500';
    };

    const getStatusIcon = (budget: Budget) => {
        if (budget.is_over_budget) return <AlertCircle className="w-3 h-3 text-red-600" />;
        if (budget.is_near_limit) return <AlertCircle className="w-3 h-3 text-orange-600" />;
        return <TrendingUp className="w-3 h-3 text-green-600" />;
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-sm border border-gray-100 dark:border-gray-700 h-full">
            {/* Header */}
            <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                    <div className="w-7 h-7 bg-purple-50 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                        <Target className="w-4 h-4 text-purple-600 dark:text-purple-400" />
                    </div>
                    <div>
                        <h3 className="text-sm font-bold text-gray-900 dark:text-white">Active Budgets</h3>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{budgets.length} tracking</p>
                    </div>
                </div>
                <Link
                    href="/wallet/budgets"
                    className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium flex items-center gap-1"
                >
                    View All
                    <ArrowRight className="w-3 h-3" />
                </Link>
            </div>

            {/* Budget Cards */}
            {budgets.length > 0 ? (
                <div className="space-y-2">
                    {budgets.map((budget) => (
                        <Link
                            key={budget.id}
                            href={`/wallet/budgets/${budget.id}`}
                            className="block bg-gray-50 dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-lg p-3 transition-colors"
                        >
                            {/* Budget Header */}
                            <div className="flex items-start justify-between mb-2">
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-1.5 mb-1">
                                        {getStatusIcon(budget)}
                                        <h4 className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                            {budget.name}
                                        </h4>
                                    </div>
                                    <p className="text-[10px] text-gray-500 dark:text-gray-400 capitalize">
                                        {budget.period}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-bold text-gray-900 dark:text-white">
                                        {budget.percentage.toFixed(0)}%
                                    </p>
                                </div>
                            </div>

                            {/* Progress Bar */}
                            <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden mb-1.5">
                                <div
                                    className={`h-full ${getProgressColor(budget)} transition-all duration-300`}
                                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                                />
                            </div>

                            {/* Budget Details */}
                            <div className="flex items-center justify-between text-[10px]">
                                <span className="text-gray-600 dark:text-gray-400">
                                    {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                                </span>
                                <span className={`font-semibold ${
                                    budget.remaining >= 0
                                        ? 'text-green-600 dark:text-green-400'
                                        : 'text-red-600 dark:text-red-400'
                                }`}>
                                    {formatCurrency(budget.remaining)} left
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>
            ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                    <Target className="w-10 h-10 text-gray-300 dark:text-gray-600 mb-2" />
                    <p className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">No Active Budgets</p>
                    <Link
                        href="/wallet/budgets/create"
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
                    >
                        Create your first budget
                    </Link>
                </div>
            )}
        </div>
    );
}
