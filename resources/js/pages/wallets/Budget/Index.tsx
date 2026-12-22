// resources/js/pages/wallets/Budget/Index.tsx
import React, { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import { Plus, TrendingUp, TrendingDown, Wallet, AlertCircle, Trash2, LayoutGrid, List, Calendar, Archive, CheckCircle } from 'lucide-react';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import Swal from 'sweetalert2';
import { toastMixin } from '@/utils/toast';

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
    alert_threshold: number;
    is_over_budget: boolean;
    is_near_limit: boolean;
    categories: any[];
    subcategories: any[];
    tags: any[];
    accounts: any[];
    tracks_all_categories: boolean;
    tracks_all_accounts: boolean;
    status: string;
    created_at: string;
    closed_at?: string;
}

interface Props {
    auth: any;
    activeBudgets: Budget[];
    archivedBudgets: Budget[];
    totalBudget: number;
    totalSpent: number;
}

export default function Index({ auth, activeBudgets = [], archivedBudgets = [], totalBudget = 0, totalSpent = 0 }: Props) {
    const [viewMode, setViewMode] = useState<'card' | 'list'>('card');
    const [activeTab, setActiveTab] = useState<'active' | 'archived'>('active');

    const budgets = activeTab === 'active' ? activeBudgets : archivedBudgets;

    const formatCurrency = (amount: number) => {
        const value = amount || 0;
        return `৳${value.toLocaleString('en-BD', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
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

    const handleDelete = (budgetId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        Swal.fire({
            icon: 'warning',
            title: 'Delete Budget?',
            text: 'Are you sure you want to delete this budget? This action cannot be undone.',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/wallet/budgets/${budgetId}`, {
                    preserveScroll: true,
                    onSuccess: () => {
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Budget deleted successfully',
                            animation: false,
                        });
                    },
                });
            }
        });
    };

    const handleReactivate = (budgetId: number, e: React.MouseEvent) => {
        e.stopPropagation();
        Swal.fire({
            icon: 'question',
            title: 'Reactivate Budget?',
            text: 'Do you want to reactivate this budget and resume tracking?',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, reactivate',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.post(`/wallet/budgets/${budgetId}/reactivate`, {}, {
                    preserveScroll: true,
                    onSuccess: () => {
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Budget reactivated',
                            animation: false,
                        });
                    },
                });
            }
        });
    };

    const handleCardClick = (budgetId: number) => {
        router.visit(`/wallet/budgets/${budgetId}`);
    };

    const getProgressColor = (budget: Budget) => {
        if (budget.is_over_budget) return 'bg-red-500';
        if (budget.is_near_limit) return 'bg-orange-500';
        return 'bg-green-500';
    };

    const getStatusBadge = (budget: Budget) => {
        if (budget.status === 'closed') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-gray-700 bg-gray-200 dark:bg-gray-600 dark:text-gray-300 rounded-full">
                    Closed
                </span>
            );
        }
        if (budget.status === 'inactive') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-yellow-700 bg-yellow-100 dark:bg-yellow-900/30 dark:text-yellow-400 rounded-full">
                    Inactive
                </span>
            );
        }
        if (budget.is_over_budget) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-red-700 bg-red-100 dark:bg-red-900/30 dark:text-red-400 rounded-full">
                    Over Budget
                </span>
            );
        }
        if (budget.is_near_limit) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-orange-700 bg-orange-100 dark:bg-orange-900/30 dark:text-orange-400 rounded-full">
                    Near Limit
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-0.5 text-xs font-semibold text-green-700 bg-green-100 dark:bg-green-900/30 dark:text-green-400 rounded-full">
                On Track
            </span>
        );
    };

    const getPeriodLabel = (period: string) => {
        const labels = {
            daily: 'Daily',
            weekly: 'Weekly',
            monthly: 'Monthly',
            yearly: 'Yearly',
            'one-time': 'One-Time'
        };
        return labels[period as keyof typeof labels] || period;
    };

    return (
        <AuthenticatedLayout user={auth.user} breadcrumbs={[{ title: 'Budgets', href: '/budgets' }]}>
            <Head title="Budgets" />

            <div className="space-y-4">
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Budgets</h1>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-0.5">
                            <Calendar className="w-3.5 h-3.5 inline mr-1" />
                            Today: {getTodayDate()}
                        </p>
                    </div>
                            <div className="flex items-center gap-2">
                                {/* View Toggle */}
                                <div className="flex items-center bg-gray-100 dark:bg-gray-700 rounded-lg p-0.5">
                                    <button
                                        onClick={() => setViewMode('card')}
                                        className={`p-1.5 rounded transition-colors ${
                                            viewMode === 'card'
                                                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                                : 'text-gray-600 dark:text-gray-400'
                                        }`}
                                        title="Card View"
                                    >
                                        <LayoutGrid className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setViewMode('list')}
                                        className={`p-1.5 rounded transition-colors ${
                                            viewMode === 'list'
                                                ? 'bg-white dark:bg-gray-600 text-gray-900 dark:text-white shadow-sm'
                                                : 'text-gray-600 dark:text-gray-400'
                                        }`}
                                        title="List View"
                                    >
                                        <List className="w-4 h-4" />
                                    </button>
                                </div>

                                <Link
                                    href="/wallet/budgets/create"
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                                >
                                    <Plus className="w-4 h-4" />
                                    Create
                                </Link>
                            </div>
                        </div>

                        {/* Tabs */}
                        <div className="flex gap-1 border-b border-neutral-200 dark:border-neutral-800">
                            <button
                                onClick={() => setActiveTab('active')}
                                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t transition-colors cursor-pointer ${
                                    activeTab === 'active'
                                        ? 'border-b-2 border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                                }`}
                            >
                                <CheckCircle className="w-4 h-4" />
                                Active ({activeBudgets.length})
                            </button>
                            <button
                                onClick={() => setActiveTab('archived')}
                                className={`flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-t transition-colors cursor-pointer ${
                                    activeTab === 'archived'
                                        ? 'border-b-2 border-emerald-600 text-emerald-600 dark:text-emerald-400 bg-emerald-50/50 dark:bg-emerald-950/20'
                                        : 'text-neutral-600 dark:text-neutral-400 hover:text-neutral-900 dark:hover:text-white'
                                }`}
                            >
                                <Archive className="w-4 h-4" />
                                Archived ({archivedBudgets.length})
                            </button>
                        </div>
                    </div>

                {/* Content */}
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    {/* Summary Cards (only for active) */}
                    {activeTab === 'active' && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
                            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-xs font-medium text-gray-600 dark:text-gray-400">Total Budget</h3>
                                    <Wallet className="w-4 h-4 text-blue-600" />
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalBudget)}</p>
                            </div>

                            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-xs font-medium text-gray-600 dark:text-gray-400">Total Spent</h3>
                                    <TrendingDown className="w-4 h-4 text-red-600" />
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalSpent)}</p>
                            </div>

                            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                                <div className="flex items-center justify-between mb-2">
                                    <h3 className="text-xs font-medium text-gray-600 dark:text-gray-400">Remaining</h3>
                                    <TrendingUp className="w-4 h-4 text-green-600" />
                                </div>
                                <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatCurrency(totalBudget - totalSpent)}</p>
                            </div>
                        </div>
                    )}

                    {/* Budgets List */}
                    {budgets.length === 0 ? (
                        <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-8 text-center">
                            {activeTab === 'active' ? (
                                <>
                                    <Wallet className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No Active Budgets</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">Create your first budget to start tracking</p>
                                    <Link
                                        href="/wallet/budgets/create"
                                        className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:bg-primary/90 transition-colors shadow-sm"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Create First Budget
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <Archive className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">No Archived Budgets</h3>
                                    <p className="text-gray-600 dark:text-gray-400 text-sm">Inactive and closed budgets will appear here</p>
                                </>
                            )}
                        </div>
                    ) : (
                        <div className={viewMode === 'card' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3' : 'space-y-2'}>
                            {budgets.map((budget) => (
                                <div
                                    key={budget.id}
                                    onClick={() => handleCardClick(budget.id)}
                                    className={`bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 hover:border-emerald-300 dark:hover:border-emerald-600 hover:shadow-md transition-all cursor-pointer ${
                                        viewMode === 'list' ? 'p-3' : 'p-4'
                                    } ${budget.status !== 'active' ? 'opacity-75' : ''}`}
                                >
                                    <div className={`flex ${viewMode === 'list' ? 'items-center gap-4' : 'flex-col'}`}>
                                        {/* Header */}
                                        <div className={`flex-1 ${viewMode === 'card' ? 'mb-3' : ''}`}>
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="flex-1 min-w-0">
                                                    <h3 className="text-sm font-bold text-gray-900 dark:text-white truncate mb-1">
                                                        {budget.name}
                                                    </h3>
                                                    <div className="flex items-center gap-1.5 flex-wrap">
                                                        {getStatusBadge(budget)}
                                                        <span className="px-1.5 py-0.5 text-xs font-medium text-gray-600 dark:text-gray-400 bg-gray-100 dark:bg-gray-700 rounded">
                                                            {getPeriodLabel(budget.period)}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-1">
                                                    {activeTab === 'archived' && budget.status !== 'closed' && (
                                                        <button
                                                            onClick={(e) => handleReactivate(budget.id, e)}
                                                            className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/20 rounded transition-colors"
                                                            title="Reactivate"
                                                        >
                                                            <CheckCircle className="w-4 h-4" />
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={(e) => handleDelete(budget.id, e)}
                                                        className="p-1 text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded transition-colors"
                                                        title="Delete"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            {viewMode === 'card' && (
                                                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                    {formatDate(budget.current_period_start)} - {formatDate(budget.current_period_end)}
                                                </p>
                                            )}
                                        </div>

                                        {/* Progress */}
                                        <div className={viewMode === 'list' ? 'w-64' : 'w-full'}>
                                            <div className="flex items-center justify-between mb-1">
                                                <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                                                    {formatCurrency(budget.spent)}
                                                </span>
                                                <span className="text-xs font-bold text-gray-900 dark:text-white">
                                                    {budget.percentage.toFixed(0)}%
                                                </span>
                                            </div>
                                            <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                                                <div
                                                    className={`h-full ${getProgressColor(budget)} transition-all`}
                                                    style={{ width: `${Math.min(budget.percentage, 100)}%` }}
                                                />
                                            </div>
                                            <div className="flex items-center justify-between mt-1">
                                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                                    of {formatCurrency(budget.amount)}
                                                </span>
                                                <span className={`text-xs font-semibold ${budget.remaining >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                                                    {formatCurrency(Math.abs(budget.remaining))} left
                                                </span>
                                            </div>
                                        </div>

                                        {/* Details */}
                                        {viewMode === 'card' && (
                                            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-gray-100 dark:border-gray-700 text-xs">
                                                <div>
                                                    <p className="text-gray-500 dark:text-gray-400">Categories</p>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {budget.tracks_all_categories
                                                            ? 'All'
                                                            : `${(budget.categories?.length || 0) + (budget.subcategories?.length || 0)}`}
                                                    </p>
                                                </div>
                                                <div>
                                                    <p className="text-gray-500 dark:text-gray-400">Accounts</p>
                                                    <p className="font-medium text-gray-900 dark:text-white">
                                                        {budget.tracks_all_accounts ? 'All' : `${budget.accounts?.length || 0}`}
                                                    </p>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
        </AuthenticatedLayout>
    );
}
