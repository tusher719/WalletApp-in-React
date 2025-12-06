// resources/js/components/Budget/DailySpendingChart.tsx
import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { EnhancedTooltip } from './EnhancedTooltip';
import { Budget, PeriodStats } from './types';

interface DailySpendingChartProps {
    chartData: any[];
    periodStats: PeriodStats;
    budget: Budget;
}

export const DailySpendingChart: React.FC<DailySpendingChartProps> = ({ chartData, periodStats, budget }) => {
    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Daily Spending Trend</h3>
            {chartData.length > 0 ? (
                <ResponsiveContainer width="100%" height={250}>
                    <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis
                            dataKey="label"
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            angle={-45}
                            textAnchor="end"
                            height={60}
                        />
                        <YAxis
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            tickFormatter={(value) => `৳${value}`}
                        />
                        <Tooltip content={<EnhancedTooltip periodStats={periodStats} budget={budget} allData={chartData} />} />
                        <Line
                            type="monotone"
                            dataKey="amount"
                            stroke="#3b82f6"
                            strokeWidth={2}
                            dot={{ fill: '#3b82f6', r: 3 }}
                            connectNulls={false}
                        />
                    </LineChart>
                </ResponsiveContainer>
            ) : (
                <p className="text-center text-gray-500 dark:text-gray-400 py-12 text-sm">No spending data</p>
            )}
        </div>
    );
};
