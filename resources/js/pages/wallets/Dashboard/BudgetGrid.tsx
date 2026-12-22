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
        return `৳${Math.abs(amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const getProgressColor = (budget: Budget) => {
        if (budget.is_over_budget) return 'bg-rose-500';
        if (budget.is_near_limit) return 'bg-amber-500';
        return 'bg-emerald-500';
    };

    const getStatusIcon = (budget: Budget) => {
        if (budget.is_over_budget) return <AlertCircle className="w-3.5 h-3.5 text-rose-600 dark:text-rose-400" />;
        if (budget.is_near_limit) return <AlertCircle className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />;
        return <TrendingUp className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />;
    };

    return (
        <div className="bg-white dark:bg-neutral-900 rounded-xl p-5 shadow-xs border border-neutral-200/80 dark:border-neutral-800 h-full flex flex-col justify-between">
            <div>
                {/* Header */}
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 bg-emerald-50 dark:bg-emerald-950/60 rounded-lg flex items-center justify-center">
                            <Target className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-neutral-900 dark:text-white">Active Budgets</h3>
                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400">{budgets.length} tracking</p>
                        </div>
                    </div>
                    <Link
                        href="/wallet/budgets"
                        className="text-xs text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 font-semibold flex items-center gap-1 transition-colors"
                    >
                        View All
                        <ArrowRight className="w-3 h-3" />
                    </Link>
                </div>

                {/* Budget Cards */}
                {budgets.length > 0 ? (
                    <div className="space-y-2.5">
                        {budgets.slice(0, 4).map((budget) => {
                            const isOver = budget.is_over_budget || (budget.remaining ?? 0) < 0;
                            return (
                                <Link
                                    key={budget.id}
                                    href={`/wallet/budgets/${budget.id}`}
                                    className="block bg-neutral-50/80 dark:bg-neutral-800/60 hover:bg-neutral-100/80 dark:hover:bg-neutral-800 rounded-xl p-3 border border-neutral-200/50 dark:border-neutral-700/50 transition-all group"
                                >
                                    {/* Budget Header */}
                                    <div className="flex items-start justify-between mb-1.5">
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5 mb-0.5">
                                                {getStatusIcon(budget)}
                                                <h4 className="text-xs font-bold text-neutral-900 dark:text-white truncate group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                                                    {budget.name}
                                                </h4>
                                            </div>
                                            <p className="text-[10px] text-neutral-500 dark:text-neutral-400 capitalize">
                                                {budget.period}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className={`text-xs font-extrabold ${isOver ? 'text-rose-600 dark:text-rose-400' : 'text-neutral-900 dark:text-white'}`}>
                                                {(budget.percentage || 0).toFixed(0)}%
                                            </p>
                                        </div>
                                    </div>

                                    {/* Progress Bar */}
                                    <div className="w-full h-1.5 bg-neutral-200 dark:bg-neutral-700 rounded-full overflow-hidden mb-2">
                                        <div
                                            className={`h-full ${getProgressColor(budget)} transition-all duration-500`}
                                            style={{ width: `${Math.min(budget.percentage || 0, 100)}%` }}
                                        />
                                    </div>

                                    {/* Budget Details */}
                                    <div className="flex items-center justify-between text-[10px]">
                                        <span className="text-neutral-500 dark:text-neutral-400 font-medium">
                                            {formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}
                                        </span>
                                        <span className={`font-bold ${
                                            isOver
                                                ? 'text-rose-600 dark:text-rose-400'
                                                : 'text-emerald-600 dark:text-emerald-400'
                                        }`}>
                                            {isOver
                                                ? `${formatCurrency(Math.abs(budget.remaining))} over budget`
                                                : `${formatCurrency(budget.remaining)} remaining`}
                                        </span>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-10 text-center">
                        <Target className="w-10 h-10 text-neutral-300 dark:text-neutral-600 mb-2" />
                        <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">No Active Budgets</p>
                        <p className="text-[11px] text-neutral-500 mb-3">Keep your expenses under control with monthly budget caps.</p>
                        <Link
                            href="/wallet/budgets/create"
                            className="text-xs bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 font-semibold px-3 py-1.5 rounded-lg transition-colors border border-emerald-200/60 dark:border-emerald-800/40"
                        >
                            + Create budget
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
