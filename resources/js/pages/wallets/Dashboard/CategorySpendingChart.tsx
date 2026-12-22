import React, { useState } from 'react';
import { PieChart, TrendingDown, TrendingUp } from 'lucide-react';
import { PieChart as RechartsPie, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';

interface Category {
    id: number;
    name: string;
    icon: string;
    color: string;
    total: number;
    count: number;
    percentage: number;
}

interface Props {
    topCategories: Category[];
    totalExpense: number;
    totalIncome: number;
}

export default function CategorySpendingChart({ topCategories, totalExpense, totalIncome }: Props) {
    const [activeTab, setActiveTab] = useState<'chart' | 'list'>('chart');

    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;
            return (
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <div className="flex items-center gap-2 mb-2">
                        <div
                            className="w-8 h-8 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${data.color}15` }}
                        >
                            <IconDisplay
                                iconName={data.icon}
                                size="sm"
                                className="w-4 h-4"
                                style={{ color: data.color }}
                                showTooltip={false}
                            />
                        </div>
                        <p className="text-xs font-semibold text-gray-900 dark:text-white">{data.name}</p>
                    </div>
                    <div className="space-y-1">
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Amount</span>
                            <span className="text-sm font-bold text-red-600">{formatCurrency(data.total)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Percentage</span>
                            <span className="text-xs font-bold text-gray-900 dark:text-white">{data.percentage}%</span>
                        </div>
                        <div className="flex items-center justify-between gap-4">
                            <span className="text-xs text-gray-600 dark:text-gray-400">Transactions</span>
                            <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{data.count}</span>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    };

    const renderCustomLabel = (entry: any) => {
        return `${entry.percentage}%`;
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700">
            {/* Header */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between px-4 py-3">
                    <div className="flex items-center gap-2">
                        <div className="w-7 h-7 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg flex items-center justify-center">
                            <PieChart className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                        </div>
                        <div>
                            <h3 className="text-sm font-bold text-gray-900 dark:text-white">Spending by Categories</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">Top {topCategories.length} categories</p>
                        </div>
                    </div>

                    {/* Tab Toggle */}
                    <div className="flex gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
                        <button
                            onClick={() => setActiveTab('chart')}
                            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                activeTab === 'chart'
                                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400'
                            }`}
                        >
                            Chart
                        </button>
                        <button
                            onClick={() => setActiveTab('list')}
                            className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                                activeTab === 'list'
                                    ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                    : 'text-gray-600 dark:text-gray-400'
                            }`}
                        >
                            List
                        </button>
                    </div>
                </div>

                {/* Summary Stats */}
                <div className="grid grid-cols-2 gap-3 px-4 pb-3">
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-2 text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                            <TrendingUp className="w-3 h-3 text-green-600 dark:text-green-400" />
                            <span className="text-[10px] font-medium text-green-700 dark:text-green-400">Income</span>
                        </div>
                        <p className="text-sm font-bold text-green-600 dark:text-green-400">{formatCurrency(totalIncome)}</p>
                    </div>
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-2 text-center">
                        <div className="flex items-center justify-center gap-1 mb-1">
                            <TrendingDown className="w-3 h-3 text-red-600 dark:text-red-400" />
                            <span className="text-[10px] font-medium text-red-700 dark:text-red-400">Expense</span>
                        </div>
                        <p className="text-sm font-bold text-red-600 dark:text-red-400">{formatCurrency(totalExpense)}</p>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4">
                {topCategories.length > 0 ? (
                    <>
                        {activeTab === 'chart' ? (
                            // Pie Chart View
                            <div className="flex flex-col items-center">
                                <ResponsiveContainer width="100%" height={220}>
                                    <RechartsPie>
                                        <Pie
                                            data={topCategories as any[]}
                                            dataKey="total"
                                            nameKey="name"
                                            cx="50%"
                                            cy="50%"
                                            outerRadius={80}
                                            label={renderCustomLabel}
                                            labelLine={false}
                                        >
                                            {topCategories.map((entry, index) => (
                                                <Cell key={`cell-${index}`} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip content={<CustomTooltip />} />
                                    </RechartsPie>
                                </ResponsiveContainer>

                                {/* Legend */}
                                <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
                                    {topCategories.map((category, index) => (
                                        <div key={index} className="flex items-center gap-1.5">
                                            <div
                                                className="w-3 h-3 rounded-sm"
                                                style={{ backgroundColor: category.color }}
                                            />
                                            <span className="text-xs font-medium text-gray-600 dark:text-gray-400">
                                                {category.name}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            // List View
                            <div className="space-y-2">
                                {topCategories.map((category, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-3 p-2 bg-gray-50 dark:bg-gray-700 rounded-lg"
                                    >
                                        <div
                                            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
                                            style={{ backgroundColor: `${category.color}15` }}
                                        >
                                            <IconDisplay
                                                iconName={category.icon}
                                                size="sm"
                                                className="w-5 h-5"
                                                style={{ color: category.color }}
                                                showTooltip={false}
                                            />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-semibold text-gray-900 dark:text-white truncate">
                                                    {category.name}
                                                </span>
                                                <span className="text-xs font-bold text-gray-700 dark:text-gray-300 ml-2">
                                                    {formatCurrency(category.total)}
                                                </span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <div className="flex-1 h-1.5 bg-gray-200 dark:bg-gray-600 rounded-full overflow-hidden">
                                                    <div
                                                        className="h-full rounded-full transition-all duration-300"
                                                        style={{
                                                            width: `${category.percentage}%`,
                                                            backgroundColor: category.color
                                                        }}
                                                    />
                                                </div>
                                                <span className="text-[10px] font-semibold text-gray-500 dark:text-gray-400 w-10 text-right">
                                                    {category.percentage}%
                                                </span>
                                            </div>
                                            <p className="text-[10px] text-gray-500 dark:text-gray-400 mt-0.5">
                                                {category.count} transactions
                                            </p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </>
                ) : (
                    <div className="text-center py-8">
                        <PieChart className="w-10 h-10 text-gray-300 dark:text-gray-600 mx-auto mb-2" />
                        <p className="text-xs text-gray-500 dark:text-gray-400">No category data available</p>
                    </div>
                )}
            </div>
        </div>
    );
}
