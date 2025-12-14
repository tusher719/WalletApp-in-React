// resources/js/pages/wallets/Account/Activity/BalanceChart.tsx
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: BalanceChart.tsx
Version: v5.0.0
Last Updated: 2025-01-17
========================================
*/

import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ArrowRightLeft, Wallet } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';

// ✅ Enhanced Chart with Future Dates
function BalanceTrendChart({ data, currency, groupBy, currentBalance }) {
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            const isFuture = data.isFuture;

            return (
                <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <p className="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                        {data.label}
                        {isFuture && <span className="ml-2 text-orange-500">(Future)</span>}
                    </p>

                    {/* Current Account Balance */}
                    <div className="mb-2 border-b border-gray-200 pb-2 dark:border-gray-700">
                        <div className="flex items-center gap-2">
                            <Wallet className="h-3 w-3 text-blue-600" />
                            <span className="text-xs font-semibold text-gray-600 dark:text-gray-400">Account Balance</span>
                            <span className="ml-auto text-sm font-bold text-blue-600">
                                {currency} {currentBalance.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                            </span>
                        </div>
                    </div>

                    {!isFuture && (
                        <div className="space-y-1">
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-blue-500"></div>
                                <span className="text-xs text-gray-600 dark:text-gray-400">Balance</span>
                                <span className="ml-auto text-sm font-bold text-gray-900 dark:text-white">
                                    {currency} {data.balance.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-green-500"></div>
                                <span className="text-xs text-gray-600 dark:text-gray-400">Income</span>
                                <span className="ml-auto text-sm font-medium text-green-600">
                                    {currency} {data.income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="h-2 w-2 rounded-full bg-red-500"></div>
                                <span className="text-xs text-gray-600 dark:text-gray-400">Expense</span>
                                <span className="ml-auto text-sm font-medium text-red-600">
                                    {currency} {data.expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </span>
                            </div>
                        </div>
                    )}

                    {isFuture && (
                        <p className="text-xs italic text-gray-500">No data available yet</p>
                    )}
                </div>
            );
        }
        return null;
    };

    return (
        <div className="relative">
            <ResponsiveContainer width="100%" height={350}>
                <ComposedChart
                    data={data}
                    margin={{ top: 20, right: 20, left: 0, bottom: groupBy === 'daily' ? 80 : 20 }}
                >
                    <defs>
                        <linearGradient id="colorBalance" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                            <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                        <linearGradient id="colorFuture" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#9ca3af" stopOpacity={0.1}/>
                            <stop offset="95%" stopColor="#9ca3af" stopOpacity={0}/>
                        </linearGradient>
                    </defs>

                    <CartesianGrid
                        strokeDasharray="3 3"
                        stroke="#e5e7eb"
                        className="dark:stroke-gray-700"
                        vertical={false}
                    />

                    <XAxis
                        dataKey="displayLabel"
                        stroke="#9ca3af"
                        tick={{ fill: '#6b7280', fontSize: 11 }}
                        tickLine={false}
                        axisLine={{ stroke: '#e5e7eb' }}
                        angle={groupBy === 'daily' ? -45 : 0}
                        textAnchor={groupBy === 'daily' ? 'end' : 'middle'}
                        height={groupBy === 'daily' ? 80 : 50}
                        interval={groupBy === 'daily' ? 'preserveStartEnd' : 0}
                    />

                    <YAxis
                        stroke="#9ca3af"
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                        tickLine={false}
                        axisLine={{ stroke: '#e5e7eb' }}
                        tickFormatter={(value) => {
                            if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
                            return value;
                        }}
                    />

                    <Tooltip content={<CustomTooltip />} />

                    {/* Zero reference line */}
                    <Line
                        type="monotone"
                        dataKey={() => 0}
                        stroke="#e5e7eb"
                        strokeWidth={1}
                        dot={false}
                        strokeDasharray="5 5"
                    />

                    {/* Area fill - conditional based on future */}
                    <Area
                        type="monotone"
                        dataKey="balance"
                        fill="url(#colorBalance)"
                        stroke="none"
                    />

                    {/* Balance line with conditional styling */}
                    <Line
                        type="monotone"
                        dataKey="balance"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={(props) => {
                            const { cx, cy, payload } = props;
                            return (
                                <circle
                                    cx={cx}
                                    cy={cy}
                                    r={payload.isFuture ? 2 : 4}
                                    fill={payload.isFuture ? '#9ca3af' : '#3b82f6'}
                                    opacity={payload.isFuture ? 0.3 : 1}
                                />
                            );
                        }}
                        activeDot={{ r: 6, fill: '#2563eb' }}
                        strokeDasharray={(props) => {
                            return props.isFuture ? '5 5' : '0';
                        }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}

export default function BalanceChart({ account, stats, dailyTrend, monthlyTrend, groupBy = 'monthly', previousPeriod }) {
    const chartData = groupBy === 'daily' ? dailyTrend : monthlyTrend;
    const netBalance = stats.total_income - stats.total_expense + stats.total_transfers_in - stats.total_transfers_out;
    const currentBalance = parseFloat(account.amount);

    // Calculate % change
    const calculatePercentChange = (current, previous) => {
        if (!previous || previous === 0) return null;
        return ((current - previous) / Math.abs(previous)) * 100;
    };

    const incomeChange = calculatePercentChange(stats.total_income, previousPeriod?.total_income);
    const expenseChange = calculatePercentChange(stats.total_expense, previousPeriod?.total_expense);
    const netChange = calculatePercentChange(netBalance, previousPeriod?.net);

    // Percentage Badge Component
    const PercentBadge = ({ value, inverse = false, compact = false }) => {
        if (value === null) return <span className="text-xs text-gray-400">N/A</span>;

        const isPositive = value > 0;
        const isGood = inverse ? !isPositive : isPositive;
        const color = isGood ? 'text-green-600' : 'text-red-600';
        const bgColor = isGood ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30';

        if (compact) {
            // Compact version for chart left side
            return (
                <span className={`inline-flex items-center gap-0.5 text-xs font-bold ${color}`}>
                    {isPositive ? '↑' : '↓'} {Math.abs(value).toFixed(1)}%
                </span>
            );
        }

        // Full version for stats cards
        return (
            <span className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold ${bgColor} ${color}`}>
                {isPositive ? '↑' : '↓'} {Math.abs(value).toFixed(1)}%
            </span>
        );
    };

    return (
        <div className="space-y-4">
            {/* Stats Grid with % Comparison */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                <Card className="overflow-hidden py-0">
                    <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-4 text-white">
                        <div className="flex items-start justify-between">
                            <div className="flex items-center justify-between">
                                <Wallet className="h-5 w-5 opacity-80" />
                                <p className="text-sm font-semibold ml-2">Current Balance</p>
                            </div>
                            <p className="text-2xl font-bold">
                                ৳{currentBalance.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                <p className="text-[9.5px] opacity-90">{account.currency}</p>
                            </p>
                        </div>
                    </div>
                </Card>

                <Card className="overflow-hidden py-0">
                    <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-4 text-white">
                        <div className="flex items-start justify-between">
                            <div>
                                <div className="flex items-center justify-between">
                                    <TrendingUp className="h-5 w-5 opacity-80" />
                                    <p className="text-sm font-semibold ml-2">Total Income</p>
                                </div>
                                <div className="ml-8 mt-1">
                                    <PercentBadge value={incomeChange} />
                                </div>
                            </div>
                            <div className='flex flex-col'>
                                <p className="mt-2 text-2xl font-bold">
                                    ৳{stats.total_income.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </p>

                            </div>
                        </div>

                    </div>
                </Card>

                <Card className="overflow-hidden py-0">
                    <div className="bg-gradient-to-br from-red-500 to-rose-500 p-4 text-white">
                        <div className='flex items-start justify-between'>
                            <div>
                                <div className="flex items-center justify-between">
                                    <TrendingDown className="h-5 w-5 opacity-80" />
                                    <p className="text-sm font-semibold ml-2">Total Expense</p>
                                </div>
                                <div className="ml-8 mt-1">
                                    <PercentBadge value={expenseChange} inverse={true} />
                                </div>
                            </div>
                            <div className='flex flex-col'>
                                <p className="mt-2 text-2xl font-bold">
                                    ৳{stats.total_expense.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </p>

                            </div>
                        </div>
                    </div>
                </Card>

                <Card className="overflow-hidden py-0">
                    <div className={`p-4 text-white ${
                        netBalance >= 0
                            ? 'bg-gradient-to-br from-purple-500 to-pink-500'
                            : 'bg-gradient-to-br from-orange-500 to-red-500'
                    }`}>
                        <div className='flex items-start justify-between'>
                            <div>
                                <div className="flex items-center justify-between">
                                    <ArrowRightLeft className="h-5 w-5 opacity-80" />
                                    <p className="text-sm font-semibold ml-2">Net Balance</p>
                                </div>
                                <div className="ml-8 mt-1">
                                    <PercentBadge value={netChange} />
                                </div>
                            </div>
                            <div className='flex flex-col'>
                                <p className="mt-2 text-2xl font-bold">
                                    ৳{netBalance.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                </p>
                            </div>
                        </div>
                    </div>
                </Card>
            </div>

            {/* Transfer Stats */}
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

            {/* Chart */}
            <Card className="p-4">
                <div className="mb-2 flex items-start justify-between">
                    {/* Left: Preset Name + Date Range + Percentage Comparison */}
                    <div className="space-y-3">
                        <div>
                            <p className="text-xl font-bold text-gray-900 dark:text-white">
                                {groupBy === 'daily' ? 'Daily' : 'Monthly'} Trend
                            </p>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                {chartData.length} {groupBy === 'daily' ? 'days' : 'months'}
                            </p>
                        </div>

                        {/* Percentage Comparison */}
                        {/* <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center gap-1.5 rounded-sm bg-green-50 px-2 py-1 dark:bg-green-900/20">
                                <TrendingUp className="h-3 w-3 text-green-600" />
                                <span className="text-xs font-medium text-green-700 dark:text-green-400">
                                    Income:
                                </span>
                                <PercentBadge value={incomeChange} compact />
                            </div>

                            <div className="flex items-center gap-1.5 rounded-sm bg-red-50 px-2 py-1 dark:bg-red-900/20">
                                <TrendingDown className="h-3 w-3 text-red-600" />
                                <span className="text-xs font-medium text-red-700 dark:text-red-400">
                                    Expense:
                                </span>
                                <PercentBadge value={expenseChange} inverse compact />
                            </div>

                            <div className="flex items-center gap-1.5 rounded- bg-purple-50 px-2 py-1 dark:bg-purple-900/20">
                                <ArrowRightLeft className="h-3 w-3 text-purple-600" />
                                <span className="text-xs font-medium text-purple-700 dark:text-purple-400">
                                    Net:
                                </span>
                                <PercentBadge value={netChange} compact />
                            </div>
                        </div> */}
                    </div>

                    {/* Right: Legend */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Actual</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <div className="h-3 w-3 rounded-full bg-gray-400"></div>
                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Future</span>
                        </div>
                    </div>
                </div>

                {chartData && chartData.length > 0 ? (
                    <BalanceTrendChart
                        data={chartData}
                        currency={account.currency}
                        groupBy={groupBy}
                        currentBalance={currentBalance}
                    />
                ) : (
                    <div className="flex h-64 items-center justify-center rounded-lg bg-gray-50 dark:bg-gray-900">
                        <div className="text-center">
                            <p className="text-gray-500 dark:text-gray-400">No transaction data available</p>
                            <p className="mt-1 text-sm text-gray-400 dark:text-gray-500">
                                Start adding transactions to see trends
                            </p>
                        </div>
                    </div>
                )}
            </Card>

            {/* Summary */}
            <Card className="p-4">
                <h3 className="mb-4 text-lg font-bold text-gray-900 dark:text-white">Summary</h3>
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
