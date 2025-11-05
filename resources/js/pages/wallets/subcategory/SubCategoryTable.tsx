// resources/js/pages/wallets/Subcategory/SubCategoryTable.tsx

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { ArrowDownAZ, ArrowUpAZ, Eye, Layers, Pencil, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { SubCategoryTableProps } from './types';

type SortType = 'default' | 'a-z' | 'z-a' | 'newest' | 'oldest';
type FilterType = 'all' | 'active' | 'inactive' | 'must' | 'need' | 'want' | 'none';

export default function SubCategoryTable({ subcategories, onView, onEdit, onDelete }: SubCategoryTableProps) {
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<SortType>('default');
    const [filter, setFilter] = useState<FilterType>('all');
    const [showFilters, setShowFilters] = useState(false);

    // Filter & Sort Logic
    const filteredData = useMemo(() => {
        let result = [...subcategories];

        // Search
        if (search) {
            result = result.filter(
                (sub) => sub.name.toLowerCase().includes(search.toLowerCase()) || sub.category.name.toLowerCase().includes(search.toLowerCase()),
            );
        }

        // Filter
        if (filter !== 'all') {
            if (filter === 'active' || filter === 'inactive') {
                result = result.filter((sub) => sub.status === filter);
            } else {
                result = result.filter((sub) => sub.nature === filter);
            }
        }

        // Sort
        if (sort === 'a-z') {
            result.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sort === 'z-a') {
            result.sort((a, b) => b.name.localeCompare(a.name));
        } else if (sort === 'newest') {
            result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        } else if (sort === 'oldest') {
            result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        }

        return result;
    }, [subcategories, search, sort, filter]);

    // Group by category
    const grouped = useMemo(() => {
        return filteredData.reduce(
            (acc, sub) => {
                const catName = sub.category.name;
                if (!acc[catName]) {
                    acc[catName] = {
                        category: sub.category,
                        items: [],
                    };
                }
                acc[catName].items.push(sub);
                return acc;
            },
            {} as Record<string, { category: (typeof filteredData)[0]['category']; items: typeof filteredData }>,
        );
    }, [filteredData]);

    const totalCount = subcategories.length;
    const filteredCount = filteredData.length;

    return (
        <div className="space-y-6">
            {/* Modern Search & Filter Bar */}
            <div className="sticky top-0 z-10 rounded-xl border border-neutral-200 bg-white/80 p-4 shadow-sm backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    {/* Search Bar */}
                    <div className="relative flex-1 md:max-w-md">
                        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name or category..."
                            className="w-full rounded-lg border border-neutral-300 bg-white py-2 pr-10 pl-10 text-sm transition-all focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute top-1/2 right-3 -translate-y-1/2 text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-300"
                            >
                                <X className="h-4 w-4" />
                            </button>
                        )}
                    </div>

                    {/* Filter Toggle Button */}
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                            showFilters || filter !== 'all' || sort !== 'default'
                                ? 'border-purple-300 bg-purple-50 text-purple-700 dark:border-purple-700 dark:bg-purple-900/30 dark:text-purple-300'
                                : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                        }`}
                    >
                        <SlidersHorizontal className="h-4 w-4" />
                        Filters
                        {(filter !== 'all' || sort !== 'default') && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-purple-600 text-xs text-white">
                                {[filter !== 'all' ? 1 : 0, sort !== 'default' ? 1 : 0].reduce((a, b) => a + b)}
                            </span>
                        )}
                    </button>
                </div>

                {/* Expandable Filters */}
                {showFilters && (
                    <div className="mt-4 grid grid-cols-1 gap-4 border-t border-neutral-200 pt-4 md:grid-cols-2 dark:border-neutral-700">
                        {/* Sort Options */}
                        <div>
                            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                <ArrowDownAZ className="h-3.5 w-3.5" />
                                Sort By
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'default', label: 'Default', icon: Layers },
                                    { value: 'a-z', label: 'A-Z', icon: ArrowDownAZ },
                                    { value: 'z-a', label: 'Z-A', icon: ArrowUpAZ },
                                ].map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => setSort(option.value as SortType)}
                                        className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                                            sort === option.value
                                                ? 'border-purple-300 bg-purple-600 text-white shadow-md shadow-purple-500/30'
                                                : 'border-neutral-300 bg-white text-neutral-700 hover:border-purple-300 hover:bg-purple-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                                        }`}
                                    >
                                        <option.icon className="h-3.5 w-3.5" />
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Filter Options */}
                        <div>
                            <label className="mb-2 flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                <SlidersHorizontal className="h-3.5 w-3.5" />
                                Filter By
                            </label>
                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'all', label: 'All', color: 'neutral' },
                                    { value: 'active', label: 'Active', color: 'green' },
                                    { value: 'inactive', label: 'Inactive', color: 'red' },
                                    { value: 'must', label: 'Must', color: 'red' },
                                    { value: 'need', label: 'Need', color: 'yellow' },
                                    { value: 'want', label: 'Want', color: 'green' },
                                    { value: 'none', label: 'None', color: 'neutral' },
                                ].map((option) => (
                                    <button
                                        key={option.value}
                                        onClick={() => setFilter(option.value as FilterType)}
                                        className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                                            filter === option.value
                                                ? option.color === 'green'
                                                    ? 'border-green-300 bg-green-600 text-white'
                                                    : option.color === 'red'
                                                      ? 'border-red-300 bg-red-600 text-white'
                                                      : option.color === 'yellow'
                                                        ? 'border-yellow-300 bg-yellow-600 text-white'
                                                        : 'border-purple-300 bg-purple-600 text-white'
                                                : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
                                        }`}
                                    >
                                        {option.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Results Count */}
                <div className="mt-4 flex items-center justify-between border-t border-neutral-200 pt-3 dark:border-neutral-700">
                    <p className="text-sm text-neutral-600 dark:text-neutral-400">
                        Showing <span className="font-semibold text-purple-600 dark:text-purple-400">{filteredCount}</span> of{' '}
                        <span className="font-semibold">{totalCount}</span> subcategories
                    </p>
                    {(search || filter !== 'all' || sort !== 'default') && (
                        <button
                            onClick={() => {
                                setSearch('');
                                setFilter('all');
                                setSort('default');
                            }}
                            className="text-sm font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400 dark:hover:text-purple-300"
                        >
                            Clear all
                        </button>
                    )}
                </div>
            </div>

            {/* Grouped Tables */}
            {Object.keys(grouped).length > 0 ? (
                <div className="space-y-6">
                    {Object.entries(grouped).map(([categoryName, { category, items }]) => (
                        <div key={categoryName} className="group space-y-3">
                            {/* Modern Category Header */}
                            <div
                                className="flex items-center gap-3 rounded-lg border border-neutral-200 p-3 transition-all dark:border-neutral-700"
                                style={{
                                    background: `linear-gradient(135deg, ${category.color || '#a855f7'}15 0%, transparent 100%)`,
                                }}
                            >
                                <div
                                    className="flex h-10 w-10 items-center justify-center rounded-lg shadow-sm"
                                    style={{ backgroundColor: category.color || '#a855f7' }}
                                >
                                    <IconDisplay iconName={category.category_icon} size="sm" className="text-white" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-neutral-900 dark:text-white">{categoryName}</h3>
                                    <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                        {items.length} subcategor{items.length !== 1 ? 'ies' : 'y'}
                                    </p>
                                </div>
                            </div>

                            {/* Minimalistic Table */}
                            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
                                        <thead className="bg-neutral-50/50 dark:bg-neutral-800/50">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                                    Name
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                                    Nature
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                                    Icon
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                                    Color
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                                    Status
                                                </th>
                                                <th className="px-4 py-3 text-right text-xs font-medium tracking-wider text-neutral-500 uppercase dark:text-neutral-400">
                                                    Actions
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                                            {items.map((sub) => (
                                                <tr key={sub.id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                                    <td className="px-4 py-3 text-sm font-medium text-neutral-900 dark:text-white">{sub.name}</td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <span
                                                            className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${
                                                                sub.nature === 'must'
                                                                    ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                                    : sub.nature === 'need'
                                                                      ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                                                      : sub.nature === 'want'
                                                                        ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                        : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400'
                                                            }`}
                                                        >
                                                            {sub.nature}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <IconDisplay
                                                            iconName={sub.subcat_icon}
                                                            size="sm"
                                                            className="text-neutral-600 dark:text-neutral-400"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <div
                                                            className="h-5 w-10 rounded border border-neutral-300 shadow-sm dark:border-neutral-600"
                                                            style={{ backgroundColor: sub.color || '#e5e7eb' }}
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                                                                sub.status === 'active'
                                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                            }`}
                                                        >
                                                            <span className="h-1 w-1 rounded-full bg-current"></span>
                                                            {sub.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 py-3 text-right text-sm">
                                                        <div className="flex justify-end gap-1">
                                                            <button
                                                                onClick={() => onView(sub)}
                                                                className="group/btn rounded-lg p-2 text-blue-600 transition-all hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-900/30"
                                                                title="View"
                                                            >
                                                                <Eye className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                                                            </button>
                                                            <button
                                                                onClick={() => onEdit(sub)}
                                                                className="group/btn rounded-lg p-2 text-amber-600 transition-all hover:bg-amber-50 dark:text-amber-400 dark:hover:bg-amber-900/30"
                                                                title="Edit"
                                                            >
                                                                <Pencil className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                                                            </button>
                                                            <button
                                                                onClick={() => onDelete(sub.id)}
                                                                className="group/btn rounded-lg p-2 text-red-600 transition-all hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/30"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="h-4 w-4 transition-transform group-hover/btn:scale-110" />
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50 p-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
                    <Search className="mx-auto h-12 w-12 text-neutral-400" />
                    <h3 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">No results found</h3>
                    <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Try adjusting your search or filter criteria</p>
                </div>
            )}
        </div>
    );
}
