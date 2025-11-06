// resources/js/pages/wallets/Subcategory/SubCategoryTable.tsx - V2.1

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { ArrowDownAZ, ArrowUpAZ, Eye, Layers, Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ParentCategory, SubCategoryTableProps } from './types';

type SortType = 'default' | 'a-z' | 'z-a';
type FilterType = 'all' | 'active' | 'inactive' | 'must' | 'need' | 'want' | 'none';

interface ExtendedTableProps extends SubCategoryTableProps {
    categories: ParentCategory[];
    onCreate: (categoryId: number) => void;
}

export default function SubCategoryTable({ subcategories, categories, onView, onEdit, onDelete, onCreate }: ExtendedTableProps) {
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<SortType>('default');
    const [filter, setFilter] = useState<FilterType>('all');
    const [showFilters, setShowFilters] = useState(false);

    // Filter & Sort
    const filteredData = useMemo(() => {
        let result = [...subcategories];

        if (search) {
            result = result.filter(
                (sub) =>
                    sub.name.toLowerCase().includes(search.toLowerCase()) ||
                    sub.category.name.toLowerCase().includes(search.toLowerCase()),
            );
        }

        if (filter !== 'all') {
            if (filter === 'active' || filter === 'inactive') {
                result = result.filter((sub) => sub.status === filter);
            } else {
                result = result.filter((sub) => sub.nature === filter);
            }
        }

        if (sort === 'a-z') {
            result.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sort === 'z-a') {
            result.sort((a, b) => b.name.localeCompare(a.name));
        }

        return result;
    }, [subcategories, search, sort, filter]);

    // Group by category
    const grouped = useMemo(() => {
        return filteredData.reduce(
            (acc, sub) => {
                const catName = sub.category.name;
                if (!acc[catName]) {
                    acc[catName] = { category: sub.category, items: [] };
                }
                acc[catName].items.push(sub);
                return acc;
            },
            {} as Record<string, { category: typeof filteredData[0]['category']; items: typeof filteredData }>,
        );
    }, [filteredData]);

    return (
        <div className="space-y-4">
            {/* Fixed Width Filter Bar */}
            <div className="sticky top-6 z-10 rounded-xl border border-neutral-200 bg-white/90 p-4 shadow-sm backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/90">
                <div className="flex flex-col gap-4">
                    {/* Search + Filter Toggle */}
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Search..."
                                className="w-full rounded-lg border border-neutral-300 bg-white py-2 pl-10 pr-10 text-sm focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 focus:outline-none dark:border-neutral-600 dark:bg-neutral-800 dark:text-white"
                            />
                            {search && (
                                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-600">
                                    <X className="h-4 w-4" />
                                </button>
                            )}
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-all ${
                                showFilters || filter !== 'all' || sort !== 'default'
                                    ? 'border-purple-500 bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                                    : 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300'
                            }`}
                        >
                            <SlidersHorizontal className="h-4 w-4" />
                            Filters
                            {(filter !== 'all' || sort !== 'default') && (
                                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-xs font-bold text-purple-600">
                                    {[filter !== 'all' ? 1 : 0, sort !== 'default' ? 1 : 0].reduce((a, b) => a + b)}
                                </span>
                            )}
                        </button>
                    </div>

                    {/* Expandable Filters */}
                    {showFilters && (
                        <div className="grid grid-cols-2 gap-4 border-t border-neutral-200 pt-4 dark:border-neutral-700">
                            {/* Sort */}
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
                                    ].map((opt) => (
                                        <button
                                            key={opt.value}
                                            onClick={() => setSort(opt.value as SortType)}
                                            className={`flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                                                sort === opt.value
                                                    ? 'border-purple-500 bg-purple-600 text-white shadow-md'
                                                    : 'border-neutral-300 bg-white text-neutral-700 hover:border-purple-300 hover:bg-purple-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700'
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
                                        { value: 'all', label: 'All', color: 'purple' },
                                        { value: 'active', label: 'Active', color: 'green' },
                                        { value: 'inactive', label: 'Inactive', color: 'red' },
                                        { value: 'must', label: 'Must', color: 'red' },
                                        { value: 'need', label: 'Need', color: 'yellow' },
                                        { value: 'want', label: 'Want', color: 'green' },
                                        { value: 'none', label: 'None', color: 'neutral' },
                                    ].map((opt) => {
                                        const isActive = filter === opt.value;
                                        let classes = 'rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ';

                                        if (isActive) {
                                            if (opt.color === 'green') classes += 'border-green-500 bg-green-600 text-white shadow-md';
                                            else if (opt.color === 'red') classes += 'border-red-500 bg-red-600 text-white shadow-md';
                                            else if (opt.color === 'yellow') classes += 'border-yellow-500 bg-yellow-600 text-white shadow-md';
                                            else if (opt.color === 'purple') classes += 'border-purple-500 bg-purple-600 text-white shadow-md';
                                            else classes += 'border-neutral-500 bg-neutral-600 text-white shadow-md';
                                        } else {
                                            classes += 'border-neutral-300 bg-white text-neutral-700 hover:bg-neutral-50 dark:border-neutral-600 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700';
                                        }

                                        return (
                                            <button
                                                key={opt.value}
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
                    )}

                    {/* Results */}
                    <div className="flex items-center justify-between border-t border-neutral-200 pt-3 text-sm dark:border-neutral-700">
                        <span className="text-neutral-600 dark:text-neutral-400">
                            Showing <strong className="text-purple-600 dark:text-purple-400">{filteredData.length}</strong> of{' '}
                            <strong>{subcategories.length}</strong>
                        </span>
                        {(search || filter !== 'all' || sort !== 'default') && (
                            <button
                                onClick={() => {
                                    setSearch('');
                                    setFilter('all');
                                    setSort('default');
                                }}
                                className="font-medium text-purple-600 hover:text-purple-700 dark:text-purple-400"
                            >
                                Clear all
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Tables - Closer Spacing */}
            {Object.keys(grouped).length > 0 ? (
                <div className="space-y-3">
                    {Object.entries(grouped).map(([catName, { category, items }]) => (
                        <div key={catName} className="space-y-2">
                            {/* Category Header with Plus */}
                            <div
                                className="group flex items-center justify-between rounded-lg border border-neutral-200 p-3 transition-all hover:shadow-md dark:border-neutral-700"
                                style={{
                                    background: `linear-gradient(135deg, ${category.color || '#a855f7'}20 0%, transparent 100%)`,
                                }}
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className="flex h-9 w-9 items-center justify-center rounded-lg shadow-sm"
                                        style={{ backgroundColor: category.color || '#a855f7' }}
                                    >
                                        <IconDisplay iconName={category.category_icon} size="sm" className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">{catName}</h3>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{items.length} items</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onCreate(category.id)}
                                    className="flex items-center gap-1.5 rounded-lg bg-white/70 px-3 py-1.5 text-xs font-medium text-neutral-700 opacity-0 backdrop-blur-sm transition-all hover:bg-white hover:shadow-md group-hover:opacity-100 dark:bg-neutral-800/70 dark:text-neutral-300 dark:hover:bg-neutral-800"
                                >
                                    <Plus className="h-3.5 w-3.5" />
                                    Add
                                </button>
                            </div>

                            {/* Table */}
                            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
                                <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
                                    <thead className="bg-neutral-50/50 dark:bg-neutral-800/50">
                                        <tr>
                                            <th className="px-4 py-2.5 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">Name</th>
                                            <th className="px-4 py-2.5 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">Nature</th>
                                            <th className="px-4 py-2.5 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">Icon</th>
                                            <th className="px-4 py-2.5 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">Color</th>
                                            <th className="px-4 py-2.5 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">Status</th>
                                            <th className="px-4 py-2.5 text-right text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                                        {items.map((sub) => (
                                            <tr key={sub.id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                                <td className="px-4 py-2.5 text-sm font-medium text-neutral-900 dark:text-white">{sub.name}</td>
                                                <td className="px-4 py-2.5 text-sm">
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
                                                <td className="px-4 py-2.5 text-sm">
                                                    <IconDisplay iconName={sub.subcat_icon} size="sm" className="text-neutral-600 dark:text-neutral-400" />
                                                </td>
                                                <td className="px-4 py-2.5 text-sm">
                                                    <div className="h-5 w-10 rounded border border-neutral-300 shadow-sm dark:border-neutral-600" style={{ backgroundColor: sub.color || '#e5e7eb' }} />
                                                </td>
                                                <td className="px-4 py-2.5 text-sm">
                                                    <span
                                                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                                                            sub.status === 'active'
                                                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                        }`}
                                                    >
                                                        <span className="h-1 w-1 rounded-full bg-current" />
                                                        {sub.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-2.5 text-right">
                                                    <div className="flex justify-end gap-1">
                                                        <button onClick={() => onView(sub)} className="rounded-lg p-1.5 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/30" title="View">
                                                            <Eye className="h-4 w-4" />
                                                        </button>
                                                        <button onClick={() => onEdit(sub)} className="rounded-lg p-1.5 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-900/30" title="Edit">
                                                            <Pencil className="h-4 w-4" />
                                                        </button>
                                                        <button onClick={() => onDelete(sub.id)} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30" title="Delete">
                                                            <Trash2 className="h-4 w-4" />
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-white/80 p-12 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80">
                    <Search className="mx-auto h-12 w-12 text-neutral-400" />
                    <h3 className="mt-4 font-semibold text-neutral-900 dark:text-white">No results</h3>
                    <p className="text-sm text-neutral-500 dark:text-neutral-400">Try different filters</p>
                </div>
            )}
        </div>
    );
}
