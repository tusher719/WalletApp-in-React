// resources/js/pages/wallets/Records/Components/SearchAndFilters.tsx
// VERSION: 1.0 - Search & Filters Component
// LAST UPDATED: 2025-01-16

import React, { useState } from 'react';
import { Search, X, SlidersHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card } from '@/components/ui/card';

interface Account {
    id: number;
    name: string;
}

interface Category {
    id: number;
    name: string;
}

interface Filters {
    search: string;
    type: string;
    account_id: string;
    status: string;
    category_id: string;
    start_date: string;
    end_date: string;
}

interface Props {
    filters: Filters;
    accounts: Account[];
    categories: Category[];
    onFilterChange: (key: string, value: any) => void;
    onSearchChange: (value: string) => void;
    onClearSearch: () => void;
    onClearFilters: () => void;
}

export default function SearchAndFilters({
    filters,
    accounts,
    categories,
    onFilterChange,
    onSearchChange,
    onClearSearch,
    onClearFilters
}: Props) {
    const [showFilters, setShowFilters] = useState(false);

    const hasActiveFilters = Object.entries(filters).some(
        ([key, value]) => key !== 'search' && value !== '' && value !== null
    );

    return (
        <Card className="p-3">
            {/* Search Bar */}
            <div className="flex items-center gap-2">
                <div className="relative flex-1">
                    <Search className="pointer-events-none absolute left-3 top-1/2 z-10 h-4 w-4 -translate-y-1/2 text-gray-400" />
                    <Input
                        placeholder="Search by note, category, account, or amount..."
                        value={filters.search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="h-9 pl-10 pr-10"
                    />
                    {filters.search && (
                        <button
                            onClick={onClearSearch}
                            className="absolute right-3 top-1/2 z-10 -translate-y-1/2 text-gray-400 transition-colors hover:text-gray-600 dark:hover:text-gray-300"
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

            {/* Filters Section */}
            {showFilters && (
                <div className="mt-3 space-y-2 border-t pt-3">
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
                        {/* Type Filter */}
                        <Select
                            value={filters.type || 'all'}
                            onValueChange={(v) => onFilterChange('type', v)}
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
                            value={filters.account_id || 'all'}
                            onValueChange={(v) => onFilterChange('account_id', v)}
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
                            value={filters.category_id || 'all'}
                            onValueChange={(v) => onFilterChange('category_id', v)}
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
                            value={filters.status || 'all'}
                            onValueChange={(v) => onFilterChange('status', v)}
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

                    {/* Date Range Filters */}
                    <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        <div>
                            <Input
                                type="date"
                                value={filters.start_date}
                                onChange={(e) => onFilterChange('start_date', e.target.value)}
                                className="h-9"
                                placeholder="Start Date"
                            />
                        </div>
                        <div>
                            <Input
                                type="date"
                                value={filters.end_date}
                                onChange={(e) => onFilterChange('end_date', e.target.value)}
                                className="h-9"
                                placeholder="End Date"
                            />
                        </div>
                    </div>

                    {/* Clear Filters Button */}
                    {hasActiveFilters && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClearFilters}
                            className="h-8 w-full text-xs"
                        >
                            Clear All Filters
                        </Button>
                    )}
                </div>
            )}
        </Card>
    );
}
