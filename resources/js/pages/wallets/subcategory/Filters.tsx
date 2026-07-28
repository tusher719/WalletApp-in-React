// resources/js/pages/wallets/Subcategory/Filters.tsx - CORRECTED VERSION

import { ArrowDownAZ, ArrowUpAZ, Layers, Search, SlidersHorizontal, X } from 'lucide-react';

// ✅ FIXED: Updated to match SubCategoryTable
type SortType = 'default' | 'category-az' | 'category-za' | 'subcat-az' | 'subcat-za';
type FilterType = 'all' | 'active' | 'inactive' | 'must' | 'need' | 'want' | 'none';

interface FiltersProps {
    search: string;
    setSearch: (value: string) => void;
    sort: SortType;
    setSort: (value: SortType) => void;
    filter: FilterType;
    setFilter: (value: FilterType) => void;
    showFilters: boolean;
    setShowFilters: (value: boolean) => void;
    totalCount: number;
    filteredCount: number;
    onClearAll: () => void;
}

export default function Filters({
    search,
    setSearch,
    sort,
    setSort,
    filter,
    setFilter,
    showFilters,
    setShowFilters,
    totalCount,
    filteredCount,
    onClearAll,
}: FiltersProps) {
    const hasActiveFilters = filter !== 'all' || sort !== 'default';

    return (
        <div className="sticky top-6 z-10 w-full rounded-xl border border-neutral-200 bg-white/90 p-4 shadow-sm backdrop-blur-xl transition-all duration-300 dark:border-neutral-700 dark:bg-neutral-900/90">
            <div className="flex flex-col gap-4">
                {/* Search + Filter Toggle */}
                <div className="flex gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search subcategories..."
                            className="w-full cursor-text rounded-lg border border-neutral-300 bg-white py-2 pr-10 pl-10 text-sm transition-all focus:border-gray-500 focus:ring-2 focus:ring-gray-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer text-neutral-400 transition-colors hover:text-neutral-600 dark:hover:text-neutral-300"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium whitespace-nowrap transition-all ${
                            showFilters || hasActiveFilters
                                ? 'border-gray-500 bg-gray-400 text-white shadow-lg shadow-gray-500/30'
                                : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                        }`}
                    >
                        <SlidersHorizontal className="h-4 w-4" />
                        Filters
                        {hasActiveFilters && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-gray-600">
                                {[filter !== 'all' ? 1 : 0, sort !== 'default' ? 1 : 0].reduce((a, b) => a + b)}
                            </span>
                        )}
                    </button>
                </div>

                {/* Expandable Filters */}
                <div
                    className={`grid overflow-hidden transition-all duration-300 ${
                        showFilters ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
                    }`}
                >
                    <div className="overflow-hidden">
                        <div className="grid grid-cols-2 gap-4 border-t border-neutral-200 pt-4 dark:border-neutral-700">
                            {/* Sort - ✅ FIXED OPTIONS */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                    <ArrowDownAZ className="h-3.5 w-3.5" />
                                    Sort By
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { value: 'default', label: 'Default', icon: Layers },
                                        { value: 'category-az', label: 'Category A-Z', icon: ArrowDownAZ },
                                        { value: 'category-za', label: 'Category Z-A', icon: ArrowUpAZ },
                                        { value: 'subcat-az', label: 'Name A-Z', icon: ArrowDownAZ },
                                        { value: 'subcat-za', label: 'Name Z-A', icon: ArrowUpAZ },
                                    ].map((opt) => (
                                        <button
                                            key={opt.value}
                                            type="button"
                                            onClick={() => setSort(opt.value as SortType)}
                                            className={`flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                                                sort === opt.value
                                                    ? 'border-gray-500 bg-gray-400 text-white shadow-md'
                                                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-gray-300 hover:bg-gray-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                                            }`}
                                        >
                                            <opt.icon className="h-3.5 w-3.5" />
                                            {opt.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Filter */}
                            <div>
                                <label className="mb-2 flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                    <SlidersHorizontal className="h-3.5 w-3.5" />
                                    Filter By
                                </label>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                        { value: 'all', label: 'All', color: 'gray' },
                                        { value: 'active', label: 'Active', color: 'green' },
                                        { value: 'inactive', label: 'Inactive', color: 'red' },
                                        { value: 'must', label: 'Must', color: 'red' },
                                        { value: 'need', label: 'Need', color: 'yellow' },
                                        { value: 'want', label: 'Want', color: 'green' },
                                        { value: 'none', label: 'None', color: 'neutral' },
                                    ].map((opt) => {
                                        const isActive = filter === opt.value;
                                        let classes = 'cursor-pointer rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ';

                                        if (isActive) {
                                            if (opt.color === 'green') classes += 'border-green-500 bg-green-600 text-white shadow-md';
                                            else if (opt.color === 'red') classes += 'border-red-500 bg-red-600 text-white shadow-md';
                                            else if (opt.color === 'yellow') classes += 'border-yellow-500 bg-yellow-600 text-white shadow-md';
                                            else if (opt.color === 'gray') classes += 'border-gray-400 bg-gray-400 text-white shadow-md';
                                            else classes += 'border-neutral-500 bg-neutral-600 text-white shadow-md';
                                        } else {
                                            classes +=
                                                'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700';
                                        }

                                        return (
                                            <button
                                                key={opt.value}
                                                type="button"
                                                onClick={() => setFilter(opt.value as FilterType)}
                                                className={classes}
                                            >
                                                {opt.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Results */}
                <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-sm dark:border-neutral-700">
                    <span className="text-neutral-600 dark:text-neutral-400">
                        Showing <strong className="text-gray-600 dark:text-gray-400">{filteredCount}</strong> of <strong>{totalCount}</strong>
                    </span>
                    {(search || hasActiveFilters) && (
                        <button
                            onClick={onClearAll}
                            className="cursor-pointer font-medium text-gray-600 transition-colors hover:text-gray-700 dark:text-gray-400"
                        >
                            Clear all
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
