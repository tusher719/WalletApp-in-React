// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 8.0 - FULLY FIXED: Search, Filters, Stats
// LAST UPDATED: 2025-01-16

import React, { useState, useEffect, useRef } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Toaster } from 'react-hot-toast';
import { Plus, TrendingUp, TrendingDown, ArrowRightLeft, Search, X, Edit2, Trash2, Eye, SlidersHorizontal, CheckCircle, Clock, XCircle } from 'lucide-react';
import * as Icon from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import CreateModal from './Components/CreateModal';
import EditModal from './Components/EditModal';
import ShowModal from './Components/ShowModal';
import Swal from 'sweetalert2';

// Interfaces
interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
    account_type: string;
    amount: number;
}

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon: string;
    color: string;
    subcategories: any[];
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    note?: string;
    status: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: any;
    tags: Tag[];
}

interface PaginatedRecords {
    data: Record[];
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
    links?: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

interface Props {
    records: PaginatedRecords;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    filters?: any;
}

// Skeleton Loader
const RecordSkeleton = () => (
    <Card className="p-3">
        <div className="flex items-start gap-3">
            <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
            <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
    </Card>
);

// MAIN COMPONENT
export default function Index({ records, accounts = [], categories = [], tags = [], filters = {} }: Props) {
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);
    const [showFilters, setShowFilters] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [showStatusDetails, setShowStatusDetails] = useState(false);

