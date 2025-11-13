// resources/js/pages/wallets/tags/TableTag.tsx
// VERSION: 1.0 - Beautiful tag cards
// LAST UPDATED: 2025-01-13

import { Eye, Pencil, Trash2 } from 'lucide-react';
import IconDisplay from '../Category/IconDisplay';

interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user: { name: string };
}

interface TableTagProps {
    tags: Tag[];
    onView: (tag: Tag) => void;
    onEdit: (tag: Tag) => void;
    onDelete: (id: number) => void;
}

export default function TableTag({ tags, onView, onEdit, onDelete }: TableTagProps) {
    return (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {tags.map((tag) => (
                <div
                    key={tag.id}
                    className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition-all duration-150 hover:scale-[1.02] hover:shadow-lg dark:border-neutral-700 dark:bg-neutral-900"
                >
                    {/* Compact Gradient Header */}
                    <div
                        className="relative h-16 overflow-hidden"
                        style={{
                            background: `linear-gradient(135deg, ${tag.color || '#ec4899'}dd 0%, ${tag.color || '#ec4899'}99 100%)`,
                        }}
                    >
                        {/* Shine Animation */}
                        <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_ease-in-out_infinite] bg-gradient-to-r from-transparent via-white/15 to-transparent"></div>

                        {/* Decorative Circle */}
                        <div className="absolute -right-6 -top-6 h-16 w-16 rounded-full bg-white/10"></div>

                        {/* Status Badge */}
                        <div className="absolute right-2 top-2">
                            <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold shadow-sm backdrop-blur-sm ${
                                    tag.status === 'active'
                                        ? 'bg-green-500/90 text-white'
                                        : 'bg-red-500/90 text-white'
                                }`}
                            >
                                <span className="h-1 w-1 animate-pulse rounded-full bg-white"></span>
                                {tag.status}
                            </span>
                        </div>
                    </div>

                    {/* Card Body */}
                    <div className="p-3">
                        {/* Icon + Name */}
                        <div className="mb-3 flex items-center gap-2.5">
                            {/* Icon Badge */}
                            <div
                                className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-lg shadow-md transition-transform duration-150 group-hover:scale-105"
                                style={{ backgroundColor: tag.color || '#ec4899' }}
                            >
                                <IconDisplay
                                    iconName={tag.icon || 'Tag'}
                                    size="md"
                                    className="text-white"
                                />
                            </div>

                            {/* Name */}
                            <div className="flex-1 overflow-hidden">
                                <h3 className="truncate text-sm font-bold text-neutral-900 dark:text-white">
                                    {tag.name}
                                </h3>
                                <p className="truncate text-xs text-neutral-500 dark:text-neutral-400">
                                    {tag.slug}
                                </p>
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-1.5">
                            <button
                                onClick={() => onView(tag)}
                                className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg border border-blue-300 bg-blue-50 px-2 py-1.5 text-xs font-semibold text-blue-700 transition-all duration-150 hover:bg-blue-100 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400 dark:hover:bg-blue-900/50"
                            >
                                <Eye className="h-3 w-3" />
                                View
                            </button>

                            <button
                                onClick={() => onEdit(tag)}
                                className="flex cursor-pointer items-center justify-center gap-1 rounded-lg border border-amber-300 bg-amber-50 px-2 py-1.5 text-xs font-semibold text-amber-700 transition-all duration-150 hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-400 dark:hover:bg-amber-900/50"
                            >
                                <Pencil className="h-3 w-3" />
                            </button>

                            <button
                                onClick={() => onDelete(tag.id)}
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
                            background: `radial-gradient(circle at 50% 0%, ${tag.color || '#ec4899'}10 0%, transparent 70%)`,
                        }}
                    />
                </div>
            ))}
        </div>
    );
}
