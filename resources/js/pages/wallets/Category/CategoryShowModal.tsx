// resources/js/pages/wallets/Category/CategoryShowModal.tsx
// VERSION: 2.0 - Added Type field display
// LAST UPDATED: 2025-01-13

import { Calendar, Hash, Layers, Palette, Sparkles, Tag, User, X, FolderTree } from 'lucide-react';
import type { CategoryModalProps } from '../types';
import IconDisplay from './IconDisplay';

export default function CategoryShowModal({ category, onClose }: CategoryModalProps) {
    if (!category) return null;

    const getTypeBadgeColor = (type: string) => {
        switch (type) {
            case 'income':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-300 dark:border-green-700';
            case 'expense':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300 dark:border-red-700';
            case 'transfer':
                return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200 border-blue-300 dark:border-blue-700';
            default:
                return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200 border-neutral-300 dark:border-neutral-600';
        }
    };

    const getNatureBadgeColor = (nature: string) => {
        switch (nature) {
            case 'must':
                return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200 border-red-300 dark:border-red-700';
            case 'need':
                return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200 border-yellow-300 dark:border-yellow-700';
            case 'want':
                return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 border-green-300 dark:border-green-700';
            default:
                return 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200 border-neutral-300 dark:border-neutral-600';
        }
    };

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header with Emerald Gradient */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-r from-emerald-600 to-teal-700 p-5 sm:p-6 dark:from-emerald-700 dark:to-teal-800">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-24 w-24 -translate-x-6 translate-y-6 rounded-full bg-white/10"></div>

                    <div className="relative flex items-start justify-between">
                        <div className="flex items-center gap-3 sm:gap-4">
                            <div className="flex h-14 w-14 sm:h-16 sm:w-16 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm shadow-inner">
                                <IconDisplay iconName={category.category_icon} size="lg" className="text-white" />
                            </div>
                            <div>
                                <h3 className="text-xl sm:text-2xl font-bold text-white">
                                    {category.name}
                                </h3>
                                <p className="mt-0.5 text-xs sm:text-sm text-emerald-100">
                                    Category Details &bull; {category.subcategories?.length ?? category.subcategories_count ?? 0} Subcategories
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white cursor-pointer"
                            title="Close modal"
                            aria-label="Close"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="space-y-5 p-5 sm:p-6 max-h-[calc(90vh-120px)] overflow-y-auto">
                    {/* Main Info Grid */}
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {/* Category Type */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                                <Layers className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Category Type
                            </div>
                            <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${getTypeBadgeColor(category.type)}`}>
                                <span className="h-2 w-2 rounded-full bg-current"></span>
                                {category.type.toUpperCase()}
                            </span>
                        </div>

                        {/* Category Nature */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                                <Sparkles className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Category Nature
                            </div>
                            <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold ${getNatureBadgeColor(category.category_nature)}`}>
                                <span className="h-2 w-2 rounded-full bg-current"></span>
                                {category.category_nature.toUpperCase()}
                            </span>
                        </div>

                        {/* Color Display */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                                <Palette className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Color Code
                            </div>
                            <div className="flex items-center gap-3">
                                <div
                                    className="h-8 w-14 rounded-lg border border-neutral-300 shadow-sm dark:border-neutral-600"
                                    style={{ backgroundColor: category.color || '#e5e7eb' }}
                                />
                                <div>
                                    <p className="font-mono text-xs font-semibold text-neutral-900 dark:text-white">
                                        {category.color || 'None'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Icon */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3.5 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-neutral-600 dark:text-neutral-400">
                                <Tag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Category Icon
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800">
                                    <IconDisplay iconName={category.category_icon} size="md" className="text-neutral-700 dark:text-neutral-300" />
                                </div>
                                <div>
                                    <p className="font-medium text-xs text-neutral-900 dark:text-white">{category.category_icon || 'None'}</p>
                                    <span className="text-[10px] text-neutral-500 dark:text-neutral-400">
                                        {category.category_icon ? 'Lucide Icon' : 'No icon set'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Subcategories Section - Prominent & Rich */}
                    <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/40 p-4 dark:border-emerald-900/50 dark:bg-emerald-950/20">
                        <div className="mb-3 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm font-bold text-neutral-900 dark:text-white">
                                <FolderTree className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                Subcategories Under This Category
                            </div>
                            <span className="inline-flex items-center rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white shadow-xs">
                                {category.subcategories?.length ?? category.subcategories_count ?? 0} Total
                            </span>
                        </div>

                        {category.subcategories && category.subcategories.length > 0 ? (
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {category.subcategories.map((sub: any) => (
                                    <div
                                        key={sub.id}
                                        className="flex items-center justify-between rounded-lg border border-neutral-200 bg-white p-2.5 shadow-xs transition-colors hover:border-emerald-300 dark:border-neutral-700 dark:bg-neutral-800 dark:hover:border-emerald-600"
                                    >
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <div
                                                className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-md"
                                                style={{ backgroundColor: (sub.color || '#10b981') + '25' }}
                                            >
                                                <div
                                                    className="h-2.5 w-2.5 rounded-full"
                                                    style={{ backgroundColor: sub.color || '#10b981' }}
                                                />
                                            </div>
                                            <div className="truncate">
                                                <p className="truncate text-xs font-semibold text-neutral-900 dark:text-white">
                                                    {sub.name}
                                                </p>
                                                {sub.nature && (
                                                    <p className="text-[10px] text-neutral-500 uppercase">
                                                        {sub.nature}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                        {sub.status && (
                                            <span
                                                className={`flex-shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium ${
                                                    sub.status === 'active'
                                                        ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                                                        : 'bg-neutral-100 text-neutral-700 dark:bg-neutral-700 dark:text-neutral-300'
                                                }`}
                                            >
                                                {sub.status}
                                            </span>
                                        )}
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-lg border border-dashed border-neutral-300 p-6 text-center dark:border-neutral-700">
                                <FolderTree className="mx-auto h-8 w-8 text-neutral-400" />
                                <p className="mt-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                    No subcategories created under "{category.name}" yet.
                                </p>
                            </div>
                        )}
                    </div>

                    {/* Metadata Section */}
                    <div className="grid grid-cols-1 gap-2 rounded-lg border border-neutral-200 bg-neutral-50/70 p-3 sm:grid-cols-3 dark:border-neutral-700 dark:bg-neutral-900/60">
                        <div className="flex items-center gap-2">
                            <User className="h-3.5 w-3.5 text-neutral-400" />
                            <div className="min-w-0">
                                <p className="text-[10px] text-neutral-500">Created By</p>
                                <p className="truncate text-xs font-medium text-neutral-800 dark:text-neutral-200">
                                    {category.user?.name || 'User'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <Calendar className="h-3.5 w-3.5 text-neutral-400" />
                            <div className="min-w-0">
                                <p className="text-[10px] text-neutral-500">Created</p>
                                <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                                    {category.created_at
                                        ? new Date(category.created_at).toLocaleDateString('en-US', {
                                              year: 'numeric',
                                              month: 'short',
                                              day: 'numeric',
                                          })
                                        : 'N/A'}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-emerald-500" />
                            <div className="min-w-0">
                                <p className="text-[10px] text-neutral-500">Status</p>
                                <p className="text-xs font-semibold capitalize text-neutral-800 dark:text-neutral-200">
                                    {category.status}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
