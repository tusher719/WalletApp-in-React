// resources/js/components/Budget/BudgetProgress.tsx
import React from 'react';
import { Budget, PeriodStats } from './types';
import { formatCurrency } from './utils';

interface BudgetProgressProps {
    budget: Budget;
    periodStats: PeriodStats;
}

export const BudgetProgress: React.FC<BudgetProgressProps> = ({ budget, periodStats }) => {
    const getProgressColor = () => {
        if (budget.is_over_budget) return 'bg-red-500';
        if (budget.is_near_limit) return 'bg-orange-500';
        return 'bg-green-500';
    };

    // Calculate suggested daily for remaining days
    const suggestedDaily = periodStats.days_remaining > 0
        ? budget.remaining / periodStats.days_remaining
        : 0;

    const getComparisonIcon = () => {
        if (periodStats.daily_average > periodStats.daily_budget) {
            return '↑'; // Spending more than budget
        } else if (periodStats.daily_average < periodStats.daily_budget) {
            return '↓'; // Spending less than budget
        }
        return '='; // On track
    };

    const getSuggestedDailyStatus = () => {
        if (suggestedDaily < 0) return { color: 'text-red-600', icon: '⚠️', label: 'Over Budget' };
        if (suggestedDaily > periodStats.daily_budget * 1.2) return { color: 'text-red-600', icon: '🔥', label: 'High Alert' };
        if (suggestedDaily > periodStats.daily_budget) return { color: 'text-orange-600', icon: '⚡', label: 'Increase Needed' };
        if (suggestedDaily < periodStats.daily_budget * 0.8) return { color: 'text-green-600', icon: '✨', label: 'Great!' };
        return { color: 'text-green-600', icon: '👍', label: 'On Track' };
    };

    const suggestedStatus = getSuggestedDailyStatus();

    return (
        <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 rounded-xl p-4 shadow-sm">
            {/* Top Section - Spent vs Budget */}
            <div className="flex items-center justify-between mb-2">
                <div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Total Spent</p>
                    <span className="text-lg font-bold text-gray-900 dark:text-white">
                        {formatCurrency(budget.spent)}
                    </span>
                    <span className="text-sm text-gray-500 dark:text-gray-400"> / {formatCurrency(budget.amount)}</span>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Progress</p>
                    <span className={`text-2xl font-bold ${budget.is_over_budget ? 'text-red-600' : budget.is_near_limit ? 'text-orange-600' : 'text-green-600'}`}>
                        {budget.percentage.toFixed(1)}%
                    </span>
                </div>
            </div>

            {/* Progress Bar with Enhanced Design */}
            <div className="relative w-full h-4 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-4 shadow-inner">
                <div
                    className={`h-full ${getProgressColor()} transition-all duration-500 ease-out relative`}
                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                >
                    <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
                </div>
                {budget.percentage > 100 && (
                    <div className="absolute top-0 left-0 right-0 bottom-0 flex items-center justify-center">
                        <span className="text-xs font-bold text-white bg-red-600 px-2 py-0.5 rounded-full">
                            Over {(budget.percentage - 100).toFixed(1)}%
                        </span>
                    </div>
                )}
            </div>

            {/* Stats Grid - Enhanced with Icons and Better Layout */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {/* Remaining */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Remaining</p>
                    <p className={`text-lg font-bold ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {formatCurrency(Math.abs(budget.remaining))}
                    </p>
                    {budget.remaining < 0 && (
                        <p className="text-xs text-red-500 mt-0.5">Exceeded!</p>
                    )}
                    </div>
                </div>

                {/* Daily Budget */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Daily Budget</p>
                        <div className='flex-1/2 text-right'>
                            <p className="text-lg font-bold text-blue-600">
                                {formatCurrency(periodStats.daily_budget)}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">Target/day</p>
                        </div>
                    </div>
                </div>

                {/* Daily Average - with comparison */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Daily Average</p>
                        <div>
                            <div className="flex items-center gap-1">
                                <p className={`text-lg font-bold ${periodStats.daily_average > periodStats.daily_budget ? 'text-orange-600' : 'text-gray-900 dark:text-white'}`}>
                                    {formatCurrency(periodStats.daily_average)}
                                </p>
                                <span className={`text-sm font-bold ${periodStats.daily_average > periodStats.daily_budget ? 'text-orange-600' : 'text-green-600'}`}>
                                    {getComparisonIcon()}
                                </span>
                            </div>
                            <p className="text-xs text-gray-500 mt-0.5">
                                {periodStats.daily_average > periodStats.daily_budget ? 'Above target' : 'Below target'}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Suggested Daily - Enhanced with status */}
                <div className="bg-white dark:bg-gray-800 rounded-lg p-3 shadow-sm border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow">
                    <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-medium text-gray-600 dark:text-gray-400">Suggested Daily</p>
                        <div className='flex-1/2 text-right'>
                                <p className={`text-lg font-bold ${suggestedStatus.color}`}>
                                    {formatCurrency(Math.abs(suggestedDaily))}
                                </p>
                                <p className={`text-xs mt-0.5 ${suggestedStatus.color}`}>
                                    {suggestedStatus.label}
                                </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Insight */}
            {periodStats.days_remaining > 0 && (
                <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <span>💡</span>
                        <span>
                            {budget.remaining > 0 ? (
                                suggestedDaily < periodStats.daily_budget ? (
                                    <span className="text-green-600 font-medium">You're doing great! You can spend {formatCurrency(periodStats.daily_budget - suggestedDaily)} more per day.</span>
                                ) : (
                                    <span className="text-orange-600 font-medium">Try to spend only {formatCurrency(suggestedDaily)} per day for the next {periodStats.days_remaining} days.</span>
                                )
                            ) : (
                                <span className="text-red-600 font-medium">Budget exceeded! Consider adjusting your spending.</span>
                            )}
                        </span>
                    </div>
                </div>
            )}
        </div>
    );
};
