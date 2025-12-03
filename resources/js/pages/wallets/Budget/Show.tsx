// resources/js/pages/wallets/Budget/Show.tsx
import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import { ArrowLeft, AlertCircle, TrendingDown, TrendingUp, Calendar, Lock, Edit } from 'lucide-react';
import { LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';

interface Budget {
    id: number;
    name: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    period: string;
    start_date?: string;
    end_date?: string;
    current_period_start: string;
    current_period_end: string;
    overspent_alert: boolean;
    risk_alert: boolean;
    alert_threshold: number;
    is_over_budget: boolean;
    is_near_limit: boolean;
    status: string;
    closed_at?: string;
}

interface Transaction {
    id: number;
    amount: number;
    transaction_date: string;
    description?: string;
    category?: { id: number; name: string; category_icon?: string; color?: string };
    subcategory?: { id: number; name: string; subcat_icon?: string; color?: string };
    account?: { id: number; name: string; icon?: string; color?: string };
}

interface BreakdownItem {
    name: string;
    amount: number;
    percentage: number;
    color?: string;
    icon?: string;
}

interface Props {
    auth: any;
    budget: Budget;
    transactions: Transaction[];
    dailySpending: { date: string; label: string; amount: number }[];
    categoryBreakdown: BreakdownItem[];
    subcategoryBreakdown: BreakdownItem[];
    tagBreakdown: BreakdownItem[];
    accountBreakdown: BreakdownItem[];
    periodStats: {
        total_days: number;
        days_elapsed: number;
        days_remaining: number;
        daily_budget: number;
        daily_average: number;
    };
}

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function Show({
    auth,
    budget,
    transactions = [],
    dailySpending = [],
    categoryBreakdown = [],
    subcategoryBreakdown = [],
    tagBreakdown = [],
    accountBreakdown = [],
    periodStats
}: Props) {
    const [activeTab, setActiveTab] = useState<'overview' | 'categories' | 'subcategories' | 'tags' | 'accounts'>('overview');
    const [selectedPeriod, setSelectedPeriod] = useState(0); // 0 = current, 1 = previous, etc.

    const formatCurrency = (amount: number) => {
        return `৳${amount.toLocaleString('en-BD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        const day = date.getDate();
        const month = date.toLocaleString('en-US', { month: 'short' });
        const year = date.getFullYear();
        const currentYear = new Date().getFullYear();

        return currentYear === year ? `${day} ${month}` : `${day} ${month} ${year}`;
    };

    const getTodayDate = () => {
        const today = new Date();
        const day = today.getDate();
        const month = today.toLocaleString('en-US', { month: 'short' });
        const year = today.getFullYear();
        return `${day} ${month} ${year}`;
    };

    const handleCloseBudget = () => {
        if (confirm('Are you sure you want to close this budget? You won\'t be able to edit it afterwards.')) {
            router.post(`/wallet/budgets/${budget.id}/close`);
        }
    };

    const getProgressColor = () => {
        if (budget.is_over_budget) return 'bg-red-500';
        if (budget.is_near_limit) return 'bg-orange-500';
        return 'bg-green-500';
    };

    const getStatusBadge = () => {
        if (budget.status === 'closed') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-gray-700 bg-gray-200 rounded-full">
                    <Lock className="w-3 h-3" />
                    Closed
                </span>
            );
        }
        if (budget.is_over_budget) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-100 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Over Budget
                </span>
            );
        }
        if (budget.is_near_limit) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-orange-700 bg-orange-100 rounded-full">
                    <AlertCircle className="w-3 h-3" />
                    Near Limit
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-green-700 bg-green-100 rounded-full">
                On Track
            </span>
        );
    };

    // ✅ Filter chart data up to today only
    const getChartDataUpToToday = () => {
        const today = new Date();
        today.setHours(23, 59, 59, 999); // End of today

        return dailySpending.map(item => {
            const itemDate = new Date(item.date);
            const isFuture = itemDate > today;

            return {
                ...item,
                amount: isFuture ? null : item.amount,
                isFuture
            };
        });
    };

    const chartData = getChartDataUpToToday();

    const CustomTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length && payload[0].value !== null) {
            return (
                <div className="bg-white dark:bg-gray-800 p-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{payload[0].payload.label}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{formatCurrency(payload[0].value)}</p>
                </div>
            );
        }
        return null;
    };

    const PieChartTooltip = ({ active, payload }: any) => {
        if (active && payload && payload.length) {
            return (
                <div className="bg-white dark:bg-gray-800 p-2 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white">{payload[0].name}</p>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{formatCurrency(payload[0].value)}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-500">{payload[0].payload.percentage}%</p>
                </div>
            );
        }
        return null;
    };

    return (
        <AuthenticatedLayout user={auth.user}>
            <Head title={`Budget: ${budget.name}`} />

            <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
                {/* Header */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                        <div className="flex items-center gap-3 mb-3">
                            <Link
                                href="/wallet/budgets"
                                className="p-1.5 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                            >
                                <ArrowLeft className="w-4 h-4 text-gray-600 dark:text-gray-400" />
                            </Link>
                            <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{budget.name}</h1>
                                    {getStatusBadge()}
                                </div>
                                <div className="flex items-center gap-3 text-xs text-gray-600 dark:text-gray-400">
                                    <span>
                                        {formatDate(budget.current_period_start)} - {formatDate(budget.current_period_end)}
                                    </span>
                                    <span>•</span>
                                    <span>
                                        <Calendar className="w-3 h-3 inline mr-1" />
                                        Today: {getTodayDate()}
                                    </span>
                                </div>
                            </div>
                            {budget.status !== 'closed' && (
                                <div className="flex items-center gap-2">
                                    <Link
                                        href={`/wallet/budgets/${budget.id}/edit`}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <Edit className="w-3.5 h-3.5" />
                                        Edit
                                    </Link>
                                    <button
                                        onClick={handleCloseBudget}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 text-sm rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                                    >
                                        <Lock className="w-3.5 h-3.5" />
                                        Close
                                    </button>
                                </div>
                            )}
                        </div>

                        {/* Progress */}
                        <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-3">
                            <div className="flex items-center justify-between mb-1.5">
                                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                    {formatCurrency(budget.spent)} of {formatCurrency(budget.amount)}
                                </span>
                                <span className="text-lg font-bold text-gray-900 dark:text-white">
                                    {budget.percentage.toFixed(1)}%
                                </span>
                            </div>
                            <div className="w-full h-3 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                <div
                                    className={`h-full ${getProgressColor()} transition-all duration-300`}
                                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                                />
                            </div>
                            <div className="grid grid-cols-3 gap-3 mt-3">
                                <div className="text-center">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Remaining</p>
                                    <p className={`text-base font-bold ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                        {formatCurrency(Math.abs(budget.remaining))}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Daily Budget</p>
                                    <p className="text-base font-bold text-gray-900 dark:text-white">
                                        {formatCurrency(periodStats.daily_budget)}
                                    </p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xs text-gray-500 dark:text-gray-400">Daily Average</p>
                                    <p className="text-base font-bold text-gray-900 dark:text-white">
                                        {formatCurrency(periodStats.daily_average)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Tabs */}
                <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                        <div className="flex gap-2 overflow-x-auto">
                            <button
                                onClick={() => setActiveTab('overview')}
                                className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                                    activeTab === 'overview'
                                        ? 'border-indigo-600 text-indigo-600'
                                        : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                }`}
                            >
                                Overview
                            </button>
                            {categoryBreakdown.length > 0 && (
                                <button
                                    onClick={() => setActiveTab('categories')}
                                    className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                                        activeTab === 'categories'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    Categories ({categoryBreakdown.length})
                                </button>
                            )}
                            {subcategoryBreakdown.length > 0 && (
                                <button
                                    onClick={() => setActiveTab('subcategories')}
                                    className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                                        activeTab === 'subcategories'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    Subcategories ({subcategoryBreakdown.length})
                                </button>
                            )}
                            {tagBreakdown.length > 0 && (
                                <button
                                    onClick={() => setActiveTab('tags')}
                                    className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                                        activeTab === 'tags'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    Tags ({tagBreakdown.length})
                                </button>
                            )}
                            {accountBreakdown.length > 0 && (
                                <button
                                    onClick={() => setActiveTab('accounts')}
                                    className={`px-3 py-2 text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${
                                        activeTab === 'accounts'
                                            ? 'border-indigo-600 text-indigo-600'
                                            : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                                    }`}
                                >
                                    Accounts ({accountBreakdown.length})
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    {/* Overview Tab */}
                    {activeTab === 'overview' && (
                        <div className="space-y-4">
                            {/* ✅ Line Chart - Shows data only up to today */}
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
                                            <Tooltip content={<CustomTooltip />} />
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

                            {/* Period Stats */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">Total Days</h4>
                                        <Calendar className="w-4 h-4 text-blue-600" />
                                    </div>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{periodStats.total_days}</p>
                                </div>
                                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">Days Elapsed</h4>
                                        <TrendingDown className="w-4 h-4 text-orange-600" />
                                    </div>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{periodStats.days_elapsed}</p>
                                </div>
                                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                    <div className="flex items-center justify-between mb-1">
                                        <h4 className="text-xs font-medium text-gray-600 dark:text-gray-400">Days Remaining</h4>
                                        <TrendingUp className="w-4 h-4 text-green-600" />
                                    </div>
                                    <p className="text-xl font-bold text-gray-900 dark:text-white">{periodStats.days_remaining}</p>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Category Breakdown Tab */}
                    {activeTab === 'categories' && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Category Breakdown</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={categoryBreakdown}
                                                dataKey="amount"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={80}
                                                label={(entry) => `${entry.percentage}%`}
                                                labelStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                                            >
                                                {categoryBreakdown.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<PieChartTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="space-y-2">
                                    {categoryBreakdown.map((item, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded flex-shrink-0"
                                                    style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
                                                />
                                                <span className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900 dark:text-white text-sm">{formatCurrency(item.amount)}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.percentage}%</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Subcategory Breakdown Tab */}
                    {activeTab === 'subcategories' && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Subcategory Breakdown</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={subcategoryBreakdown}
                                                dataKey="amount"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={80}
                                                label={(entry) => `${entry.percentage}%`}
                                                labelStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                                            >
                                                {subcategoryBreakdown.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<PieChartTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="space-y-2">
                                    {subcategoryBreakdown.map((item, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded flex-shrink-0"
                                                    style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
                                                />
                                                <span className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900 dark:text-white text-sm">{formatCurrency(item.amount)}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.percentage}%</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Tag Breakdown Tab */}
                    {activeTab === 'tags' && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Tag Breakdown</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={tagBreakdown}
                                                dataKey="amount"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={80}
                                                label={(entry) => `${entry.percentage}%`}
                                                labelStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                                            >
                                                {tagBreakdown.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<PieChartTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="space-y-2">
                                    {tagBreakdown.map((item, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded flex-shrink-0"
                                                    style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
                                                />
                                                <span className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900 dark:text-white text-sm">{formatCurrency(item.amount)}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.percentage}%</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Account Breakdown Tab */}
                    {activeTab === 'accounts' && (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4">
                            <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-4">Account Breakdown</h3>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                                <div>
                                    <ResponsiveContainer width="100%" height={250}>
                                        <PieChart>
                                            <Pie
                                                data={accountBreakdown}
                                                dataKey="amount"
                                                nameKey="name"
                                                cx="50%"
                                                cy="50%"
                                                outerRadius={80}
                                                label={(entry) => `${entry.percentage}%`}
                                                labelStyle={{ fontSize: '11px', fontWeight: 'bold' }}
                                            >
                                                {accountBreakdown.map((entry, index) => (
                                                    <Cell key={`cell-${index}`} fill={entry.color || COLORS[index % COLORS.length]} />
                                                ))}
                                            </Pie>
                                            <Tooltip content={<PieChartTooltip />} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                </div>
                                <div className="space-y-2">
                                    {accountBreakdown.map((item, index) => (
                                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                                            <div className="flex items-center gap-2">
                                                <div
                                                    className="w-3 h-3 rounded flex-shrink-0"
                                                    style={{ backgroundColor: item.color || COLORS[index % COLORS.length] }}
                                                />
                                                <span className="font-medium text-gray-900 dark:text-white text-sm">{item.name}</span>
                                            </div>
                                            <div className="text-right">
                                                <p className="font-bold text-gray-900 dark:text-white text-sm">{formatCurrency(item.amount)}</p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{item.percentage}%</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    )}

                    {/* ✅ Recent Transactions - Fixed icons */}
                    <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-4 mt-4">
                        <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-3">Recent Transactions</h3>
                        {transactions.length > 0 ? (
                            <div className="space-y-2">
                                {transactions.slice(0, 10).map((transaction) => (
                                    <div key={transaction.id} className="flex items-center justify-between p-2 hover:bg-gray-50 dark:hover:bg-gray-900 rounded-lg transition-colors">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
                                                style={{ backgroundColor: transaction.category?.color ? `${transaction.category.color}20` : '#f3f4f6' }}
                                            >
                                                {transaction.category?.category_icon && (
                                                    <IconDisplay
                                                        iconName={transaction.category.category_icon}
                                                        size="sm"
                                                        className="w-4 h-4"
                                                        style={{ color: transaction.category.color || 'currentColor' }}
                                                    />
                                                )}
                                            </div>
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white text-sm">
                                                    {transaction.category?.name || 'Unknown'}
                                                    {transaction.subcategory && (
                                                        <span className="text-gray-500 dark:text-gray-400"> • {transaction.subcategory.name}</span>
                                                    )}
                                                </p>
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{formatDate(transaction.transaction_date)}</p>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <p className="font-bold text-red-600 text-sm">-{formatCurrency(transaction.amount)}</p>
                                            {transaction.account && (
                                                <p className="text-xs text-gray-500 dark:text-gray-400">{transaction.account.name}</p>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-center text-gray-500 dark:text-gray-400 py-6 text-sm">No transactions yet</p>
                        )}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
