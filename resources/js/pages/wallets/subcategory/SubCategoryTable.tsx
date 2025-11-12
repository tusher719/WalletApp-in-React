// resources/js/pages/wallets/subcategory/SubCategoryTable.tsx
// VERSION: 4.0 - Optimized spacing & responsive
// LAST UPDATED: 2025-01-13

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import Filters from './Filters';
import type { SubCategory } from './types';

type SortType = 'default' | 'category-az' | 'category-za' | 'subcat-az' | 'subcat-za';
type FilterType = 'all' | 'active' | 'inactive' | 'must' | 'need' | 'want' | 'none';

interface SubCategoryTableProps {
    subcategories: SubCategory[];
    onView: (sub: SubCategory) => void;
    onEdit: (sub: SubCategory) => void;
    onDelete: (id: number) => void;
    onCreate: (categoryId: number) => void;
}

export default function SubCategoryTable({ subcategories, onView, onEdit, onDelete, onCreate }: SubCategoryTableProps) {
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState<SortType>('default');
    const [filter, setFilter] = useState<FilterType>('all');
    const [showFilters, setShowFilters] = useState(false);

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

        if (sort === 'category-az') {
            result.sort((a, b) => a.category.name.localeCompare(b.category.name));
        } else if (sort === 'category-za') {
            result.sort((a, b) => b.category.name.localeCompare(a.category.name));
        } else if (sort === 'subcat-az') {
            result.sort((a, b) => a.name.localeCompare(b.name));
        } else if (sort === 'subcat-za') {
            result.sort((a, b) => b.name.localeCompare(a.name));
        }

        return result;
    }, [subcategories, search, sort, filter]);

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
            {} as Record<string, { category: SubCategory['category']; items: SubCategory[] }>,
        );
    }, [filteredData]);

    return (
        <div className="space-y-3">
            <Filters
                search={search}
                setSearch={setSearch}
                sort={sort}
                setSort={setSort}
                filter={filter}
                setFilter={setFilter}
                showFilters={showFilters}
                setShowFilters={setShowFilters}
                totalCount={subcategories.length}
                filteredCount={filteredData.length}
                onClearAll={() => {
                    setSearch('');
                    setFilter('all');
                    setSort('default');
                }}
            />

            {Object.keys(grouped).length > 0 ? (
                <div className="space-y-2">
                    {Object.entries(grouped).map(([catName, { category, items }]) => (
                        <div key={catName} className="space-y-1.5">
                            {/* Category Header */}
                            <div
                                className="group flex items-center justify-between rounded-lg border border-neutral-200 bg-white/50 p-2 backdrop-blur-sm transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-800/50 sm:p-2.5"
                                style={{
                                    background: `linear-gradient(135deg, ${category.color || '#a855f7'}15 0%, transparent 100%)`,
                                }}
                            >
                                <div className="flex items-center gap-2">
                                    <div
                                        className="flex h-7 w-7 items-center justify-center rounded-lg shadow-sm transition-transform group-hover:scale-110 sm:h-8 sm:w-8"
                                        style={{ backgroundColor: category.color || '#a855f7' }}
                                    >
                                        <IconDisplay iconName={category.category_icon} size="sm" className="text-white" />
                                    </div>
                                    <div>
                                        <h3 className="text-xs font-semibold text-neutral-900 dark:text-white sm:text-sm">{catName}</h3>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">{items.length} items</p>
                                    </div>
                                </div>
                                <button
                                    onClick={() => onCreate(category.id)}
                                    className="flex cursor-pointer items-center gap-1 rounded-lg bg-white/70 px-2 py-1 text-xs font-medium text-neutral-700 opacity-0 backdrop-blur-sm transition-all hover:bg-white hover:shadow-md group-hover:opacity-100 dark:bg-neutral-800/70 dark:text-neutral-300 sm:px-2.5 sm:py-1.5"
                                >
                                    <Plus className="h-3 w-3" />
                                    Add
                                </button>
                            </div>

                            {/* Table */}
                            <div className="overflow-hidden rounded-lg border border-neutral-200 bg-white shadow-sm dark:border-neutral-700 dark:bg-neutral-900">
                                <div className="overflow-x-auto">
                                    <table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
                                        <thead className="bg-neutral-50/50 dark:bg-neutral-800/50">
                                            <tr>
                                                <th className="px-2 py-2 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400 sm:px-3">Name</th>
                                                <th className="hidden px-2 py-2 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400 sm:table-cell sm:px-3">Nature</th>
                                                <th className="hidden px-2 py-2 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400 md:table-cell sm:px-3">Icon</th>
                                                <th className="hidden px-2 py-2 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400 lg:table-cell sm:px-3">Color</th>
                                                <th className="px-2 py-2 text-left text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400 sm:px-3">Status</th>
                                                <th className="px-2 py-2 text-right text-xs font-medium uppercase text-neutral-500 dark:text-neutral-400 sm:px-3">Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-neutral-200 dark:divide-neutral-700">
                                            {items.map((sub) => (
                                                <tr key={sub.id} className="transition-colors hover:bg-neutral-50 dark:hover:bg-neutral-800/50">
                                                    <td className="px-2 py-2 text-xs font-medium text-neutral-900 dark:text-white sm:px-3 sm:text-sm">{sub.name}</td>
                                                    <td className="hidden px-2 py-2 text-xs sm:table-cell sm:px-3 sm:text-sm">
                                                        <span
                                                            className={`inline-flex rounded-full px-1.5 py-0.5 text-xs font-medium ${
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
                                                    <td className="hidden px-2 py-2 text-xs md:table-cell sm:px-3 sm:text-sm">
                                                        <div className="flex items-center gap-1.5">
                                                            <IconDisplay iconName={sub.subcat_icon} size="sm" className="text-neutral-600 dark:text-neutral-400" />
                                                            <span className="text-[10px] font-medium text-neutral-600 dark:text-neutral-400 line-clamp-1">
                                                                {sub.subcat_icon}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="hidden px-2 py-2 text-xs lg:table-cell sm:px-3 sm:text-sm">
                                                        <div
                                                            className="h-4 w-8 cursor-pointer rounded border border-neutral-300 shadow-sm transition-transform hover:scale-110 dark:border-neutral-600"
                                                            style={{ backgroundColor: sub.color || '#e5e7eb' }}
                                                            title={sub.color}
                                                        />
                                                    </td>
                                                    <td className="px-2 py-2 text-xs sm:px-3 sm:text-sm">
                                                        <span
                                                            className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-xs font-medium ${
                                                                sub.status === 'active'
                                                                    ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                                                    : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                                                            }`}
                                                        >
                                                            <span className="h-1 w-1 rounded-full bg-current" />
                                                            {sub.status}
                                                        </span>
                                                    </td>
                                                    <td className="px-2 py-2 text-right sm:px-3">
                                                        <div className="flex justify-end gap-0.5 sm:gap-1">
                                                            <button
                                                                onClick={() => onView(sub)}
                                                                className="cursor-pointer rounded p-1 text-blue-600 transition-all hover:scale-110 hover:bg-blue-50 dark:hover:bg-blue-900/30 sm:p-1.5"
                                                                title="View"
                                                            >
                                                                <Eye className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => onEdit(sub)}
                                                                className="cursor-pointer rounded p-1 text-amber-600 transition-all hover:scale-110 hover:bg-amber-50 dark:hover:bg-amber-900/30 sm:p-1.5"
                                                                title="Edit"
                                                            >
                                                                <Pencil className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                                            </button>
                                                            <button
                                                                onClick={() => onDelete(sub.id)}
                                                                className="cursor-pointer rounded p-1 text-red-600 transition-all hover:scale-110 hover:bg-red-50 dark:hover:bg-red-900/30 sm:p-1.5"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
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
                <div className="rounded-lg border-2 border-dashed border-neutral-300 bg-white/80 p-8 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-12">
                    <div className="mx-auto h-10 w-10 rounded-full bg-neutral-100 p-2 dark:bg-neutral-800 sm:h-12 sm:w-12">
                        <Eye className="h-full w-full text-neutral-400" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold text-neutral-900 dark:text-white sm:text-base">No results found</h3>
                    <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400 sm:text-sm">Try adjusting your search or filters</p>
                </div>
            )}
        </div>
    );
}
