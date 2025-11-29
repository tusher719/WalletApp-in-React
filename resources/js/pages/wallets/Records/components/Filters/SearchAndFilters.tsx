// resources/js/pages/wallets/Records/components/Filters/SearchAndFilters.tsx
import React, { useEffect, useState } from 'react';
import { Search, X, Filter, TrendingUp, CheckCircle2, Wallet, Tag, CreditCard, DollarSign, ArrowUpDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { MultiSelect, MultiSelectOption } from '@/pages/wallets/Records/components/UI/multi-select';
import { Slider } from '@/pages/wallets/Records/components/UI/Slider';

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
    subcategories?: Subcategory[];
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon?: string;
    color?: string;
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
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    records?: any[]; // Filtered records for display
    allRecords?: any[]; // ✅ ALL unfiltered records for count calculation
    onFilterChange: (key: string, value: any) => void;
    onSearchChange: (value: string) => void;
    onClearSearch: () => void;
    onClearFilters: () => void;
}

const STORAGE_KEY = 'records_filters';

export default function SearchAndFilters({
    filters,
    accounts,
    categories,
    tags,
    records = [],
    allRecords = [],
    onFilterChange,
    onSearchChange,
    onClearSearch,
    onClearFilters
}: Props) {
    // Local state for range slider
    const [amountRange, setAmountRange] = useState<[number, number]>([
        Number(filters.amount_min) || 0,
        Number(filters.amount_max) || 100000
    ]);

    // Update local range when filters change from outside
    useEffect(() => {
        setAmountRange([
            Number(filters.amount_min) || 0,
            Number(filters.amount_max) || 100000
        ]);
    }, [filters.amount_min, filters.amount_max]);

    // Save filters to localStorage on change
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

    // Check if any filters are active
    const hasActiveFilters =
        filters.type.length > 0 ||
        filters.status.length > 0 ||
        filters.account_id.length > 0 ||
        filters.category_id.length > 0 ||
        filters.subcategory_id.length > 0 ||
        filters.tag_ids.length > 0 ||
        filters.payment_method.length > 0 ||
        filters.amount_min ||
        filters.amount_max;

    const totalActiveFilters = [
        filters.type.length,
        filters.status.length,
        filters.account_id.length,
        filters.category_id.length,
        filters.subcategory_id.length,
        filters.tag_ids.length,
        filters.payment_method.length,
        filters.amount_min ? 1 : 0,
        filters.amount_max ? 1 : 0
    ].reduce((a, b) => a + b, 0);

    // Handle range slider change
    const handleRangeChange = (values: number[]) => {
        setAmountRange([values[0], values[1]]);
    };

    // Apply range filter on release
    const handleRangeCommit = (values: number[]) => {
        onFilterChange('amount_min', values[0] > 0 ? values[0].toString() : '');
        onFilterChange('amount_max', values[1] < 100000 ? values[1].toString() : '');
    };

    // Prepare options for MultiSelect
    const accountOptions: MultiSelectOption[] = accounts.map(acc => ({
        value: Number(acc.id),
        label: acc.name,
        icon: acc.icon,
        color: acc.color,
    }));

    const tagOptions: MultiSelectOption[] = tags.map(tag => ({
        value: Number(tag.id),
        label: tag.name,
        icon: tag.icon,
        color: tag.color,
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

    // ✅ Create Category & Subcategory Options with LABELS
    // IMPORTANT: Use allRecords for counts (not filtered records)
    const recordsForCount = allRecords && allRecords.length > 0 ? allRecords : records;

    console.log('📊 Records for Count DEBUG:', {
        allRecords_exists: !!allRecords,
        allRecords_length: allRecords?.length || 0,
        allRecords_isArray: Array.isArray(allRecords),
        records_length: records?.length || 0,
        recordsForCount_length: recordsForCount?.length || 0,
        first_record_full: recordsForCount?.[0],
        first_record_category: recordsForCount?.[0]?.category,
        first_record_subcategory: recordsForCount?.[0]?.subcategory,
        categories_available: categories?.length || 0
    });

    const categorySubcategoryOptions: MultiSelectOption[] = [];

    // Sort ALL categories A-Z
    const sortedCategories = [...categories].sort((a, b) => a.name.localeCompare(b.name));

    console.log('🔍 Starting category loop, total categories:', sortedCategories.length);

    sortedCategories.forEach((cat, catIndex) => {
        // Add LABEL (non-selectable group header) with category color background
        categorySubcategoryOptions.push({
            value: `label_${cat.id}`,
            label: cat.name,
            color: cat.color, // ✅ Pass color to label
            isLabel: true,
        });

        // Calculate category total count from ALL records (unfiltered)
        // ✅ FIXED: Proper type checking and comparison
        const categoryRecords = recordsForCount.filter(r => {
            // Check if record and category exist
            if (!r || !r.category) {
                console.log(`⚠️ Record missing category:`, r);
                return false;
            }

            // Convert both to numbers for comparison
            const recordCatId = Number(r.category.id);
            const filterCatId = Number(cat.id);

            const matches = recordCatId === filterCatId;

            if (catIndex === 0 && matches) {
                console.log(`✅ Match found for ${cat.name}:`, {
                    recordCatId,
                    filterCatId,
                    record: r
                });
            }

            return matches;
        });

        const categoryCount = categoryRecords.length;

        console.log(`📈 Category "${cat.name}" (ID: ${cat.id}) count:`, categoryCount, 'matching records:', categoryRecords.length > 0 ? categoryRecords.slice(0, 2) : 'none');

        // Add CATEGORY as selectable option WITH icon and checkbox
        categorySubcategoryOptions.push({
            value: `cat_${cat.id}`,
            label: `${cat.name} (${categoryCount})`,
            icon: cat.category_icon,
            color: cat.color,
            isCategory: true,
        });

        // Add SUBCATEGORIES directly under their category
        if (cat.subcategories && cat.subcategories.length > 0) {
            const sortedSubcategories = [...cat.subcategories].sort((a, b) => a.name.localeCompare(b.name));
            sortedSubcategories.forEach(sub => {
                // Calculate subcategory count from ALL records (unfiltered)
                // ✅ FIXED: Proper type checking and comparison
                const subcategoryCount = recordsForCount.filter(r => {
                    // Check if record and subcategory exist
                    if (!r || !r.subcategory) return false;

                    // Convert both to numbers for comparison
                    const recordSubcatId = Number(r.subcategory.id);
                    const filterSubcatId = Number(sub.id);

                    return recordSubcatId === filterSubcatId;
                }).length;

                console.log(`  📊 Subcategory "${sub.name}" (ID: ${sub.id}) count:`, subcategoryCount);

                categorySubcategoryOptions.push({
                    value: `sub_${sub.id}`,
                    label: `${sub.name} (${subcategoryCount})`,
                    icon: sub.subcat_icon,
                    color: sub.color,
                    isSubcategory: true,
                });
            });
        }
    });

    // Normalize filter values
    const normalizeFilterValue = (value: (string | number)[]): number[] => {
        return value.map(v => Number(v)).filter(v => !isNaN(v));
    };

    return (
        <div className="flex flex-col h-full">
            {/* Scrollable Content */}
            <div className="flex-1 overflow-y-auto px-4 py-3 space-y-3">
                {/* Search Bar */}
                <div className="relative group">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400 group-focus-within:text-green-500 transition-colors" />
                    <Input
                        placeholder="Search..."
                        value={filters.search}
                        onChange={(e) => onSearchChange(e.target.value)}
                        className="h-9 pl-8 pr-8 text-sm bg-white dark:bg-gray-950 border-gray-300 dark:border-gray-700 focus:border-green-500 focus:ring-green-500"
                    />
                    {filters.search && (
                        <button
                            onClick={onClearSearch}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 bg-gray-100 dark:bg-gray-800 rounded-full p-0.5 transition-all"
                        >
                            <X className="h-3 w-3" />
                        </button>
                    )}
                </div>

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

                {/* Filters */}
                <div className="space-y-2.5">
                    {/* Transaction Type */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <TrendingUp className="h-3 w-3 text-green-500" />
                            Type
                        </label>
                        <MultiSelect
                            options={typeOptions}
                            selected={filters.type}
                            onChange={(values) => onFilterChange('type', values)}
                            placeholder="All types"
                        />
                    </div>

                    {/* Status */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <CheckCircle2 className="h-3 w-3 text-blue-500" />
                            Status
                        </label>
                        <MultiSelect
                            options={statusOptions}
                            selected={filters.status}
                            onChange={(values) => onFilterChange('status', values)}
                            placeholder="All status"
                        />
                    </div>

                    {/* Account */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <Wallet className="h-3 w-3 text-purple-500" />
                            Account
                        </label>
                        <MultiSelect
                            options={accountOptions}
                            selected={normalizeFilterValue(filters.account_id)}
                            onChange={(values) => onFilterChange('account_id', values)}
                            placeholder="All accounts"
                        />
                    </div>

                    {/* ✅ Category & Subcategory - Simple MultiSelect (like other filters) */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <Filter className="h-3 w-3 text-orange-500" />
                            Category & Subcategory
                        </label>
                        <MultiSelect
                            options={categorySubcategoryOptions}
                            selected={[
                                ...filters.category_id.map(id => `cat_${id}`),
                                ...filters.subcategory_id.map(id => `sub_${id}`)
                            ]}
                            onChange={(values) => {
                                console.log('🔍 MultiSelect onChange received:', values);

                                // Split category and subcategory IDs based on prefix
                                const categoryIds: number[] = [];
                                const subcategoryIds: number[] = [];

                                values.forEach(val => {
                                    const strVal = String(val);
                                    if (strVal.startsWith('cat_')) {
                                        const id = Number(strVal.replace('cat_', ''));
                                        if (!isNaN(id)) {
                                            categoryIds.push(id);
                                        }
                                    } else if (strVal.startsWith('sub_')) {
                                        const id = Number(strVal.replace('sub_', ''));
                                        if (!isNaN(id)) {
                                            subcategoryIds.push(id);
                                        }
                                    }
                                });

                                console.log('📤 Final IDs - Categories:', categoryIds, 'Subcategories:', subcategoryIds);

                                // ✅ CRITICAL FIX: Batch update to prevent race condition
                                // Create new filters object with both updates at once
                                const newFilters = {
                                    ...filters,
                                    category_id: categoryIds,
                                    subcategory_id: subcategoryIds
                                };

                                console.log('🔄 Calling onFilterChange with batch update');

                                // Call with a special key to trigger batch update
                                onFilterChange('category_subcategory_batch', newFilters);
                            }}
                            placeholder="All categories"
                        />
                    </div>

                    {/* Tags */}
                    {tagOptions.length > 0 && (
                        <div className="space-y-1.5">
                            <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                                <Tag className="h-3 w-3 text-cyan-500" />
                                Tags
                            </label>
                            <MultiSelect
                                options={tagOptions}
                                selected={normalizeFilterValue(filters.tag_ids)}
                                onChange={(values) => onFilterChange('tag_ids', values)}
                                placeholder="All tags"
                            />
                        </div>
                    )}

                    {/* Payment Method */}
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-semibold text-gray-700 dark:text-gray-300 uppercase tracking-wide flex items-center gap-1">
                            <CreditCard className="h-3 w-3 text-indigo-500" />
                            Payment
                        </label>
                        <MultiSelect
                            options={paymentMethodOptions}
                            selected={filters.payment_method}
                            onChange={(values) => onFilterChange('payment_method', values)}
                            placeholder="All methods"
                        />
                    </div>

                    {/* Amount Range with Slider */}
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
                </div>
            </div>

            {/* ✅ Fixed Clear All Filters Button at Bottom */}
            <div className="sticky bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-white via-white to-transparent dark:from-gray-800 dark:via-gray-800 dark:to-transparent border-t border-gray-200 dark:border-gray-700">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={onClearFilters}
                    disabled={!hasActiveFilters}
                    className="w-full h-9 text-sm text-red-600 hover:text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/30 border-red-200 dark:border-red-800 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-sm"
                >
                    <X className="h-4 w-4 mr-2" />
                    Clear All Filters {totalActiveFilters > 0 && `(${totalActiveFilters})`}
                </Button>
            </div>
        </div>
    );
}
