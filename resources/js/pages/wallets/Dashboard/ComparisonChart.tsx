import React, { useState } from 'react';
import { TrendingUp, TrendingDown, ArrowRightLeft } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend, Area } from 'recharts';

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
        return `BDT ${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const formatShortCurrency = (amount: number) => {
        const abs = Math.abs(amount);
        if (abs >= 1000) return `${(amount / 1000).toFixed(1)}K`;
        return amount.toString();
    };

    // ✅ Generate aligned comparison data using day index
    const generateTimeSeriesData = () => {
        const dataKey = activeTab === 'cash_flow' ? 'cash_flow_data' :
                       activeTab === 'expense' ? 'expense_data' : 'income_data';

        const currentData = comparison.current[dataKey] || [];
        const previousData = comparison.previous[dataKey] || [];
        const yearAgoData = comparison.year_ago[dataKey] || [];

        console.log('📊 Data lengths:', {
            current: currentData.length,
            previous: previousData.length,
            yearAgo: yearAgoData.length
        });

        // Use current period length as reference
        if (currentData.length === 0) {
            return [];
        }

        // Map all periods by index (day number)
        const result = currentData.map((currentDay, index) => {
            const date = new Date(currentDay.date);
            const month = date.toLocaleDateString('en-US', { month: 'numeric' });
            const day = date.toLocaleDateString('en-US', { day: 'numeric' });

            return {
                date: currentDay.date,
                displayDate: `${month}/${day}`,
                dayIndex: index + 1,
                current: currentDay.amount,
                previous: previousData[index]?.amount ?? null,
                yearAgo: yearAgoData[index]?.amount ?? null,
            };
        });

        console.log('📊 Generated', result.length, 'aligned points');

        return result;
    };

    const chartData = generateTimeSeriesData();

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;

            return (
                <div className="bg-white dark:bg-gray-800 p-3 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 min-w-[200px]">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white mb-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                        Day {data.dayIndex}
                    </p>
                    <div className="space-y-2">
                        {data.current !== null && (
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-blue-500" />
                                    <span className="text-xs text-gray-600 dark:text-gray-400">Current</span>
                                </div>
                                <span className={`text-xs font-bold ${data.current >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(data.current)}
                                </span>
                            </div>
                        )}

                        {data.previous !== null && (
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-pink-500" />
                                    <span className="text-xs text-gray-600 dark:text-gray-400">Previous</span>
                                </div>
                                <span className={`text-xs font-bold ${data.previous >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(data.previous)}
                                </span>
                            </div>
                        )}

                        {data.yearAgo !== null && (
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-orange-500" />
                                    <span className="text-xs text-gray-600 dark:text-gray-400">Year Ago</span>
                                </div>
                                <span className={`text-xs font-bold ${data.yearAgo >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                    {formatCurrency(data.yearAgo)}
                                </span>
                            </div>
                        )}
                    </div>
                </div>
            );
        }
        return null;
    };

    const tabs = [
        { key: 'cash_flow' as TabType, label: 'Cash flow', icon: ArrowRightLeft },
        { key: 'expense' as TabType, label: 'Expense', icon: TrendingDown },
        { key: 'income' as TabType, label: 'Income', icon: TrendingUp },
    ];

    const getCurrentTotal = () => {
        const key = activeTab === 'cash_flow' ? 'cash_flow' : activeTab === 'expense' ? 'total_expense' : 'total_income';
        return comparison.current[key] || 0;
    };

    const getPreviousTotal = () => {
        const key = activeTab === 'cash_flow' ? 'cash_flow' : activeTab === 'expense' ? 'total_expense' : 'total_income';
        return comparison.previous[key] || 0;
    };

    const getYearAgoTotal = () => {
        const key = activeTab === 'cash_flow' ? 'cash_flow' : activeTab === 'expense' ? 'total_expense' : 'total_income';
        return comparison.year_ago[key] || 0;
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
            <div className="border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between px-4 py-3">
                    <h3 className="text-base font-bold text-gray-900 dark:text-white">Period to Period Comparison</h3>
                </div>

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
                                        ? 'bg-white dark:bg-gray-700 text-gray-900 dark:text-white shadow-sm border border-gray-200 dark:border-gray-600'
                                        : 'bg-transparent text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                                }`}
                            >
                                <Icon className="w-4 h-4" />
                                {tab.label}
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="p-4">
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                            <defs>
                                <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                                </linearGradient>
                            </defs>

                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-gray-700" vertical={false} />

                            <XAxis
                                dataKey="displayDate"
                                stroke="#9ca3af"
                                tick={{ fill: '#6b7280', fontSize: 10 }}
                                tickLine={false}
                                axisLine={{ stroke: '#e5e7eb' }}
                                interval="preserveStartEnd"
                            />

                            <YAxis
                                stroke="#9ca3af"
                                tick={{ fill: '#6b7280', fontSize: 11 }}
                                tickLine={false}
                                axisLine={{ stroke: '#e5e7eb' }}
                                tickFormatter={formatShortCurrency}
                            />

                            <Tooltip content={<CustomTooltip />} />

                            <Legend verticalAlign="top" height={40} iconType="circle" wrapperStyle={{ fontSize: '12px' }} />

                            <Area type="monotone" dataKey="current" fill="url(#currentGradient)" stroke="none" />

                            <Line
                                type="monotone"
                                dataKey="yearAgo"
                                name="Same period a year ago"
                                stroke="#f97316"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={false}
                                activeDot={{ r: 5 }}
                                connectNulls={true}
                            />

                            <Line
                                type="monotone"
                                dataKey="previous"
                                name="Previous period"
                                stroke="#ec4899"
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 5 }}
                                connectNulls={true}
                            />

                            <Line
                                type="monotone"
                                dataKey="current"
                                name="Current period"
                                stroke="#3b82f6"
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{ r: 6 }}
                                connectNulls={true}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex items-center justify-center h-[320px]">
                        <p className="text-sm text-gray-500 dark:text-gray-400">No comparison data available</p>
                    </div>
                )}

                <div className="grid grid-cols-3 gap-3 mt-4">
                    <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 rounded-lg p-3 border border-orange-200">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-3 h-3 rounded-full bg-orange-500" />
                            <p className="text-xs text-orange-700 font-medium">Year Ago</p>
                        </div>
                        <p className={`text-lg font-bold ${getYearAgoTotal() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {getYearAgoTotal() >= 0 ? '+' : ''}{formatCurrency(getYearAgoTotal())}
                        </p>
                    </div>

                    <div className="bg-gradient-to-br from-pink-50 to-rose-50 dark:from-pink-900/20 rounded-lg p-3 border border-pink-200">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-3 h-3 rounded-full bg-pink-500" />
                            <p className="text-xs text-pink-700 font-medium">Previous</p>
                        </div>
                        <p className={`text-lg font-bold ${getPreviousTotal() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {getPreviousTotal() >= 0 ? '+' : ''}{formatCurrency(getPreviousTotal())}
                        </p>
                    </div>

                    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 rounded-lg p-3 border border-blue-200">
                        <div className="flex items-center gap-2 mb-1">
                            <div className="w-3 h-3 rounded-full bg-blue-500" />
                            <p className="text-xs text-blue-700 font-medium">Current</p>
                        </div>
                        <p className={`text-lg font-bold ${getCurrentTotal() >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {getCurrentTotal() >= 0 ? '+' : ''}{formatCurrency(getCurrentTotal())}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