    // Local state for filters
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        type: filters.type || '',
        account_id: filters.account_id || '',
        status: filters.status || '',
        category_id: filters.category_id || '',
        start_date: filters.start_date || '',
        end_date: filters.end_date || '',
    });

    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // ✅ Advanced Stats calculation with status breakdown
    const stats = React.useMemo(() => {
        if (!records?.data || !Array.isArray(records.data)) {
            return {
                completed: { income: 0, expense: 0, net: 0 },
                pending: { income: 0, expense: 0, net: 0 },
                cancelled: { income: 0, expense: 0, net: 0 },
                total: { income: 0, expense: 0, net: 0 },
            };
        }

        const completed = records.data.filter(r => r?.status === 'completed');
        const pending = records.data.filter(r => r?.status === 'pending');
        const cancelled = records.data.filter(r => r?.status === 'cancelled');

        const calculate = (items: Record[]) => {
            const income = items.filter(r => r?.type === 'income').reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);
            const expense = items.filter(r => r?.type === 'expense').reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);
            return { income, expense, net: income - expense };
        };

        return {
            completed: calculate(completed),
            pending: calculate(pending),
            cancelled: calculate(cancelled),
            total: calculate(records.data),
        };
    }, [records]);

    // ✅ Search handler with debounce
    const handleSearchChange = (value: string) => {
        setLocalFilters(prev => ({ ...prev, search: value }));

        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        searchTimeoutRef.current = setTimeout(() => {
            applyFilters({ ...localFilters, search: value });
        }, 500);
    };

    // ✅ Clear search
    const handleClearSearch = () => {
        setLocalFilters(prev => ({ ...prev, search: '' }));
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        applyFilters({ ...localFilters, search: '' });
    };

    // ✅ Filter change handler
    const handleFilterChange = (key: string, value: any) => {
        const newFilters = {
            ...localFilters,
            [key]: value === 'all' ? '' : value
        };
        setLocalFilters(newFilters);
        applyFilters(newFilters);
    };

    // ✅ Apply filters function
    const applyFilters = (filters: any) => {
        setIsLoading(true);

        // Remove empty values
        const cleanFilters = Object.fromEntries(
            Object.entries(filters).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
        );

        router.get(route('record.index'), cleanFilters, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => {
                setIsLoading(false);
            }
        });
    };

    // ✅ Clear all filters
    const clearFilters = () => {
        const emptyFilters = {
            search: '',
            type: '',
            account_id: '',
            status: '',
            category_id: '',
            start_date: '',
            end_date: '',
        };
        setLocalFilters(emptyFilters);
        setIsLoading(true);

        router.get(route('record.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => setIsLoading(false)
        });
    };

    // ✅ Delete handler
    const handleDelete = (id: number) => {
        Swal.fire({
            title: 'Delete Transaction?',
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('record.destroy', id), {
                    preserveScroll: true,
                    only: ['records'],
                    onSuccess: () => {
                        Swal.fire('Deleted!', 'Transaction has been deleted.', 'success');
                    },
                });
            }
        });
    };

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    // ✅ Check if any filter is active
    const hasActiveFilters = Object.values(localFilters).some(v => v !== '' && v !== null);

    return (
        <AppLayout breadcrumbs={[{ title: 'Transactions', href: '/wallets/records' }]}>
            <Head title="Transactions" />
            <Toaster position="top-right" />

            <div className="relative min-h-screen">
                {/* Dynamic Background */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-30">
                    <div className="absolute -left-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-purple-400 mix-blend-multiply blur-3xl filter dark:bg-purple-600" />
                    <div className="animation-delay-2000 absolute -right-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-pink-400 mix-blend-multiply blur-3xl filter dark:bg-pink-600" />
                    <div className="animation-delay-4000 absolute bottom-0 left-1/2 h-96 w-96 animate-blob rounded-full bg-blue-400 mix-blend-multiply blur-3xl filter dark:bg-blue-600" />
                </div>

                <div className="relative space-y-4 p-4 md:p-6">
                    {/* Header */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transactions</h1>
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {records?.total || 0} total records
                            </p>
                        </div>
                        <Button onClick={() => setIsCreateOpen(true)} size="sm" className="w-full sm:w-auto">
                            <Plus className="mr-1.5 h-4 w-4" />
                            Add Transaction
                        </Button>
                    </div>

                    {/* Stats - Main Cards (Completed Only) */}
                    <div className="grid grid-cols-3 gap-2 sm:gap-4">
                        {[
                            { label: 'Income', value: stats.completed.income, icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20', border: 'border-green-200 dark:border-green-800' },
                            { label: 'Expense', value: stats.completed.expense, icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20', border: 'border-red-200 dark:border-red-800' },
                            { label: 'Net', value: stats.completed.net, icon: ArrowRightLeft, color: stats.completed.net >= 0 ? 'text-blue-600' : 'text-orange-600', bg: stats.completed.net >= 0 ? 'bg-blue-50 dark:bg-blue-900/20' : 'bg-orange-50 dark:bg-orange-900/20', border: stats.completed.net >= 0 ? 'border-blue-200 dark:border-blue-800' : 'border-orange-200 dark:border-orange-800' },
                        ].map((stat) => (
                            <Card key={stat.label} className={`group border px-2 py-2 transition-all hover:shadow-lg ${stat.border} ${stat.bg}`}>
                                <div className="flex items-center justify-between">
                                    <div>
                                        <p className="text-xs text-gray-600 dark:text-gray-400">{stat.label}</p>
                                        <p className={`text-lg font-bold ${stat.color}`}>
                                            ৳{stat.value.toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                        </p>
                                    </div>
                                    <stat.icon className={`h-5 w-5 transition-transform group-hover:scale-110 ${stat.color}`} />
                                </div>
                            </Card>
                        ))}
                    </div>

                    {/* Status Details Toggle */}
                    <div className="flex justify-center">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setShowStatusDetails(!showStatusDetails)}
                            className="h-8 gap-2 text-xs"
                        >
                            <Eye className="h-3 w-3" />
                            {showStatusDetails ? 'Hide Status Breakdown' : 'Show All Status'}
                        </Button>
                    </div>

                    {/* Detailed Stats by Status */}
                    {showStatusDetails && (
                        <Card className="space-y-3 p-4">
                            {/* Pending Stats */}
                            {(stats.pending.income > 0 || stats.pending.expense > 0) && (
                                <div>
                                    <div className="mb-2 flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-yellow-500"></div>
                                        <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                            Pending Transactions
                                        </h3>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="rounded-lg bg-yellow-50 p-2 dark:bg-yellow-900/20">
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400">Income</p>
                                            <p className="text-sm font-bold text-yellow-700 dark:text-yellow-400">
                                                ৳{stats.pending.income.toLocaleString('en-BD')}
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-yellow-50 p-2 dark:bg-yellow-900/20">
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400">Expense</p>
                                            <p className="text-sm font-bold text-yellow-700 dark:text-yellow-400">
                                                ৳{stats.pending.expense.toLocaleString('en-BD')}
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-yellow-50 p-2 dark:bg-yellow-900/20">
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400">Net</p>
                                            <p className="text-sm font-bold text-yellow-700 dark:text-yellow-400">
                                                ৳{stats.pending.net.toLocaleString('en-BD')}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Cancelled Stats */}
                            {(stats.cancelled.income > 0 || stats.cancelled.expense > 0) && (
                                <div>
                                    <div className="mb-2 flex items-center gap-2">
                                        <div className="h-2 w-2 rounded-full bg-gray-500"></div>
                                        <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                            Cancelled Transactions
                                        </h3>
                                    </div>
                                    <div className="grid grid-cols-3 gap-2">
                                        <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-700">
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400">Income</p>
                                            <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                                                ৳{stats.cancelled.income.toLocaleString('en-BD')}
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-700">
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400">Expense</p>
                                            <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                                                ৳{stats.cancelled.expense.toLocaleString('en-BD')}
                                            </p>
                                        </div>
                                        <div className="rounded-lg bg-gray-100 p-2 dark:bg-gray-700">
                                            <p className="text-[10px] text-gray-600 dark:text-gray-400">Net</p>
                                            <p className="text-sm font-bold text-gray-600 dark:text-gray-300">
                                                ৳{stats.cancelled.net.toLocaleString('en-BD')}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Total Summary */}
                            <div className="border-t pt-3">
                                <div className="mb-2 flex items-center gap-2">
                                    <div className="h-2 w-2 rounded-full bg-purple-500"></div>
                                    <h3 className="text-xs font-semibold text-gray-700 dark:text-gray-300">
                                        Total (All Status)
                                    </h3>
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                    <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-900/20">
                                        <p className="text-[10px] text-gray-600 dark:text-gray-400">Income</p>
                                        <p className="text-base font-bold text-purple-700 dark:text-purple-400">
                                            ৳{stats.total.income.toLocaleString('en-BD')}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-900/20">
                                        <p className="text-[10px] text-gray-600 dark:text-gray-400">Expense</p>
                                        <p className="text-base font-bold text-purple-700 dark:text-purple-400">
                                            ৳{stats.total.expense.toLocaleString('en-BD')}
                                        </p>
                                    </div>
                                    <div className="rounded-lg bg-purple-50 p-2 dark:bg-purple-900/20">
                                        <p className="text-[10px] text-gray-600 dark:text-gray-400">Net</p>
                                        <p className="text-base font-bold text-purple-700 dark:text-purple-400">
                                            ৳{stats.total.net.toLocaleString('en-BD')}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </Card>
                    )}

                    {/* SearchBar & Filters */}
                    <Card className="p-3">
                        <div className="flex items-center gap-2">
                            <div className="relative flex-1">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none z-10" />
                                <Input
                                    placeholder="Search by note, category, account, or amount..."
                                    value={localFilters.search}
                                    onChange={(e) => handleSearchChange(e.target.value)}
                                    className="h-9 pl-10 pr-10"
                                />
                                {localFilters.search && (
                                    <button
                                        onClick={handleClearSearch}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors z-10"
                                    >
                                        <X className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                            <Button
                                variant={showFilters ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => setShowFilters(!showFilters)}
                                className="h-9 flex-shrink-0"
                            >
                                <SlidersHorizontal className="h-4 w-4" />
                            </Button>
                        </div>

                        {showFilters && (
                            <div className="mt-3 space-y-2 border-t pt-3">
                                <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                                    {/* Type Filter */}
                                    <Select
                                        value={localFilters.type || 'all'}
                                        onValueChange={(v) => handleFilterChange('type', v)}
                                    >
                                        <SelectTrigger className="h-9">
                                            <SelectValue placeholder="All Types" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Types</SelectItem>
                                            <SelectItem value="income">Income</SelectItem>
                                            <SelectItem value="expense">Expense</SelectItem>
                                            <SelectItem value="transfer">Transfer</SelectItem>
                                        </SelectContent>
                                    </Select>

                                    {/* Account Filter */}
                                    <Select
                                        value={localFilters.account_id ? localFilters.account_id.toString() : 'all'}
                                        onValueChange={(v) => handleFilterChange('account_id', v)}
                                    >
                                        <SelectTrigger className="h-9">
                                            <SelectValue placeholder="All Accounts" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Accounts</SelectItem>
                                            {accounts.map(acc => (
                                                <SelectItem key={acc.id} value={acc.id.toString()}>
                                                    {acc.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    {/* Category Filter */}
                                    <Select
                                        value={localFilters.category_id ? localFilters.category_id.toString() : 'all'}
                                        onValueChange={(v) => handleFilterChange('category_id', v)}
                                    >
                                        <SelectTrigger className="h-9">
                                            <SelectValue placeholder="All Categories" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Categories</SelectItem>
                                            {categories.map(cat => (
                                                <SelectItem key={cat.id} value={cat.id.toString()}>
                                                    {cat.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>

                                    {/* Status Filter */}
                                    <Select
                                        value={localFilters.status || 'all'}
                                        onValueChange={(v) => handleFilterChange('status', v)}
                                    >
                                        <SelectTrigger className="h-9">
                                            <SelectValue placeholder="All Status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">All Status</SelectItem>
                                            <SelectItem value="completed">Completed</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="cancelled">Cancelled</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                {hasActiveFilters && (
                                    <Button variant="ghost" size="sm" onClick={clearFilters} className="h-8 w-full text-xs">
                                        Clear All Filters
                                    </Button>
                                )}
                            </div>
                        )}
                    </Card>

                    {/* Records List */}
                    <div className="space-y-4">
                        {isLoading ? (
                            <>
                                <RecordSkeleton />
                                <RecordSkeleton />
                                <RecordSkeleton />
                            </>
                        ) : !records?.data || records.data.length === 0 ? (
                            <Card className="p-8 text-center">
                                <p className="text-gray-500">No transactions found</p>
                            </Card>
                        ) : (
                            (() => {
                                const grouped = records.data.reduce((acc, record) => {
                                    const date = record.transaction_date;
                                    if (!acc[date]) acc[date] = [];
                                    acc[date].push(record);
                                    return acc;
                                }, {} as Record<string, Record[]>);

                                return Object.entries(grouped).map(([date, dateRecords]) => (
                                    <div key={date} className="space-y-2">
                                        <div className="flex items-center gap-3">
                                            <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                                                <p className="text-xs font-semibold text-gray-900 dark:text-white">
                                                    {new Date(date).toLocaleDateString('en-US', {
                                                        weekday: 'short',
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                                                    })}
                                                </p>
                                            </div>
                                            <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                                        </div>

                                        <div className="space-y-2">
                                            {dateRecords.map((record) => {
                                                const typeConfig = {
                                                    income: { icon: TrendingUp, color: 'text-green-600', bg: 'bg-green-50 dark:bg-green-900/20' },
                                                    expense: { icon: TrendingDown, color: 'text-red-600', bg: 'bg-red-50 dark:bg-red-900/20' },
                                                    transfer: { icon: ArrowRightLeft, color: 'text-blue-600', bg: 'bg-blue-50 dark:bg-blue-900/20' },
                                                };
                                                const config = typeConfig[record.type];
                                                const TypeIcon = config.icon;

                                                return (
                                                    <Card key={record.id} className="group p-3 transition-all hover:shadow-md">
                                                        <div className="flex items-start gap-3">
                                                            <div className={`rounded-lg p-2 ${config.bg}`}>
                                                                <TypeIcon className={`h-4 w-4 ${config.color}`} />
                                                            </div>
                                                            <div className="min-w-0 flex-1">
                                                                <div className="flex items-start justify-between gap-2">
                                                                    <div className="min-w-0 flex-1">
                                                                        <p className="truncate text-sm font-medium text-gray-900 dark:text-white">
                                                                            {record.category.name}
                                                                        </p>
                                                                        <p className="truncate text-xs text-gray-500">
                                                                            {record.account.name}
                                                                            {record.type === 'transfer' && record.to_account && (
                                                                                <> → {record.to_account.name}</>
                                                                            )}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex-shrink-0 text-right">
                                                                        <p className={`text-sm font-bold ${config.color}`}>
                                                                            {record.type === 'expense' && '-'}
                                                                            {record.type === 'income' && '+'}
                                                                            ৳{Number(record.amount || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                                {record.note && (
                                                                    <p className="mt-1 line-clamp-1 text-xs text-gray-600 dark:text-gray-400">
                                                                        {record.note}
                                                                    </p>
                                                                )}
                                                                <div className="mt-1.5 flex flex-wrap items-center gap-1">
                                                                    {record.status !== 'completed' && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            {record.status}
                                                                        </Badge>
                                                                    )}
                                                                    {record.tags.slice(0, 3).map(tag => {
                                                                        const TagIcon = (Icon as any)[tag.icon] || Icon.Tag;
                                                                        return (
                                                                            <Badge
                                                                                key={tag.id}
                                                                                className="text-xs"
                                                                                style={{
                                                                                    backgroundColor: tag.color + '20',
                                                                                    borderColor: tag.color + '40',
                                                                                    color: tag.color
                                                                                }}
                                                                            >
                                                                                <TagIcon className="mr-1 h-3 w-3" />
                                                                                {tag.name}
                                                                            </Badge>
                                                                        );
                                                                    })}
                                                                    {record.tags.length > 3 && (
                                                                        <Badge variant="outline" className="text-xs">
                                                                            +{record.tags.length - 3}
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <div className="flex flex-col gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        setSelectedRecord(record);
                                                                        setIsShowOpen(true);
                                                                    }}
                                                                    className="h-7 w-7 p-0"
                                                                >
                                                                    <Eye className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => {
                                                                        setSelectedRecord(record);
                                                                        setIsEditOpen(true);
                                                                    }}
                                                                    className="h-7 w-7 p-0"
                                                                >
                                                                    <Edit2 className="h-4 w-4" />
                                                                </Button>
                                                                <Button
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() => handleDelete(record.id)}
                                                                    className="h-7 w-7 p-0 text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-900/20"
                                                                >
                                                                    <Trash2 className="h-4 w-4" />
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    </Card>
                                                );
                                            })}
                                        </div>
                                    </div>
                                ));
                            })()
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            <CreateModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                accounts={accounts}
                categories={categories}
                tags={tags}
            />

            {selectedRecord && (
                <>
                    <EditModal
                        isOpen={isEditOpen}
                        onClose={() => {
                            setIsEditOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                    />

                    <ShowModal
                        isOpen={isShowOpen}
                        onClose={() => {
                            setIsShowOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                    />
                </>
            )}
        </AppLayout>
    );
}
