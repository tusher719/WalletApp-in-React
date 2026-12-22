// resources/js/pages/wallets/Category/CategoryTable.tsx
// VERSION: 10.0 - Faster animations
// LAST UPDATED: 2025-01-13

import { Eye, Pencil, Trash2, FolderTree } from 'lucide-react';
import IconDisplay from './IconDisplay';

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
    category_nature: string;
    status: string;
    [key: string]: any;
}

interface CategoryTableProps {
    categories: any[];
    onView: (category: any) => void;
    onEdit: (category: any) => void;
    onDelete: (id: number) => void;
}

export default function CategoryTable({ categories, onView, onEdit, onDelete }: CategoryTableProps) {
    const getNatureBadgeColor = (nature: string) => {
        switch (nature) {
            case 'must':
                return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300';
            case 'need':
                return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-300';
            case 'want':
                return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300';
            default:
                return 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400';
        }
    };

    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {categories.map((category) => (
                <div
                    key={category.id}
                    className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition-all duration-150 hover:scale-[1.02] hover:shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
                >
                    {/* Compact Gradient Header */}
                    <div
                        className="relative h-16 overflow-hidden"
                        style={{
                            background: `linear-gradient(135deg, ${category.color}dd 0%, ${category.color}99 100%)`,
                        }}
                    >
                        {/* Faster Shine */}
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent"></div>

                        {/* Decorative Circle */}
                        <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-white/10"></div>

                        {/* Status Badge */}
                        <div className="absolute right-2 top-2">
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shadow-sm backdrop-blur-sm ${
                                    category.status === 'active'
                                        ? 'bg-green-500/90 text-white'
                                        : 'bg-red-500/90 text-white'
                                }`}
                            >
                                <span className="h-1 w-1 animate-pulse rounded-full bg-white"></span>
                                {category.status}
                            </span>
                        </div>
                    </div>

                    {/* Compact Card Body */}
                    <div className="p-3">
                        {/* Icon + Name + Nature */}
                        <div className="mb-3 flex items-center gap-2.5">
                            {/* Icon Badge */}
                            <div
                                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg shadow-md transition-transform duration-150 group-hover:scale-105"
                                style={{ backgroundColor: category.color }}
                            >
                                <IconDisplay
                                    iconName={category.category_icon}
                                    size="md"
                                    className="text-white"
                                />
                            </div>

                            {/* Name + Nature & Subcategory count */}
                            <div className="flex-1 overflow-hidden">
                                <h3 className="truncate text-sm font-bold text-neutral-900 dark:text-white">
                                    {category.name}
                                </h3>
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                    <span className={`inline-flex rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${getNatureBadgeColor(category.category_nature)}`}>
                                        {category.category_nature.toUpperCase()}
                                    </span>
                                    <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                                        <FolderTree className="h-3 w-3" />
                                        {category.subcategories_count ?? category.subcategories?.length ?? 0} Subcategories
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Subcategories preview tags */}
                        {category.subcategories && category.subcategories.length > 0 ? (
                            <div className="mb-3 flex flex-wrap gap-1">
                                {category.subcategories.slice(0, 3).map((sub: any) => (
                                    <span
                                        key={sub.id}
                                        className="inline-flex items-center gap-1 rounded-md border border-neutral-200/80 bg-neutral-50 px-1.5 py-0.5 text-[10px] font-medium text-neutral-700 dark:border-neutral-700/60 dark:bg-neutral-800 dark:text-neutral-300"
                                    >
                                        <span
                                            className="h-1.5 w-1.5 rounded-full flex-shrink-0"
                                            style={{ backgroundColor: sub.color || '#10b981' }}
                                        />
                                        <span className="truncate max-w-[85px]">{sub.name}</span>
                                    </span>
                                ))}
                                {category.subcategories.length > 3 && (
                                    <span className="inline-flex items-center rounded-md bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400">
                                        +{category.subcategories.length - 3} more
                                    </span>
                                )}
                            </div>
                        ) : (
                            <div className="mb-3">
                                <span className="text-[11px] text-neutral-400 dark:text-neutral-500">
                                    No subcategories yet
                                </span>
                            </div>
                        )}

                        {/* Action Buttons */}
                        <div className="flex gap-1.5">
                            <button
                                onClick={() => onView(category)}
                                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-xs font-semibold text-neutral-700 transition-all duration-150 hover:bg-neutral-100 hover:text-emerald-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-emerald-400"
                            >
                                <Eye className="h-3 w-3" />
                                View
                            </button>

                            <button
                                onClick={() => onEdit(category)}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-xs font-semibold text-neutral-700 transition-all duration-150 hover:bg-amber-50 hover:text-amber-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-amber-400"
                                title="Edit"
                            >
                                <Pencil className="h-3 w-3" />
                            </button>

                            <button
                                onClick={() => onDelete(category.id)}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-neutral-200 bg-neutral-50 px-2 py-1.5 text-xs font-semibold text-neutral-700 transition-all duration-150 hover:bg-red-50 hover:text-red-600 dark:border-neutral-700 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700 dark:hover:text-red-400"
                                title="Delete"
                            >
                                <Trash2 className="h-3 w-3" />
                            </button>
                        </div>
                    </div>

                    {/* Hover Glow */}
                    <div
                        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-150 group-hover:opacity-100"
                        style={{
                            background: `radial-gradient(circle at 50% 0%, ${category.color}10 0%, transparent 70%)`,
                        }}
                    />
                </div>
            ))}
        </div>
    );
}
