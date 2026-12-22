// resources/js/components/Budget/EnhancedTooltip.tsx
import React from 'react';
import { formatCurrency, formatDate, getShortDay } from './utils';
import { PeriodStats } from './types';

interface EnhancedTooltipProps {
    active?: boolean;
    payload?: any[];
    periodStats: PeriodStats;
    budget: {
        amount: number;
        current_period_start: string;
    };
    allData?: any[]; // All daily spending data for cumulative calculation
}

export const EnhancedTooltip: React.FC<EnhancedTooltipProps> = ({ active, payload, periodStats, budget, allData = [] }) => {
    if (!active || !payload || !payload.length || payload[0].value === null) {
        return null;
    }

    const data = payload[0].payload;
    const dailyExpense = payload[0].value;

    // Calculate cumulative expense up to hover date
    const hoverDate = new Date(data.date);
    let cumulativeExpense = 0;

    allData.forEach(item => {
        const itemDate = new Date(item.date);
        if (itemDate <= hoverDate && item.amount !== null) {
            cumulativeExpense += item.amount;
        }
    });

    // Calculate days from start to hover date
    const startDate = new Date(budget.current_period_start);
    const daysElapsed = Math.ceil((hoverDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

    // OLD METHOD: Calculate target amount up to hover date
    const targetAmount = periodStats.daily_budget * daysElapsed;
    const remainingFromTarget = targetAmount - cumulativeExpense;
    const percentageSpent = (cumulativeExpense / targetAmount) * 100;

    // NEW METHOD: Calculate remaining from total budget
    const totalBudgetRemaining = budget.amount - cumulativeExpense;
    const daysRemainingFromHover = periodStats.total_days - daysElapsed;
    const suggestedDailyForRest = daysRemainingFromHover > 0 ? totalBudgetRemaining / daysRemainingFromHover : 0;

    const shortDay = getShortDay(data.date);
    const formattedDate = formatDate(data.date);

    return (
        <div className="bg-white dark:bg-gray-800 p-2 rounded-xl shadow-2xl border-2 border-emerald-100 dark:border-emerald-900/50 min-w-[260px] max-w-[300px]">
            {/* Day & Date with Total Spent - Enhanced Header */}
            <div className="pb-1 border-b-2 border-emerald-100 dark:border-gray-700">
                <div className="flex justify-between items-start mb-0">
                    <div>
                        <div className="flex items-center gap-1 mb-1">
                            <span className="text-xs">📅</span>
                            <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">{shortDay}</p>
                            <p className="text-base font-semibold text-gray-900 dark:text-white">{formattedDate}</p>
                        </div>
                    </div>
                    <div className="text-right">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-0.5">Total Spent</p>
                        <p className="text-sm font-semibold text-red-600">{formatCurrency(cumulativeExpense)}</p>
                    </div>
                </div>

                <div className="space-y-1.5 mt-3">
                    <div className="flex justify-between items-center bg-orange-50 dark:bg-orange-900/20 px-2 py-1 rounded-sm">
                        <div className="flex items-center gap-1.5">
                            <p className="text-xs text-gray-700 dark:text-gray-300">Today's Expense</p>
                        </div>
                        <p className="text-sm font-semibold text-orange-600">{formatCurrency(dailyExpense)}</p>
                    </div>

                    <div className="flex justify-between items-center bg-green-50 dark:bg-green-900/20 px-2 py-1 rounded-lg">
                        <div className="flex items-center gap-1.5">
                            <p className="text-xs text-gray-700 dark:text-gray-300">Budget Left</p>
                        </div>
                        <p className={`text-sm font-semibold ${totalBudgetRemaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {formatCurrency(Math.abs(totalBudgetRemaining))}
                        </p>
                    </div>
                </div>
            </div>

            {/* Method 1: Target Based - Enhanced */}
            <div className="mt-1">
                <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-xs">🎯</span>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Target Analysis</p>
                </div>

                <div className="space-y-1.5 bg-blue-50 dark:bg-blue-900/20 rounded-lg px-2 py-1">
                    <div className="flex justify-between items-center">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Target (Day {daysElapsed})</p>
                        <p className="text-sm font-semibold text-blue-600">{formatCurrency(targetAmount)}</p>
                    </div>

                    <div className="flex justify-between items-center">
                        <p className="text-xs text-gray-600 dark:text-gray-400">Variance</p>
                        <p className={`text-sm font-semibold ${remainingFromTarget >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {remainingFromTarget >= 0 ? '+' : ''}{formatCurrency(remainingFromTarget)}
                        </p>
                    </div>

                    <div className="pt-1 border-t border-blue-200 dark:border-blue-800">
                        <div className='flex justify-between items-center mb-1.5'>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Target Progress</p>
                            <p className={`text-sm font-semibold ${percentageSpent > 100 ? 'text-red-600' : percentageSpent > 80 ? 'text-orange-600' : 'text-green-600'}`}>
                                {percentageSpent.toFixed(1)}%
                            </p>
                        </div>
                        <div className="relative h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div
                                className={`h-full transition-all duration-300 ${percentageSpent > 100 ? 'bg-red-500' : percentageSpent > 80 ? 'bg-orange-500' : 'bg-green-500'}`}
                                style={{ width: `${Math.min(percentageSpent, 100)}%` }}
                            />
                        </div>
                        {remainingFromTarget >= 0 && (
                            <p className="text-xs text-green-600 dark:text-green-400 mt-1 font-medium">
                                ✓ Under target by {formatCurrency(remainingFromTarget)}
                            </p>
                        )}
                        {remainingFromTarget < 0 && (
                            <p className="text-xs text-red-600 dark:text-red-400 mt-1 font-medium">
                                ⚠ Over target by {formatCurrency(Math.abs(remainingFromTarget))}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Method 2: Future Planning - Enhanced */}
            <div className="mt-1 pt-1 border-t-2 border-gray-200 dark:border-gray-700">
                <div className="flex items-center gap-1.5 mb-1">
                    <span className="text-sm">🔮</span>
                    <p className="text-xs font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide">Future Planning</p>
                </div>

                <div className="space-y-1.5 bg-purple-50 dark:bg-purple-900/20 rounded-lg p-2">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs">⏳</span>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Days Remaining</p>
                        </div>
                        <p className="text-sm font-semibold text-gray-900 dark:text-white">
                            {daysRemainingFromHover} {daysRemainingFromHover === 1 ? 'day' : 'days'}
                        </p>
                    </div>

                    <div className="flex justify-between items-center pt-1.5 border-t border-purple-200 dark:border-purple-800">
                        <div className="flex items-center gap-1.5">
                            <span className="text-xs">💡</span>
                            <p className="text-xs text-gray-600 dark:text-gray-400">Suggested Daily</p>
                        </div>
                        <p className={`text-sm font-bold ${suggestedDailyForRest >= periodStats.daily_budget * 1.2 ? 'text-red-600' : suggestedDailyForRest >= periodStats.daily_budget ? 'text-orange-600' : 'text-green-600'}`}>
                            {formatCurrency(Math.abs(suggestedDailyForRest))}
                        </p>
                    </div>

                    {/* Actionable Insight */}
                    <div className="mt-2 pt-2 border-t border-purple-200 dark:border-purple-800">
                        {suggestedDailyForRest < 0 ? (
                            <div className="flex items-start gap-1.5 bg-red-100 dark:bg-red-900/30 px-2 py-1.5 rounded">
                                <span className="text-xs mt-0.5">⚠️</span>
                                <p className="text-xs text-red-700 dark:text-red-300 font-medium">
                                    Budget exceeded! Consider adjusting spending.
                                </p>
                            </div>
                        ) : suggestedDailyForRest > periodStats.daily_budget * 1.2 ? (
                            <div className="flex items-start gap-1.5 bg-red-100 dark:bg-red-900/30 px-2 py-1.5 rounded">
                                <span className="text-xs mt-0.5">🔥</span>
                                <p className="text-xs text-red-700 dark:text-red-300 font-medium">
                                    High alert! Need to spend {formatCurrency(suggestedDailyForRest - periodStats.daily_budget)} more per day.
                                </p>
                            </div>
                        ) : suggestedDailyForRest > periodStats.daily_budget ? (
                            <div className="flex items-start gap-1.5 bg-orange-100 dark:bg-orange-900/30 px-2 py-1.5 rounded">
                                <span className="text-xs mt-0.5">⚡</span>
                                <p className="text-xs text-orange-700 dark:text-orange-300 font-medium">
                                    Increase needed: +{formatCurrency(suggestedDailyForRest - periodStats.daily_budget)}/day
                                </p>
                            </div>
                        ) : (
                            <div className="flex items-start gap-1.5 bg-green-100 dark:bg-green-900/30 px-2 py-1.5 rounded">
                                <span className="text-xs mt-0.5">✨</span>
                                <p className="text-xs text-green-700 dark:text-green-300 font-medium">
                                    Great! You can spend {formatCurrency(periodStats.daily_budget - suggestedDailyForRest)} more per day.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export const PieChartTooltip = ({ active, payload }: any) => {
    if (!active || !payload || !payload.length) {
        return null;
    }

    return (
        <div className="bg-white dark:bg-gray-800 p-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
            <p className="text-xs font-semibold text-gray-900 dark:text-white">{payload[0].name}</p>
            <p className="text-xs text-gray-600 dark:text-gray-400">{formatCurrency(payload[0].value)}</p>
            <p className="text-xs text-gray-500 dark:text-gray-500">{payload[0].payload.percentage}%</p>
        </div>
    );
};
