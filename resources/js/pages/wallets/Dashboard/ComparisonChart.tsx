import React, { useState } from 'react';
import { TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

interface Props {
    comparison: {
        current: any;
        previous: any;
        year_ago: any;
    };
    dateRange: { start: string; end: string; label: string };
}

type TabType = 'cash_flow' | 'expense' | 'income';

export default function ComparisonChart({ comparison, dateRange }: Props) {
    const [activeTab, setActiveTab] = useState<TabType>('cash_flow');

    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const formatDate = (dateStr: string) => {
        const date = new Date(dateStr);
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    const getChartData = () => {
        const dataKey = activeTab === 'cash_flow' ? 'cash_flow' :
                       activeTab === 'expense' ? 'total_expense' : 'total_income';

        return [
            {
                period: 'Same Period\nYear Ago',
                value: comparison.year_ago[dataKey],
                label: 'Same period a year ago',
            },
            {
                period: 'Previous\nPeriod',
                value: comparison.previous[dataKey],
                label: 'Previous period',
            },
            {
                period: 'Current\nPeriod',
                value: comparison.current[dataKey],
                label: dateRange.label,
            },
        ];
    };

    const chartData = getChartData();

    const getLineColor = () => {
        if (activeTab === 'cash_flow') return '#6366f1';
        if (activeTab === 'expense') return '#ef4444';
        return '#10b981';
    };

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white mb-1">{data.period} Period</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{data.label}</p>
                    <p className={`text-sm font-bold ${data.value >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                        {data.value >= 0 ? '+' : ''}{formatCurrency(data.value)}
                    </p>
                </div>
            );
        }
        return null;
    };

    const tabs = [
        {
            key: 'cash_flow' as TabType,
            label: 'Cash Flow',
            icon: ArrowRightLeft,
            color: 'indigo'
        },
        {
            key: 'expense' as TabType,
            label: 'Expense',
            icon: TrendingDown,
            color: 'red'
        },
        {
            key: 'income' as TabType,
            label: 'Income',
            icon: TrendingUp,
            color: 'green'
        },
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            {/* Header with Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between px-4 py-3">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">Period Comparison</h3>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 px-4 pb-3">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.key;
                        return (
                            <button
                                key={tab.key}
                                onClick={() => setActiveTab(tab.key)}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                                    isActive
                                        ? `bg-${tab.color}-50 dark:bg-${tab.color}-900/20 text-${tab.color}-600 dark:text-${tab.color}-400 shadow-sm`
                                        : 'bg-gray-50 dark:bg-gray-700 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-600'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Chart */}
            <div className="p-4">
                <ResponsiveContainer width="100%" height={200}>
                    <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" vertical={false} />

                        <XAxis
                            dataKey="period"
                            stroke="#9ca3af"
                            tick={{ fill: '#6b7280', fontSize: 11 }}
                            tickLine={false}
                            axisLine={{ stroke: '#e5e7eb' }}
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

                        <Line
                            type="monotone"
                            dataKey="value"
                            stroke={getLineColor()}
                            strokeWidth={3}
                            dot={{ fill: getLineColor(), r: 5 }}
                            activeDot={{ r: 7 }}
                        />
                    </LineChart>
                </ResponsiveContainer>

                {/* Stats Cards */}
                <div className="grid grid-cols-3 gap-3 mt-4">
                    {chartData.map((item, index) => (
                        <div
                            key={index}
                            className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3 text-center"
                        >
                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{item.period}</p>
                            <p className={`text-lg font-bold ${item.value >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                                {item.value >= 0 ? '+' : ''}{formatCurrency(item.value)}
                            </p>
                            <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">{item.period}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
