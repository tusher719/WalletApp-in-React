import { ArrowRightLeft, ChartNoAxesCombined, TrendingDown, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Area, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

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
        return `${amount < 0 ? '−' : ''}৳${Math.abs(amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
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
                <div className="comparison-tooltip">
                    <p className="comparison-tooltip-title">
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
        <div className="dashboard-panel overflow-hidden rounded-xl">
            <div className="comparison-header">
                <div className="comparison-heading">
                    <div className="detail-title">
                        <span className="detail-icon"><ChartNoAxesCombined size={18} aria-hidden="true" /></span>
                        <div>
                            <h3>Period comparison</h3>
                            <p>{dateRange?.label || 'Comparison overview'}</p>
                        </div>
                    </div>

                    <div className="comparison-tabs" role="group" aria-label="Comparison metric">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setActiveTab(tab.key)}
                                    className="comparison-tab"
                                >
                                    <Icon size={15} aria-hidden="true" />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            <div className="p-4 sm:p-6">
                <div className="comparison-legend" aria-label="Chart legend">
                    <span><i style={{ background: '#5797f5' }} />Current period</span>
                    <span><i style={{ background: '#ec639e' }} />Previous period</span>
                    <span><i style={{ background: '#f59b47' }} />Same period a year ago</span>
                </div>
                {chartData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={320}>
                        <LineChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 20 }}>
                            <defs>
                                <linearGradient id="currentGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#5797f5" stopOpacity={0.13} />
                                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                </linearGradient>
                            </defs>

                            <CartesianGrid strokeDasharray="3 4" stroke="var(--dashboard-border)" vertical={false} />

                            <XAxis
                                dataKey="displayDate"
                                stroke="#9ca3af"
                                tick={{ fill: '#6b7280', fontSize: 10 }}
                                tickLine={false}
                                axisLine={false}
                                interval="preserveStartEnd"
                                minTickGap={32}
                            />

                            <YAxis
                                stroke="#9ca3af"
                                tick={{ fill: '#6b7280', fontSize: 11 }}
                                tickLine={false}
                                axisLine={false}
                                tickFormatter={formatShortCurrency}
                            />

                            <Tooltip content={<CustomTooltip />} cursor={{ stroke: '#82918a', strokeDasharray: '4 4' }} />

                            <Area type="linear" dataKey="current" fill="url(#currentGradient)" stroke="none" legendType="none" />

                            <Line
                                type="linear"
                                dataKey="yearAgo"
                                name="Same period a year ago"
                                stroke="#f59b47"
                                strokeWidth={2}
                                strokeDasharray="5 5"
                                dot={false}
                                activeDot={{ r: 5, stroke: 'var(--dashboard-surface)', strokeWidth: 2 }}
                                connectNulls={true}
                            />

                            <Line
                                type="linear"
                                dataKey="previous"
                                name="Previous period"
                                stroke="#ec639e"
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 5, stroke: 'var(--dashboard-surface)', strokeWidth: 2 }}
                                connectNulls={true}
                            />

                            <Line
                                type="linear"
                                dataKey="current"
                                name="Current period"
                                stroke="#5797f5"
                                strokeWidth={2.5}
                                dot={false}
                                activeDot={{ r: 6, stroke: 'var(--dashboard-surface)', strokeWidth: 2 }}
                                connectNulls={true}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                ) : (
                    <div className="flex h-[320px] items-center justify-center">
                        <p className="text-sm text-neutral-500 dark:text-neutral-400">No comparison data available for this range</p>
                    </div>
                )}

                <div className="comparison-totals mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="comparison-total">
                        <div className="mb-1.5 flex items-center gap-2">
                            <div className="h-2.5 w-2.5 rounded-full bg-orange-500" />
                            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Year Ago Period</p>
                        </div>
                        <p className={`text-lg font-extrabold ${getYearAgoTotal() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {getYearAgoTotal() >= 0 ? '+' : ''}
                            {formatCurrency(getYearAgoTotal())}
                        </p>
                    </div>

                    <div className="comparison-total">
                        <div className="mb-1.5 flex items-center gap-2">
                            <div className="h-2.5 w-2.5 rounded-full bg-pink-500" />
                            <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300">Previous Period</p>
                        </div>
                        <p className={`text-lg font-extrabold ${getPreviousTotal() >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
                            {getPreviousTotal() >= 0 ? '+' : ''}
                            {formatCurrency(getPreviousTotal())}
                        </p>
                    </div>

                    <div className="comparison-total">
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
