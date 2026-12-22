import React, { useEffect } from 'react';
import { Activity } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';

interface Props {
    trendData: any[];
    selectedPeriod: string;
    dateRange: { start: string; end: string; label: string };
}

export default function SpendingChart({ trendData, selectedPeriod, dateRange }: Props) {

    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;

            if (data.isFuture) {
                return (
                    <div className="bg-white dark:bg-gray-800 p-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400">{data.label}</p>
                        <p className="text-xs text-gray-400 italic mt-1">No data yet</p>
                    </div>
                );
            }

            return (
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 min-w-[180px]">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white mb-2">{data.label}</p>
                    <div className="space-y-1">
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-green-500" />
                                <span className="text-xs text-gray-600 dark:text-gray-400">Income</span>
                            </div>
                            <span className="text-xs font-bold text-green-600">{formatCurrency(data.income)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <div className="flex items-center gap-2">
                                <div className="w-2 h-2 rounded-full bg-red-500" />
                                <span className="text-xs text-gray-600 dark:text-gray-400">Expense</span>
                            </div>
                            <span className="text-xs font-bold text-red-600">{formatCurrency(data.expense)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4 pt-1 border-t border-gray-200 dark:border-gray-700">
                            <span className="text-xs font-semibold text-gray-900 dark:text-white">Net</span>
                            <span className={`text-xs font-bold ${data.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                {data.net >= 0 ? '+' : ''}{formatCurrency(data.net)}
                            </span>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    };

    return (
        <div className="dashboard-panel h-full rounded-xl p-4 sm:p-5">
            {/* Header */}
            <div className="detail-title mb-4">
                <span className="detail-icon"><Activity size={17} /></span>
                <div>
                    <h3 className="text-sm font-semibold">Spending trend</h3>
                    <p className="text-xs text-muted-foreground mt-0.5">{dateRange.label} · Income and expenses</p>
                </div>
            </div>

            {/* Chart */}
            {trendData.some((point) => Number(point.income) !== 0 || Number(point.expense) !== 0) ? (
                <ResponsiveContainer width="100%" height={280}>
                    <ComposedChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 20 }}>
                        <defs>
                            <linearGradient id="incomeGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                            </linearGradient>
                            <linearGradient id="expenseGradient" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                                <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                            </linearGradient>
                        </defs>

                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" vertical={false} />

                        <XAxis
                            dataKey="displayLabel"
                            stroke="#9ca3af"
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            tickLine={false}
                            axisLine={{ stroke: '#e5e7eb' }}
                            angle={0}
                            textAnchor="middle"
                            height={32}
                            interval="preserveStartEnd" minTickGap={28}
                        />

                        <YAxis
                            stroke="#9ca3af"
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            tickLine={false}
                            axisLine={{ stroke: '#e5e7eb' }}
                            tickFormatter={(value) => {
                                if (value >= 1000) return `${(value / 1000).toFixed(0)}K`;
                                return value;
                            }}
                        />

                        <Tooltip content={<CustomTooltip />} />

                        {/* Income Area */}
                        <Area
                            type="linear"
                            dataKey="income"
                            fill="url(#incomeGradient)"
                            stroke="none"
                        />

                        {/* Expense Area */}
                        <Area
                            type="linear"
                            dataKey="expense"
                            fill="url(#expenseGradient)"
                            stroke="none"
                        />

                        {/* Income Line */}
                        <Line
                            type="linear"
                            dataKey="income"
                            stroke="#10b981"
                            strokeWidth={2}
                            dot={(props) => {
                                const { cx, cy, payload } = props;
                                return (
                                    <circle
                                        cx={cx}
                                        cy={cy}
                                        r={payload.isFuture || !payload.income ? 0 : 3}
                                        fill={payload.isFuture ? '#9ca3af' : '#10b981'}
                                        opacity={payload.isFuture ? 0.3 : 1}
                                    />
                                );
                            }}
                            activeDot={{ r: 5, fill: '#059669' }}
                        />

                        {/* Expense Line */}
                        <Line
                            type="linear"
                            dataKey="expense"
                            stroke="#ef4444"
                            strokeWidth={2}
                            dot={(props) => {
                                const { cx, cy, payload } = props;
                                return (
                                    <circle
                                        cx={cx}
                                        cy={cy}
                                        r={payload.isFuture || !payload.expense ? 0 : 3}
                                        fill={payload.isFuture ? '#9ca3af' : '#ef4444'}
                                        opacity={payload.isFuture ? 0.3 : 1}
                                    />
                                );
                            }}
                            activeDot={{ r: 5, fill: '#dc2626' }}
                        />
                    </ComposedChart>
                </ResponsiveContainer>
            ) : (
                <div className="flex min-h-[280px] flex-col items-center justify-center gap-2 text-center">
                    <p className="text-sm font-semibold text-neutral-700 dark:text-neutral-200">No activity in this period</p>
                    <p className="text-xs text-neutral-500 dark:text-neutral-400">Choose another date range to view your trend.</p>
                </div>
            )}

            {/* Legend */}
            <div className="flex items-center justify-center gap-6 mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-green-500" />
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Income</span>
                </div>
                <div className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-500" />
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Expense</span>
                </div>
            </div>
        </div>
    );
}
