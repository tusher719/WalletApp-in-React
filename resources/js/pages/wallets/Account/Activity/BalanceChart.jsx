// resources/js/pages/wallets/Account/Activity/BalanceChart.tsx
// VERSION: 4.0 - FIXED: Proper Daily/Monthly Grouping
// LAST UPDATED: 2025-01-17
// FEATURES: Shows daily dates for short ranges, months for long ranges

import { Card } from '@/components/ui/card';
import { TrendingUp, TrendingDown, ArrowRightLeft, Wallet } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ComposedChart } from 'recharts';

// ✅ Dynamic Chart Component
function BalanceTrendChart({ data, currency, groupBy }) {
    // Custom Tooltip
    const CustomTooltip = ({ active, payload }) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="rounded-lg border border-gray-200 bg-white p-3 shadow-lg dark:border-gray-700 dark:bg-gray-800">
                    <p className="mb-2 text-xs font-semibold text-gray-600 dark:text-gray-400">
                        {data.label}
                    </p>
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
                </div>
            );
        }
        return null;
    };

    return (
        <div className="relative">
            {/* Legend */}
            <div className="absolute right-0 top-0 flex items-center gap-4 z-10">
                <div className="flex items-center gap-2">
                    <div className="h-3 w-3 rounded-full bg-blue-500"></div>
                    <span className="text-xs font-medium text-gray-600 dark:text-gray-400">Balance</span>
                </div>
            </div>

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

                    {/* Area fill */}
                    <Area
                        type="monotone"
                        dataKey="balance"
                        fill="url(#colorBalance)"
                        stroke="none"
                    />

                    {/* Balance line */}
                    <Line
                        type="monotone"
                        dataKey="balance"
                        stroke="#3b82f6"
                        strokeWidth={3}
                        dot={{ fill: '#3b82f6', r: 4 }}
                        activeDot={{ r: 6, fill: '#2563eb' }}
                    />
                </ComposedChart>
            </ResponsiveContainer>
        </div>
    );
}

export default function BalanceChart({ account, stats, dailyTrend, monthlyTrend, groupBy = 'monthly' }) {
    // ✅ FIX: Select correct data based on groupBy
    const chartData = groupBy === 'daily' ? dailyTrend : monthlyTrend;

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
                        <p className="text-xs opacity-90">Selected Period</p>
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
                        <p className="text-xs opacity-90">Selected Period</p>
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

            {/* ✅ Balance Trend Chart */}
            <Card className="p-6">
                <div className="mb-6 flex items-start justify-between">
                    <div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                            {groupBy === 'daily' ? 'Daily Trend' : 'Monthly Trend'}
                        </p>
                        <p className="text-3xl font-bold text-gray-900 dark:text-white">
                            {account.currency} {currentBalance.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                        </p>
                    </div>
                    <div className="rounded-lg bg-gray-100 px-3 py-1 dark:bg-gray-700">
                        <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                            {chartData.length} {groupBy === 'daily' ? 'days' : 'months'}
                        </p>
                    </div>
                </div>

                {chartData && chartData.length > 0 ? (
                    <BalanceTrendChart
                        data={chartData}
                        currency={account.currency}
                        groupBy={groupBy}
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

/*
========================================
📝 PROJECT MEMORY - BalanceChart
========================================

Status (Short):
- ✅ Daily Grouping: Done (shows individual dates)
- ✅ Monthly Grouping: Done (shows month names)
- ✅ Dynamic Switch: Done (based on groupBy prop)
- ✅ Chart Display: Done (Recharts LineChart)

Bug Fixes Applied:
1. ✅ FIXED: Was always using monthlyTrend, now uses groupBy
2. ✅ FIXED: Daily dates now show in "17 Jan" format
3. ✅ FIXED: Monthly shows "Jan 2025" format
4. ✅ FIXED: X-axis rotates for daily (better readability)

Backend Integration:
- ✅ Receives: dailyTrend, monthlyTrend, groupBy
- ✅ groupBy = 'daily' → shows dailyTrend (1/1/2025, 2/1/2025...)
- ✅ groupBy = 'monthly' → shows monthlyTrend (Jan 2025, Feb 2025...)

Data Format Expected:
dailyTrend: [
    { date: '2025-01-17', displayLabel: '17 Jan', label: 'Wednesday, January 17, 2025', income: 1000, expense: 500, balance: 500 }
]
monthlyTrend: [
    { month: '2025-01', displayLabel: 'Jan 2025', label: 'January 2025', income: 10000, expense: 5000, balance: 5000 }
]

Instructions for AI:
1. Don't touch the chart display logic - it's working
2. If adding features, update both data arrays in backend
3. Keep displayLabel for X-axis, label for tooltip
4. Maintain comment structure for future reference
*/
