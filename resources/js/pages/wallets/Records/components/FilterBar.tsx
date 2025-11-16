// resources/js/pages/wallets/Records/Components/FilterSidebar.tsx
// VERSION: 2.0 - Modern Live Filter Sidebar
// LAST UPDATED: 2025-01-16

import React from 'react';
import { Search, X, Filter, Calendar, DollarSign, FolderOpen, Tag as TagIcon } from 'lucide-react';
import * as Icon from 'lucide-react';

interface Account {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
    type: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Filters {
    type?: string;
    account_id?: number;
    category_id?: number;
    start_date?: string;
    end_date?: string;
    status?: string;
    search?: string;
}

interface Props {
    filters: Filters;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    onFilterChange: (filters: Filters) => void;
}

export default function FilterSidebar({ filters, accounts, categories, tags, onFilterChange }: Props) {
    const handleChange = (key: keyof Filters, value: any) => {
        onFilterChange({ ...filters, [key]: value });
    };

    const clearFilters = () => {
        onFilterChange({});
    };

    const hasActiveFilters = Object.keys(filters).some(
        key => filters[key as keyof Filters] !== undefined && filters[key as keyof Filters] !== ''
    );

    return (
        <div className="sticky top-4 space-y-4">
            {/* Filter Header */}
            <div className="rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 p-4 text-white shadow-lg">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        <h3 className="font-semibold">Filters</h3>
                    </div>
                    {hasActiveFilters && (
                        <button
                            onClick={clearFilters}
                            className="rounded-lg bg-white/20 p-1.5 backdrop-blur-sm transition-all hover:bg-white/30"
                            title="Clear all filters"
                        >
                            <X className="h-4 w-4" />
                        </button>
                    )}
                </div>
                {hasActiveFilters && (
                    <p className="mt-2 text-xs text-white/80">
                        {Object.keys(filters).filter(k => filters[k as keyof Filters]).length} active
                    </p>
                )}
            </div>

            {/* Filters Card */}
            <div className="space-y-3 rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
                {/* Search */}
                <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        <Search className="h-4 w-4" />
                        Search
                    </label>
                    <div className="relative">
                        <input
                            type="text"
                            placeholder="Search transactions..."
                            value={filters.search || ''}
                            onChange={(e) => handleChange('search', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 placeholder-gray-400 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                        />
                        {filters.search && (
                            <button
                                onClick={() => handleChange('search', '')}
                                className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-600"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                </div>

                {/* Type Filter */}
                <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        <DollarSign className="h-4 w-4" />
                        Type
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { value: '', label: 'All' },
                            { value: 'income', label: 'Income', color: 'green' },
                            { value: 'expense', label: 'Expense', color: 'red' },
                            { value: 'transfer', label: 'Transfer', color: 'blue' },
                        ].map((type) => (
                            <button
                                key={type.value}
                                onClick={() => handleChange('type', type.value)}
                                className={`rounded-lg border-2 px-2 py-2 text-xs font-medium transition-all ${
                                    (filters.type || '') === type.value
                                        ? type.color === 'green'
                                            ? 'border-green-500 bg-green-50 text-green-700 dark:bg-green-900/30'
                                            : type.color === 'red'
                                            ? 'border-red-500 bg-red-50 text-red-700 dark:bg-red-900/30'
                                            : type.color === 'blue'
                                            ? 'border-blue-500 bg-blue-50 text-blue-700 dark:bg-blue-900/30'
                                            : 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30'
                                        : 'border-gray-300 hover:border-gray-400 dark:border-gray-600'
                                }`}
                            >
                                {type.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Account Filter */}
                <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        <FolderOpen className="h-4 w-4" />
                        Account
                    </label>
                    <select
                        value={filters.account_id || ''}
                        onChange={(e) => handleChange('account_id', e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">All Accounts</option>
                        {accounts.map((account) => (
                            <option key={account.id} value={account.id}>
                                {account.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Category Filter */}
                <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        <FolderOpen className="h-4 w-4" />
                        Category
                    </label>
                    <select
                        value={filters.category_id || ''}
                        onChange={(e) => handleChange('category_id', e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">All Categories</option>
                        {categories.map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                {/* Status Filter */}
                <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        Status
                    </label>
                    <select
                        value={filters.status || ''}
                        onChange={(e) => handleChange('status', e.target.value)}
                        className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                    >
                        <option value="">All Status</option>
                        <option value="completed">Completed</option>
                        <option value="pending">Pending</option>
                        <option value="cancelled">Cancelled</option>
                    </select>
                </div>

                {/* Date Range */}
                <div>
                    <label className="mb-2 flex items-center gap-2 text-xs font-medium text-gray-700 dark:text-gray-300">
                        <Calendar className="h-4 w-4" />
                        Date Range
                    </label>
                    <div className="space-y-2">
                        <input
                            type="date"
                            value={filters.start_date || ''}
                            onChange={(e) => handleChange('start_date', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            placeholder="Start date"
                        />
                        <input
                            type="date"
                            value={filters.end_date || ''}
                            onChange={(e) => handleChange('end_date', e.target.value)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-900 transition-all focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 dark:border-gray-600 dark:bg-gray-700 dark:text-white"
                            placeholder="End date"
                        />
                    </div>
                </div>
            </div>

            {/* Quick Stats */}
            <div className="rounded-xl border border-gray-200 bg-gradient-to-br from-gray-50 to-gray-100 p-4 dark:border-gray-700 dark:from-gray-800 dark:to-gray-900">
                <h4 className="mb-3 text-sm font-semibold text-gray-900 dark:text-white">
                    Quick Info
                </h4>
                <div className="space-y-2 text-xs text-gray-600 dark:text-gray-400">
                    <div className="flex justify-between">
                        <span>Accounts:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{accounts.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Categories:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{categories.length}</span>
                    </div>
                    <div className="flex justify-between">
                        <span>Tags:</span>
                        <span className="font-medium text-gray-900 dark:text-white">{tags.length}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
