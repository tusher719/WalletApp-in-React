import { ArrowRightLeft, TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Area, CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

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
        return `৳${Math.abs(amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const formatShortCurrency = (amount: number) => {
        const abs = Math.abs(amount || 0);
        if (abs >= 1000) return `${(amount / 1000).toFixed(1)}K`;
        return (amount || 0).toString();
    };

    // Generate aligned comparison data using day index
    const generateTimeSeriesData = () => {
        const dataKey = activeTab === 'cash_flow' ? 'cash_flow_data' : activeTab === 'expense' ? 'expense_data' : 'income_data';

        const currentData = comparison?.current?.[dataKey] || [];
        const previousData = comparison?.previous?.[dataKey] || [];
        const yearAgoData = comparison?.year_ago?.[dataKey] || [];

        // Use current period length as reference
        if (currentData.length === 0) {
            return [];
        }

        // Map all periods by index (day number)
        return currentData.map((currentDay: any, index: number) => {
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
    };

    const chartData = generateTimeSeriesData();

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            const data = payload[0].payload;

            return (
                <div className="min-w-[200px] rounded-xl border border-neutral-200 bg-white/95 p-3.5 shadow-xl backdrop-blur-md dark:border-neutral-700 dark:bg-neutral-850">
                    <p className="mb-2 border-b border-neutral-200 pb-1.5 text-xs font-bold text-neutral-900 dark:border-neutral-700 dark:text-white">
                        Day {data.dayIndex} ({data.displayDate})
                    </p>
                    <div className="space-y-2">
                        {data.current !== null && (
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                                    <span className="text-xs text-neutral-600 dark:text-neutral-300">Current</span>
                                </div>
                                <span className={`text-xs font-bold ${data.current >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                    {formatCurrency(data.current)}
                                </span>
                            </div>
                        )}

                        {data.previous !== null && (
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                                    <span className="text-xs text-neutral-600 dark:text-neutral-300">Previous</span>
                                </div>
                                <span className={`text-xs font-bold ${data.previous >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                                    {formatCurrency(data.previous)}
                                </span>
                            </div>
                        )}

                        {data.yearAgo !== null && (
                            <div className="flex items-center justify-between gap-4">
                                <div className="flex items-center gap-2">
                                    <div className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                                    <span className="text-xs text-neutral-600 dark:text-neutral-300">Year Ago</span>
                                </div>
                                <span className={`text-xs font-bold ${data.yearAgo >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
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
        return comparison?.current?.[key] || 0;
    };

    const getPreviousTotal = () => {
        const key = activeTab === 'cash_flow' ? 'cash_flow' : activeTab === 'expense' ? 'total_expense' : 'total_income';
        return comparison?.previous?.[key] || 0;
    };

    const getYearAgoTotal = () => {
        const key = activeTab === 'cash_flow' ? 'cash_flow' : activeTab === 'expense' ? 'total_expense' : 'total_income';
        return comparison?.year_ago?.[key] || 0;
    };

    return (
        <div className="overflow-hidden rounded-xl border border-neutral-200/80 bg-white shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
            <div className="border-b border-neutral-200/80 px-4 py-3 dark:border-neutral-800/80 sm:px-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white">Period to Period Comparison</h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{dateRange?.label || 'Comparison overview'}</p>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    onClick={() => setActiveTab(tab.key)}
                                    className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                                        isActive
                                            ? 'border border-neutral-300 bg-neutral-100/80 text-neutral-900 shadow-2xs dark:border-neutral-700 dark:bg-neutral-800 dark:text-white'
                                            : 'bg-transparent text-neutral-600 hover:bg-neutral-50 dark:text-neutral-400 dark:hover:bg-neutral-800'
                                    }`}
                                >
                                    <Icon className="h-3.5 w-3.5" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="p-4 sm:p-6">
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                            <defs>
                                <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>

                            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" className="dark:stroke-neutral-800" vertical={false} />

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
                    <div className="flex h-[320px] items-center justify-center">
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">No comparison data available for this range</p>
                    </div>
                )}

                <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-orange-200/80 bg-orange-50/70 p-3.5 dark:border-orange-900/40 dark:bg-orange-950/20">
                        <div className="mb-1.5 flex items-center gap-2">
                            <div className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Year Ago Period</p>
                        </div>
                        <p className={`text-lg font-extrabold ${getYearAgoTotal() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {getYearAgoTotal() >= 0 ? '+' : ''}
                            {formatCurrency(getYearAgoTotal())}
                        </p>
                    </div>

                    <div className="rounded-xl border border-pink-200/80 bg-pink-50/70 p-3.5 dark:border-pink-900/40 dark:bg-pink-950/20">
                        <div className="mb-1.5 flex items-center gap-2">
                            <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Previous Period</p>
                        </div>
                        <p className={`text-lg font-extrabold ${getPreviousTotal() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {getPreviousTotal() >= 0 ? '+' : ''}
                            {formatCurrency(getPreviousTotal())}
                        </p>
                    </div>

                    <div className="rounded-xl border border-blue-200/80 bg-blue-50/70 p-3.5 dark:border-blue-900/40 dark:bg-blue-950/20">
                        <div className="mb-1.5 flex items-center gap-2">
                            <div className="h-2.5 w-2.5 rounded-full bg-blue-500" />
                            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Current Period</p>
                        </div>
                        <p className={`text-lg font-extrabold ${getCurrentTotal() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {getCurrentTotal() >= 0 ? '+' : ''}
                            {formatCurrency(getCurrentTotal())}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
