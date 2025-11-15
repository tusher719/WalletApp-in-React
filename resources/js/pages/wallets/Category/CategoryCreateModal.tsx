// resources/js/pages/wallets/Category/CategoryTable.tsx
// VERSION: 11.0 - Added Type field support
// LAST UPDATED: 2025-01-13

import { Eye, Pencil, Trash2 } from 'lucide-react';
import IconDisplay from './IconDisplay';

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon: string;
    color: string;
    category_nature: string;
    status: string;
}

interface CategoryTableProps {
    categories: Category[];
    onView: (category: Category) => void;
    onEdit: (category: Category) => void;
    onDelete: (id: number) => void;
}

export default function CategoryTable({ categories, onView, onEdit, onDelete }: CategoryTableProps) {
    const getTypeBadgeColor = (type: string) => {
        switch (type) {
            case 'income':
                return 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300';
            case 'expense':
                return 'bg-red-100 text-red-700 dark:bg-red-900/40 dark:text-red-300';
            case 'transfer':
                return 'bg-blue-100 text-blue-700 dark:bg-blue-900/40 dark:text-blue-300';
            default:
                return 'bg-neutral-100 text-neutral-600 dark:bg-neutral-800 dark:text-neutral-400';
        }
    };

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
                                        : category.status === 'archive'
                                        ? 'bg-neutral-500/90 text-white'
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
                        {/* Icon + Name + Badges */}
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

                            {/* Name + Badges */}
                            <div className="flex-1 overflow-hidden">
                                <h3 className="truncate text-sm font-bold text-neutral-900 dark:text-white">
                                    {category.name}
                                </h3>
                                <div className="mt-0.5 flex flex-wrap gap-1">
                                    <span className={`inline-flex rounded-full px-1.5 py-0.5 text-xs font-medium ${getTypeBadgeColor(category.type)}`}>
                                        {category.type.toUpperCase()}
                                    </span>
                                    <span className={`inline-flex rounded-full px-1.5 py-0.5 text-xs font-medium ${getNatureBadgeColor(category.category_nature)}`}>
                                        {category.category_nature.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-1.5">
                            <button
                                onClick={() => onView(category)}
                                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2 py-1.5 text-xs font-semibold text-blue-700 transition-all duration-150 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                            >
                                <Eye className="h-3 w-3" />
                                View
                            </button>

                            <button
                                onClick={() => onEdit(category)}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-xs font-semibold text-amber-700 transition-all duration-150 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50"
                            >
                                <Pencil className="h-3 w-3" />
                            </button>

                            <button
                                onClick={() => onDelete(category.id)}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-red-300 bg-red-50 px-2 py-1.5 text-xs font-semibold text-red-700 transition-all duration-150 hover:bg-red-100 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400 dark:hover:bg-red-900/50"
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
