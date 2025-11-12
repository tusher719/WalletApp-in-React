// resources/js/pages/wallets/subcategory/ShowSubCategoryModal.tsx
// VERSION: 2.0 - Fixed black screen issue
// LAST UPDATED: 2025-01-13

import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Calendar, Eye, FolderTree, Hash, Palette, Sparkles, Tag, User, X } from 'lucide-react';
import { useState } from 'react';
import type { SubCategory } from './types';

interface SubCategoryShowModalProps {
    isOpen: boolean;
    subcategory: SubCategory | null;
    onClose: () => void;
}

export default function SubCategoryShowModal({ isOpen, subcategory, onClose }: SubCategoryShowModalProps) {
    const [status, setStatus] = useState(subcategory?.status || 'active');
    const [isUpdating, setIsUpdating] = useState(false);

    if (!isOpen || !subcategory) return null;

    const getNatureBadge = (nature: string) => {
        switch (nature) {
            case 'must':
                return 'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-400';
            case 'need':
                return 'bg-yellow-100 text-yellow-800 border-yellow-300 dark:bg-yellow-900/30 dark:text-yellow-400';
            case 'want':
                return 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-400';
            default:
                return 'bg-neutral-100 text-neutral-800 border-neutral-300 dark:bg-neutral-700 dark:text-neutral-300';
        }
    };

    const toggleStatus = () => {
        const newStatus = status === 'active' ? 'inactive' : 'active';
        setIsUpdating(true);

        router.put(
            `/walletsubcat/${subcategory.id}`,
            {
                category_id: subcategory.category_id,
                name: subcategory.name,
                nature: subcategory.nature,
                subcat_icon: subcategory.subcat_icon,
                color: subcategory.color,
                status: newStatus,
            },
            {
                preserveScroll: true,
                preserveState: true,
                onSuccess: () => {
                    setStatus(newStatus);
                    setIsUpdating(false);
                    toastMixin.fire({
                        icon: 'success',
                        title: `Subcategory ${newStatus === 'active' ? 'activated' : 'deactivated'}`,
                        animation: false,
                    });
                },
                onError: (errors) => {
                    setIsUpdating(false);
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to update status',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                },
            },
        );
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
                {/* Header */}
                <div className="relative overflow-hidden rounded-t-xl bg-gradient-to-r from-indigo-600 to-purple-600 p-6">
                    <div className="absolute right-0 top-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-white/10"></div>

                    <div className="relative flex items-start justify-between">
                        <div className="flex items-center gap-4">
                            <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-white/20 backdrop-blur-sm">
                                <IconDisplay
                                    iconName={subcategory.subcat_icon || 'Layers'}
                                    size="lg"
                                    className="text-white"
                                />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-white">{subcategory.name}</h3>
                                <p className="mt-1 text-sm text-indigo-100">Subcategory Details</p>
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
                </div>

                {/* Body */}
                <div className="space-y-6 p-6">
                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {/* Parent Category */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <FolderTree className="h-4 w-4" />
                                Parent Category
                            </div>
                            <div className="flex items-center gap-2">
                                <IconDisplay
                                    iconName={subcategory.category?.category_icon || 'Folder'}
                                    size="sm"
                                    className="text-neutral-700 dark:text-neutral-300"
                                />
                                <p className="font-semibold text-neutral-900 dark:text-white">
                                    {subcategory.category?.name || 'N/A'}
                                </p>
                            </div>
                        </div>

                        {/* Nature */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Sparkles className="h-4 w-4" />
                                Nature
                            </div>
                            <span className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-sm font-semibold ${getNatureBadge(subcategory.nature)}`}>
                                <span className="h-2 w-2 rounded-full bg-current"></span>
                                {subcategory.nature.toUpperCase()}
                            </span>
                        </div>

                        {/* Status */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Tag className="h-4 w-4" />
                                Status
                            </div>
                            <button
                                type="button"
                                onClick={toggleStatus}
                                disabled={isUpdating}
                                className={`flex w-full cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-sm font-medium transition-all hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-50 ${
                                    status === 'active'
                                        ? 'border-green-300 bg-green-50 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                                        : 'border-red-300 bg-red-50 text-red-800 dark:bg-red-900/30 dark:text-red-400'
                                }`}
                            >
                                <span className="flex items-center gap-2">
                                    <span className="h-2 w-2 rounded-full bg-current"></span>
                                    {isUpdating ? 'Updating...' : status === 'active' ? 'Active' : 'Inactive'}
                                </span>
                                <div className={`relative h-6 w-11 rounded-full transition-colors ${status === 'active' ? 'bg-green-600' : 'bg-red-600'}`}>
                                    <div
                                        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-md transition-transform ${
                                            status === 'active' ? 'translate-x-5' : 'translate-x-0.5'
                                        }`}
                                    ></div>
                                </div>
                            </button>
                        </div>

                        {/* Color */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Palette className="h-4 w-4" />
                                Color
                            </div>
                            <div className="flex items-center gap-3">
                                <div
                                    className="h-10 w-16 rounded-lg border-2 border-neutral-300 shadow-sm dark:border-neutral-600"
                                    style={{ backgroundColor: subcategory.color || '#e5e7eb' }}
                                />
                                <p className="font-mono text-sm font-semibold text-neutral-900 dark:text-white">
                                    {subcategory.color || 'None'}
                                </p>
                            </div>
                        </div>

                        {/* Icon */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <Eye className="h-4 w-4" />
                                Icon
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-neutral-200 dark:bg-neutral-800">
                                    <IconDisplay
                                        iconName={subcategory.subcat_icon || 'Layers'}
                                        size="lg"
                                        className="text-neutral-700 dark:text-neutral-300"
                                    />
                                </div>
                                <div>
                                    <p className="font-medium text-neutral-900 dark:text-white">
                                        {subcategory.subcat_icon || 'None'}
                                    </p>
                                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                                        {subcategory.subcat_icon ? 'Lucide Icon' : 'No icon'}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Created By */}
                        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-neutral-600 dark:text-neutral-400">
                                <User className="h-4 w-4" />
                                Created By
                            </div>
                            <p className="font-medium text-neutral-900 dark:text-white">{subcategory.user?.name || 'Unknown'}</p>
                            <p className="text-xs text-neutral-500 dark:text-neutral-400">{subcategory.user?.email || 'N/A'}</p>
                        </div>

                        {/* Slug & Date */}
                        <div className="md:col-span-2 rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <div className="mb-1 flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        <Hash className="h-3 w-3" />
                                        Slug
                                    </div>
                                    <p className="font-mono text-xs text-neutral-900 dark:text-white">
                                        {subcategory.subcat_slug || 'N/A'}
                                    </p>
                                </div>
                                <div>
                                    <div className="mb-1 flex items-center gap-2 text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        <Calendar className="h-3 w-3" />
                                        Created
                                    </div>
                                    <p className="text-xs text-neutral-900 dark:text-white">
                                        {subcategory.created_at ? new Date(subcategory.created_at).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'short',
                                            day: 'numeric',
                                        }) : 'N/A'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end border-t border-neutral-200 pt-4 dark:border-neutral-700">
                        <button
                            onClick={onClose}
                            className="cursor-pointer rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl"
                        >
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
