// resources/js/pages/wallets/tags/ShowTag.tsx
// VERSION: 1.0 - Beautiful tag details view
// LAST UPDATED: 2025-01-13

import { Eye, X } from 'lucide-react';
import IconDisplay from '../Category/IconDisplay';

interface Tag {
    id: number;
    name: string;
    slug: string;
    icon?: string;
    color?: string;
    status: string;
    user: {
        name: string;
        email: string;
    };
    created_at: string;
}

interface ShowTagProps {
    tag: Tag;
    onClose: () => void;
}

export default function ShowTag({ tag, onClose }: ShowTagProps) {
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
            onClick={onClose}
        >
            <div
                className="relative w-full max-w-2xl rounded-xl bg-white shadow-2xl dark:bg-neutral-800"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-500 p-6">
                    <div className="absolute right-0 top-0 h-40 w-40 translate-x-12 -translate-y-12 rounded-full bg-white/10"></div>
                    <div className="absolute bottom-0 left-0 h-32 w-32 -translate-x-10 translate-y-10 rounded-full bg-white/10"></div>

                    <div className="relative flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <Eye className="h-7 w-7 text-white" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">Tag Details</h3>
                                <p className="mt-1 text-sm text-blue-100">View tag information</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="cursor-pointer rounded-lg p-2 text-white/80 transition-colors hover:bg-white/20 hover:text-white"
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Tag Preview */}
                    <div className="relative mt-4 rounded-lg border border-white/30 bg-white/10 p-4 backdrop-blur-sm">
                        <div className="flex items-center gap-3">
                            <div
                                className="flex h-16 w-16 items-center justify-center rounded-xl shadow-lg"
                                style={{ backgroundColor: tag.color || '#ec4899' }}
                            >
                                <IconDisplay iconName={tag.icon || 'Tag'} size="lg" className="text-white" />
                            </div>
                            <div className="flex-1">
                                <p className="text-xl font-bold text-white">{tag.name}</p>
                                <p className="text-sm text-white/70">{tag.slug}</p>
                            </div>
                            <div>
                                <span className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold ${
                                    tag.status === 'active'
                                        ? 'bg-green-100 text-green-800'
                                        : 'bg-red-100 text-red-800'
                                }`}>
                                    <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                    {tag.status}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Body */}
                <div className="space-y-4 p-6">
                    {/* Details Grid */}
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {/* Tag Name */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Tag Name</p>
                            <p className="font-semibold text-neutral-900 dark:text-white">{tag.name}</p>
                        </div>

                        {/* Slug */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Slug</p>
                            <p className="font-mono text-sm font-semibold text-neutral-900 dark:text-white">{tag.slug}</p>
                        </div>

                        {/* Icon */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Icon</p>
                            <div className="flex items-center gap-2">
                                <div
                                    className="flex h-8 w-8 items-center justify-center rounded-lg"
                                    style={{ backgroundColor: tag.color || '#ec4899' }}
                                >
                                    <IconDisplay iconName={tag.icon || 'Tag'} size="sm" className="text-white" />
                                </div>
                                <p className="font-semibold text-neutral-900 dark:text-white">{tag.icon || 'Tag'}</p>
                            </div>
                        </div>

                        {/* Color */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Color</p>
                            <div className="flex items-center gap-2">
                                <div
                                    className="h-8 w-8 rounded-lg border-2 border-white shadow-md ring-1 ring-neutral-200 dark:border-neutral-700 dark:ring-neutral-600"
                                    style={{ backgroundColor: tag.color || '#ec4899' }}
                                />
                                <p className="font-mono text-sm font-semibold text-neutral-900 dark:text-white">
                                    {tag.color || '#ec4899'}
                                </p>
                            </div>
                        </div>

                        {/* Status */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Status</p>
                            <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                                tag.status === 'active'
                                    ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                                    : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
                            }`}>
                                <span className="h-1.5 w-1.5 rounded-full bg-current"></span>
                                {tag.status}
                            </span>
                        </div>

                        {/* Created By */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Created By</p>
                            <p className="font-semibold text-neutral-900 dark:text-white">{tag.user.name}</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{tag.user.email}</p>
                        </div>

                        {/* Created At */}
                        <div className="sm:col-span-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900/50">
                            <p className="mb-1 text-xs font-medium text-neutral-500 dark:text-neutral-400">Created At</p>
                            <p className="font-semibold text-neutral-900 dark:text-white">
                                {new Date(tag.created_at).toLocaleString()}
                            </p>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="flex justify-end border-t border-neutral-200 p-4 dark:border-neutral-700">
                    <button
                        onClick={onClose}
                        className="cursor-pointer rounded-lg border border-neutral-300 bg-white px-5 py-2.5 text-sm font-medium text-neutral-700 transition-colors hover:bg-neutral-50 focus:outline-none focus:ring-2 focus:ring-neutral-500 dark:border-neutral-600 dark:bg-neutral-700 dark:text-neutral-300 dark:hover:bg-neutral-600"
                    >
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}
