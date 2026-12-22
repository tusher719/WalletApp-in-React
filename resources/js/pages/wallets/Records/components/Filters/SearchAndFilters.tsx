// resources/js/pages/wallets/Records/components/Filters/SearchAndFilters.tsx
// VERSION: 6.4 - FIXED: Safe handling for undefined filters object

import React, { useEffect, useState, useMemo } from 'react';
import { Search, X, Filter, TrendingUp, CheckCircle2, Wallet, Tag, CreditCard, DollarSign, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MultiSelect, MultiSelectOption } from '@/pages/wallets/Records/components/UI/multi-select';
import { Slider } from '@/pages/wallets/Records/components/UI/Slider';
import { useDebounce } from '@/hooks/useDebounce';

interface Account {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

interface Category {
    id: number;
    name: string;
    category_icon?: string;
    color?: string;
    count?: number;
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon?: string;
    color?: string;
    count?: number;
}

interface Tag {
    id: number;
    name: string;
    icon?: string;
    color?: string;
}

interface Filters {
    search: string;
    type: (string | number)[];
    account_id: (string | number)[];
    status: (string | number)[];
    category_id: (string | number)[];
    subcategory_id: (string | number)[];
    tag_ids: (string | number)[];
    payment_method: (string | number)[];
    amount_min: string;
    amount_max: string;
    sort_by: string;
    start_date: string;
    end_date: string;
}

interface Props {
    filters: Filters;
    accounts?: Account[];
    categories?: Category[];
    tags?: Tag[];
    records?: any[];
    allRecords?: any[];
    onFilterChange: (key: string, value: any) => void;
    onSearchChange: (value: string) => void;
    onClearSearch: () => void;
    onClearFilters: () => void;
}

const STORAGE_KEY = 'records_filters';

// ✅ Default empty filters structure
const DEFAULT_FILTERS: Filters = {
    search: '',
    type: [],
    account_id: [],
    status: [],
    category_id: [],
    subcategory_id: [],
    tag_ids: [],
    payment_method: [],
    amount_min: '',
    amount_max: '',
    sort_by: 'time_newest',
    start_date: '',
    end_date: '',
};

export default function SearchAndFilters({
    filters: rawFilters,
    accounts = [],
    categories = [],
    tags = [],
    records = [],
    allRecords = [],
    onFilterChange,
    onSearchChange,
    onClearSearch,
    onClearFilters
}: Props) {
    // ✅ CRITICAL FIX: Ensure filters always has valid structure
    const filters = useMemo(() => {
        if (!rawFilters || typeof rawFilters !== 'object') {
            return DEFAULT_FILTERS;
        }

        return {
            search: rawFilters.search || '',
            type: Array.isArray(rawFilters.type) ? rawFilters.type : [],
            account_id: Array.isArray(rawFilters.account_id) ? rawFilters.account_id : [],
            status: Array.isArray(rawFilters.status) ? rawFilters.status : [],
            category_id: Array.isArray(rawFilters.category_id) ? rawFilters.category_id : [],
            subcategory_id: Array.isArray(rawFilters.subcategory_id) ? rawFilters.subcategory_id : [],
            tag_ids: Array.isArray(rawFilters.tag_ids) ? rawFilters.tag_ids : [],
            payment_method: Array.isArray(rawFilters.payment_method) ? rawFilters.payment_method : [],
            amount_min: rawFilters.amount_min || '',
            amount_max: rawFilters.amount_max || '',
            sort_by: rawFilters.sort_by || 'time_newest',
            start_date: rawFilters.start_date || '',
            end_date: rawFilters.end_date || '',
        };
    }, [rawFilters]);

    // Local state for range slider
    const [amountRange, setAmountRange] = useState<[number, number]>([
        Number(filters.amount_min) || 0,
        Number(filters.amount_max) || 100000
    ]);

    // Debounced local search input state to prevent excessive queries & re-renders
    const [localSearch, setLocalSearch] = useState(filters.search || '');
    const debouncedSearch = useDebounce(localSearch, 300);

    useEffect(() => {
        setLocalSearch(filters.search || '');
    }, [filters.search]);

    useEffect(() => {
        if (debouncedSearch !== (filters.search || '')) {
            onSearchChange(debouncedSearch);
        }
    }, [debouncedSearch]);

    useEffect(() => {
        setAmountRange([
            Number(filters.amount_min) || 0,
            Number(filters.amount_max) || 100000
        ]);
    }, [filters.amount_min, filters.amount_max]);

    useEffect(() => {
        const filtersToSave = {
            type: filters.type,
            status: filters.status,
            account_id: filters.account_id,
            category_id: filters.category_id,
            subcategory_id: filters.subcategory_id,
            tag_ids: filters.tag_ids,
            payment_method: filters.payment_method,
            amount_min: filters.amount_min,
            amount_max: filters.amount_max,
            sort_by: filters.sort_by,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(filtersToSave));
    }, [filters]);

    // ✅ FIXED: Safe checks with optional chaining
    const hasActiveFilters =
        (filters.type?.length || 0) > 0 ||
        (filters.status?.length || 0) > 0 ||
        (filters.account_id?.length || 0) > 0 ||
        (filters.category_id?.length || 0) > 0 ||
        (filters.subcategory_id?.length || 0) > 0 ||
        (filters.tag_ids?.length || 0) > 0 ||
        (filters.payment_method?.length || 0) > 0 ||
        !!filters.amount_min ||
        !!filters.amount_max;

    const totalActiveFilters = [
        filters.type?.length || 0,
        filters.status?.length || 0,
        filters.account_id?.length || 0,
        filters.category_id?.length || 0,
        filters.subcategory_id?.length || 0,
        filters.tag_ids?.length || 0,
        filters.payment_method?.length || 0,
        filters.amount_min ? 1 : 0,
        filters.amount_max ? 1 : 0
    ].reduce((a, b) => a + b, 0);

    const handleRangeChange = (values: number[]) => {
        setAmountRange([values[0], values[1]]);
    };

    const handleRangeCommit = (values: number[]) => {
        onFilterChange('amount_min', values[0] > 0 ? values[0].toString() : '');
        onFilterChange('amount_max', values[1] < 100000 ? values[1].toString() : '');
    };

    // ✅ SAFE: Safe array mapping with fallbacks and null checks
    const accountOptions: MultiSelectOption[] = (accounts || []).map(acc => ({
        value: Number(acc?.id || 0),
        label: acc?.name || 'Unknown',
        icon: acc?.icon,
        color: acc?.color,
    }));

    const tagOptions: MultiSelectOption[] = (tags || []).map(tag => ({
        value: Number(tag?.id || 0),
        label: tag?.name || 'Unknown',
        icon: tag?.icon,
        color: tag?.color,
    }));

    const typeOptions: MultiSelectOption[] = [
        { value: 'income', label: 'Income', icon: 'TrendingUp' },
        { value: 'expense', label: 'Expense', icon: 'TrendingDown' },
        { value: 'transfer', label: 'Transfer', icon: 'ArrowRightLeft' },
    ];

    const statusOptions: MultiSelectOption[] = [
        { value: 'completed', label: 'Completed', icon: 'CheckCircle2' },
        { value: 'pending', label: 'Pending', icon: 'Clock' },
        { value: 'cancelled', label: 'Cancelled', icon: 'XCircle' },
    ];

    const paymentMethodOptions: MultiSelectOption[] = [
        { value: 'cash', label: 'Cash', icon: 'Banknote' },
        { value: 'card', label: 'Card', icon: 'CreditCard' },
        { value: 'bank_transfer', label: 'Bank Transfer', icon: 'Building2' },
        { value: 'mobile_banking', label: 'Mobile Banking', icon: 'Smartphone' },
        { value: 'check', label: 'Check', icon: 'FileCheck' },
        { value: 'other', label: 'Other', icon: 'MoreHorizontal' },
    ];

    // ✅ FIXED: Safe record array selection
    const getRecordsArray = () => {
        // Try allRecords first, fall back to records, ensure it's always an array
        if (Array.isArray(allRecords) && allRecords.length > 0) {
            return allRecords;
        }
        if (Array.isArray(records)) {
            return records;
        }
        return [];
    };

    // ✅ FIXED: Memoized category options - HANDLES UNDEFINED CATEGORIES + EMPTY RECORDS
    const categorySubcategoryOptions: MultiSelectOption[] = useMemo(() => {
        const options: MultiSelectOption[] = [];

        // ✅ CRITICAL: Return empty if categories not loaded yet
        if (!categories || !Array.isArray(categories) || categories.length === 0) {
            return options;
        }

        const sortedCategories = [...categories].sort((a, b) =>
            (a?.name || '').localeCompare(b?.name || '')
        );

        const recordsArray = getRecordsArray();

        // ✅ CRITICAL FIX: Handle empty records array FIRST (prevents .filter() errors)
        if (!Array.isArray(recordsArray) || recordsArray.length === 0) {
            // No records loaded yet - use pre-calculated counts only
            sortedCategories.forEach((cat) => {
                if (!cat) return;

                // Category label
                options.push({
                    value: `label_${cat.id}`,
                    label: cat.name || 'Unknown',
                    color: cat.color,
                    isLabel: true,
                });

                // Category option with pre-calculated count
                options.push({
                    value: `cat_${cat.id}`,
                    label: `${cat.name || 'Unknown'} (${cat.count || 0})`,
                    icon: cat.category_icon,
                    color: cat.color,
                    isCategory: true,
                });

                // Subcategories with pre-calculated counts
                if (cat.subcategories && Array.isArray(cat.subcategories) && cat.subcategories.length > 0) {
                    const sortedSubcategories = [...cat.subcategories].sort((a, b) =>
                        (a?.name || '').localeCompare(b?.name || '')
                    );

                    sortedSubcategories.forEach(sub => {
                        if (!sub) return;

                        options.push({
                            value: `sub_${sub.id}`,
                            label: `${sub.name || 'Unknown'} (${sub.count || 0})`,
                            icon: sub.subcat_icon,
                            color: sub.color,
                            isSubcategory: true,
                        });
                    });
                }
            });

            return options;
        }

        // ✅ Normal flow when records exist - calculate counts from data
        sortedCategories.forEach((cat) => {
            if (!cat) return;

            // Category label
            options.push({
                value: `label_${cat.id}`,
                label: cat.name || 'Unknown',
                color: cat.color,
                isLabel: true,
            });

            // ✅ SMART: Use pre-calculated count OR calculate from data
            const categoryCount = cat.count !== undefined
                ? cat.count
                : recordsArray.filter(r => {
                    if (!r || !r.category) return false;
                    return Number(r.category.id) === Number(cat.id);
                }).length;

            options.push({
                value: `cat_${cat.id}`,
                label: `${cat.name || 'Unknown'} (${categoryCount})`,
                icon: cat.category_icon,
                color: cat.color,
                isCategory: true,
            });

            // Subcategories
            if (cat.subcategories && Array.isArray(cat.subcategories) && cat.subcategories.length > 0) {
                const sortedSubcategories = [...cat.subcategories].sort((a, b) =>
                    (a?.name || '').localeCompare(b?.name || '')
                );

                sortedSubcategories.forEach(sub => {
                    if (!sub) return;

                    // ✅ SMART: Use pre-calculated count OR calculate
                    const subcategoryCount = sub.count !== undefined
                        ? sub.count
                        : recordsArray.filter(r => {
                            if (!r || !r.subcategory) return false;
                            return Number(r.subcategory.id) === Number(sub.id);
                        }).length;

                    options.push({
                        value: `sub_${sub.id}`,
                        label: `${sub.name || 'Unknown'} (${subcategoryCount})`,
                        icon: sub.subcat_icon,
                        color: sub.color,
                        isSubcategory: true,
                    });
                });
            }
        });

        return options;
    }, [categories, records, allRecords]);

    const normalizeFilterValue = (value: (string | number)[]): number[] => {
        return (value || []).map(v => Number(v)).filter(v => !isNaN(v));
    };

    return (
        <div className="flex flex-col h-full">
            {/* ✅ FIXED HEADER - Search Bar */}
            <div className="flex-shrink-0 px-4 pt-3 pb-2 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
                <div className="relative group">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors" />
                    <Input
                        placeholder="Search records, notes, tags..."
                        value={localSearch}
                        onChange={(e) => setLocalSearch(e.target.value)}
                        className="h-9 pl-8 pr-8 text-sm bg-white dark:bg-gray-950 border-gray-300 dark:border-gray-700 focus:border-green-500 focus:ring-green-500"
                    />
                    {localSearch && (
                        <button
                            type="button"
                            onClick={() => {
                                setLocalSearch('');
                                onClearSearch();
                            }}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full p-0.5 transition-all"
                            aria-label="Clear search"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    )}
                </div>
            </div>

            {/* ✅ SCROLLABLE CONTENT - Filters */}
            <div className="flex-1 overflow-y-auto px-4 py-3">
                <div className="space-y-3">
                    {/* Divider */}
                    <div className="relative">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-gray-200 dark:border-gray-700"></div>
                        </div>
                        <div className="relative flex justify-center">
                            <span className="bg-white dark:bg-gray-800 px-2 text-[10px] text-gray-500 dark:text-gray-400 font-medium uppercase tracking-wider">
                                Filters
                            </span>
                        </div>
                    </div>

                    {/* Transaction Type */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-emerald-500" />
                            Type
                        </label>
                        <MultiSelect
                            options={typeOptions}
                            selected={filters.type || []}
                            onChange={(values) => onFilterChange('type', values)}
                            placeholder="All types"
                        />
                    </div>

                    {/* Status */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                            Status
                        </label>
                        <MultiSelect
                            options={statusOptions}
                            selected={filters.status || []}
                            onChange={(values) => onFilterChange('status', values)}
                            placeholder="All status"
                        />
                    </div>

                    {/* Account */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <Wallet className="h-3 w-3 text-emerald-500" />
                            Account
                        </label>
                        <MultiSelect
                            options={accountOptions}
                            selected={normalizeFilterValue(filters.account_id || [])}
                            onChange={(values) => onFilterChange('account_id', values)}
                            placeholder="All accounts"
                        />
                    </div>

                    {/* Category & Subcategory */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <Filter className="h-3 w-3 text-emerald-500" />
                            Category & Subcategory
                        </label>
                        <MultiSelect
                            options={categorySubcategoryOptions}
                            selected={[
                                ...(filters.category_id || []).map(id => `cat_${id}`),
                                ...(filters.subcategory_id || []).map(id => `sub_${id}`)
                            ]}
                            onChange={(values) => {
                                const categoryIds: number[] = [];
                                const subcategoryIds: number[] = [];

                                (values || []).forEach(val => {
                                    const strVal = String(val);
                                    if (strVal.startsWith('cat_')) {
                                        const id = Number(strVal.replace('cat_', ''));
                                        if (!isNaN(id)) categoryIds.push(id);
                                    } else if (strVal.startsWith('sub_')) {
                                        const id = Number(strVal.replace('sub_', ''));
                                        if (!isNaN(id)) subcategoryIds.push(id);
                                    }
                                });

                                const newFilters = {
                                    ...filters,
                                    category_id: categoryIds,
                                    subcategory_id: subcategoryIds
                                };

                                onFilterChange('category_subcategory_batch', newFilters);
                            }}
                            placeholder="All categories"
                        />
                    </div>

                    {/* Tags */}
                    {tagOptions.length > 0 && (
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                                <Tag className="h-3 w-3 text-emerald-500" />
                                Tags
                            </label>
                            <MultiSelect
                                options={tagOptions}
                                selected={normalizeFilterValue(filters.tag_ids || [])}
                                onChange={(values) => onFilterChange('tag_ids', values)}
                                placeholder="All tags"
                            />
                        </div>
                    )}

                    {/* Payment Method */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <CreditCard className="h-3 w-3 text-emerald-500" />
                            Payment
                        </label>
                        <MultiSelect
                            options={paymentMethodOptions}
                            selected={filters.payment_method || []}
                            onChange={(values) => onFilterChange('payment_method', values)}
                            placeholder="All methods"
                        />
                    </div>

                    {/* Amount Range */}
                    <div className="space-y-2">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <DollarSign className="h-3 w-3 text-emerald-500" />
                            Amount Range
                        </label>
                        <div className="px-2 py-3 bg-gray-50 dark:bg-gray-900 rounded-lg space-y-3">
                            <Slider
                                min={0}
                                max={100000}
                                step={100}
                                value={amountRange}
                                onValueChange={handleRangeChange}
                                onValueCommit={handleRangeCommit}
                                className="w-full"
                            />
                            <div className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-1">
                                    <span className="text-gray-500 dark:text-gray-400">Min:</span>
                                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                                        ৳{amountRange[0].toLocaleString()}
                                    </span>
                                </div>
                                <div className="flex items-center gap-1">
                                    <span className="text-gray-500 dark:text-gray-400">Max:</span>
                                    <span className="font-semibold text-gray-700 dark:text-gray-300">
                                        {amountRange[1] >= 100000 ? '৳100K+' : `৳${amountRange[1].toLocaleString()}`}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sort By */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <ArrowUpDown className="h-3 w-3 text-gray-500" />
                            Sort
                        </label>
                        <Select
                            value={filters.sort_by || 'time_newest'}
                            onValueChange={(v) => onFilterChange('sort_by', v)}
                        >
                            <SelectTrigger className="h-9 text-sm bg-white dark:bg-gray-950 border-gray-300 dark:border-gray-700">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="time_newest">Newest First</SelectItem>
                                <SelectItem value="time_oldest">Oldest First</SelectItem>
                                <SelectItem value="amount_lowest">Amount: Low → High</SelectItem>
                                <SelectItem value="amount_highest">Amount: High → Low</SelectItem>
                                <SelectItem value="absolute_lowest">Absolute: Low → High</SelectItem>
                                <SelectItem value="absolute_highest">Absolute: High → Low</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Extra bottom padding for scroll */}
                    <div className="h-4"></div>
                </div>
            </div>
        </div>
    );
}
