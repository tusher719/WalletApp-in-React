// resources/js/pages/wallets/Category/CategoryShowModal.tsx
// VERSION: 2.0 - Added Type field display
// LAST UPDATED: 2025-01-13

import { Calendar, Hash, Layers, Palette, Sparkles, Tag, User, X } from 'lucide-react';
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
                {/* Header with Gradient */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-r from-blue-600 to-indigo-600 p-6 dark:from-blue-700 dark:to-indigo-700">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-24 w-24 -translate-x-6 translate-y-6 rounded-full bg-white/10"></div>

                    <div className="relative flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <IconDisplay iconName={category.category_icon} size="lg" className="text-white" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">
                                    {category.name}
                                </h3>
                                <p className="mt-1 text-sm text-blue-100">Category Details</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-lg p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div className="space-y-6 p-6">
                    {/* Main Info Grid */}
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {/* Category Type */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Layers className="h-4 w-4" />
                                Category Type
                            </div>
                            <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-semibold ${getTypeBadgeColor(category.type)}`}>
                                <span className="h-2 w-2 rounded-full bg-current"></span>
                                {category.type.toUpperCase()}
                            </span>
                        </div>

                        {/* Category Nature */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Sparkles className="h-4 w-4" />
                                Category Nature
                            </div>
                            <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-semibold ${getNatureBadgeColor(category.category_nature)}`}>
                                <span className="h-2 w-2 rounded-full bg-current"></span>
                                {category.category_nature.toUpperCase()}
                            </span>
                        </div>

                        {/* Color Display */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Palette className="h-4 w-4" />
                                Color Code
                            </div>
                            <div className="flex items-center gap-3">
                                <div
                                    className="h-10 w-16 rounded-lg border-2 border-neutral-300 shadow-sm dark:border-neutral-600"
                                    style={{ backgroundColor: category.color || '#e5e7eb' }}
                                />
                                <div>
                                    <p className="font-mono text-sm font-semibold text-neutral-900 dark:text-white">
                                        {category.color || 'None'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Icon */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Tag className="h-4 w-4" />
                                Category Icon
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800">
                                    <IconDisplay iconName={category.category_icon} size="lg" className="text-neutral-700 dark:text-neutral-300" />
                                </div>
                                <div>
                                    <p className="font-medium text-neutral-900 dark:text-white">{category.category_icon || 'None'}</p>
                                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                        {category.category_icon ? 'Lucide Icon' : 'No icon set'}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Additional Info */}
                    <div className="space-y-3 rounded-lg border border-neutral-200 bg-gradient-to-br from-neutral-50 to-neutral-100 p-4 dark:border-neutral-700 dark:from-neutral-900 dark:to-neutral-800">
                        <div className="flex items-start gap-3">
                            <User className="mt-1 h-4 w-4 text-neutral-500" />
                            <div className="flex-1">
                                <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Created By</p>
                                <p className="mt-0.5 font-medium text-neutral-900 dark:text-white">{category.user.name}</p>
                                <p className="text-xs text-neutral-500 dark:text-neutral-400">{category.user.email}</p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Hash className="mt-1 h-4 w-4 text-neutral-500" />
                            <div className="flex-1">
                                <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Slug</p>
                                <p className="mt-0.5 font-mono text-sm text-neutral-900 dark:text-white">
                                    {category.category_slug}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-start gap-3">
                            <Calendar className="mt-1 h-4 w-4 text-neutral-500" />
                            <div className="flex-1">
                                <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Created Date</p>
                                <p className="mt-0.5 text-sm text-neutral-900 dark:text-white">
                                    {new Date(category.created_at).toLocaleDateString('en-US', {
                                        year: 'numeric',
                                        month: 'long',
                                        day: 'numeric',
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <div className="flex-1">
                                <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Status</p>
                                <span className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${
                                    category.status === 'active'
                                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                        : category.status === 'archive'
                                        ? 'bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200'
                                        : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                                }`}>
                                    <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                    {category.status}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end pt-2">
                        <button
                            onClick={onClose}
                            className="rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-500/30 transition-all hover:from-blue-700 hover:to-indigo-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
