// resources/js/pages/wallets/Category.tsx
// VERSION: 6.0 - Added nature counts
// LAST UPDATED: 2025-01-13

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { AlertTriangle, CheckCircle2, Layers, Plus, Sparkles, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import CategoryCreateModal from './Category/CategoryCreateModal';
import CategoryEditModal from './Category/CategoryEditModal';
import CategoryShowModal from './Category/CategoryShowModal';
import CategoryTable from './Category/CategoryTable';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Wallet Categories', href: '/walletcat' },
];

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
    category_nature: string;
    category_slug: string;
    status: string;
    user: {
        name: string;
        email: string;
    };
    created_at: string;
}

interface CategoryProps {
    categories: Category[];
}

export default function CategoryIndex({ categories }: CategoryProps) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [viewingCategory, setViewingCategory] = useState<Category | null>(null);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);

    // Calculate nature counts
    const natureCounts = useMemo(() => {
        const counts = {
            total: categories.length,
            must: 0,
            need: 0,
            want: 0,
            none: 0,
        };

        categories.forEach((cat) => {
            if (cat.category_nature === 'must') counts.must++;
            else if (cat.category_nature === 'need') counts.need++;
            else if (cat.category_nature === 'want') counts.want++;
            else counts.none++;
        });

        return counts;
    }, [categories]);

    const handleDelete = (id: number) => {
        const category = categories.find((c) => c.id === id);

        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `<span style="font-size: 16px;">Delete category</span> <span style="font-size: 14px; color: red; font-weight: bold;">"${category?.name}"?</span>`,
            text: 'All subcategories will also be deleted!',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/walletcat/${id}`, {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Deleted successfully',
                            animation: false,
                        });
                    },
                    onError: (errors) => {
                        toastMixin.fire({
                            icon: 'error',
                            title: 'Failed to delete',
                            animation: false,
                            text: Object.values(errors).join(', '),
                        });
                    },
                });
            }
        });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Categories" />

            <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-indigo-50/30 to-purple-50/30 dark:from-neutral-950 dark:via-indigo-950/50 dark:to-purple-950/50">
                {/* Animated Background */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="absolute -left-4 top-0 h-64 w-64 animate-blob rounded-full bg-indigo-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-500 dark:opacity-30"></div>
                    <div className="animation-delay-2000 absolute -right-4 top-0 h-64 w-64 animate-blob rounded-full bg-purple-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-500 dark:opacity-30"></div>
                    <div className="animation-delay-4000 absolute left-1/2 top-20 h-64 w-64 animate-blob rounded-full bg-pink-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-pink-500 dark:opacity-30"></div>
                </div>

                <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        {/* Sidebar */}
                        <div className="lg:col-span-3">
                            <div className="space-y-3 lg:sticky lg:top-4">
                                {/* Header Card */}
                                <div className="animate-fadeIn group relative overflow-hidden rounded-lg border border-neutral-200 bg-white/80 p-3 shadow-sm backdrop-blur-xl transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-4">
                                    <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                        <Sparkles className="h-4 w-4 animate-pulse text-indigo-400" />
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <div className="rounded-lg bg-gradient-to-br from-indigo-100 to-purple-100 p-1.5 dark:from-indigo-900 dark:to-purple-900">
                                            <Layers className="h-5 w-5 text-indigo-600 dark:text-indigo-300" />
                                        </div>
                                        <div>
                                            <h1 className="text-base font-bold text-neutral-900 dark:text-white sm:text-lg">
                                                Categories
                                            </h1>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                                Manage wallets
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Total Count */}
                                <div
                                    className="animate-fadeIn rounded-lg border border-indigo-200 bg-gradient-to-br from-indigo-50 to-purple-50 p-3 shadow-sm dark:border-indigo-800 dark:from-indigo-950 dark:to-purple-950"
                                    style={{ animationDelay: '0.1s' }}
                                >
                                    <div className="flex items-center gap-2">
                                        <div className="animate-pulse rounded-full bg-indigo-600 p-2 dark:bg-indigo-500">
                                            <Layers className="h-4 w-4 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total</p>
                                            <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400">{natureCounts.total}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Nature Counts Grid */}
                                <div className="grid grid-cols-2 gap-2">
                                    {/* Must Count */}
                                    <div
                                        className="animate-fadeIn rounded-lg border border-red-200 bg-gradient-to-br from-red-50 to-red-100 p-2.5 shadow-sm dark:border-red-900 dark:from-red-950 dark:to-red-900"
                                        style={{ animationDelay: '0.2s' }}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <div className="rounded-full bg-red-600 p-1.5">
                                                <AlertTriangle className="h-3 w-3 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-red-700 dark:text-red-400">Must</p>
                                                <p className="text-lg font-bold text-red-600 dark:text-red-400">{natureCounts.must}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Need Count */}
                                    <div
                                        className="animate-fadeIn rounded-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-yellow-100 p-2.5 shadow-sm dark:border-yellow-900 dark:from-yellow-950 dark:to-yellow-900"
                                        style={{ animationDelay: '0.3s' }}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <div className="rounded-full bg-yellow-600 p-1.5">
                                                <TrendingUp className="h-3 w-3 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-yellow-700 dark:text-yellow-400">Need</p>
                                                <p className="text-lg font-bold text-yellow-600 dark:text-yellow-400">{natureCounts.need}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Want Count */}
                                    <div
                                        className="animate-fadeIn rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-green-100 p-2.5 shadow-sm dark:border-green-900 dark:from-green-950 dark:to-green-900"
                                        style={{ animationDelay: '0.4s' }}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <div className="rounded-full bg-green-600 p-1.5">
                                                <CheckCircle2 className="h-3 w-3 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-green-700 dark:text-green-400">Want</p>
                                                <p className="text-lg font-bold text-green-600 dark:text-green-400">{natureCounts.want}</p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* None Count */}
                                    <div
                                        className="animate-fadeIn rounded-lg border border-neutral-200 bg-gradient-to-br from-neutral-50 to-neutral-100 p-2.5 shadow-sm dark:border-neutral-700 dark:from-neutral-900 dark:to-neutral-800"
                                        style={{ animationDelay: '0.5s' }}
                                    >
                                        <div className="flex items-center gap-1.5">
                                            <div className="rounded-full bg-neutral-600 p-1.5">
                                                <Layers className="h-3 w-3 text-white" />
                                            </div>
                                            <div>
                                                <p className="text-xs font-medium text-neutral-700 dark:text-neutral-400">None</p>
                                                <p className="text-lg font-bold text-neutral-600 dark:text-neutral-400">{natureCounts.none}</p>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Create Button */}
                                <button
                                    onClick={() => setShowCreateModal(true)}
                                    className="animate-fadeIn group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-indigo-500/50 transition-all hover:scale-105 hover:from-indigo-700 hover:to-purple-700 hover:shadow-xl sm:py-3"
                                    style={{ animationDelay: '0.6s' }}
                                >
                                    <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                    Create New
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-9">
                            {categories.length > 0 ? (
                                <CategoryTable
                                    categories={categories}
                                    onView={(cat) => setViewingCategory(cat)}
                                    onEdit={(cat) => setEditingCategory(cat)}
                                    onDelete={handleDelete}
                                />
                            ) : (
                                <div className="animate-fadeIn rounded-lg border-2 border-dashed border-neutral-300 bg-white/80 p-8 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-12">
                                    <Layers className="mx-auto h-10 w-10 animate-bounce text-neutral-400 sm:h-12 sm:w-12" />
                                    <h3 className="mt-3 text-base font-semibold text-neutral-900 dark:text-white sm:text-lg">No categories yet</h3>
                                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Get started by creating your first category</p>
                                    <button
                                        onClick={() => setShowCreateModal(true)}
                                        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-indigo-700"
                                    >
                                        <Plus className="h-4 w-4" />
                                        Create First
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <CategoryCreateModal
                isOpen={showCreateModal}
                onClose={() => setShowCreateModal(false)}
            />

            {viewingCategory && (
                <CategoryShowModal
                    category={viewingCategory}
                    onClose={() => setViewingCategory(null)}
                />
            )}

            {editingCategory && (
                <CategoryEditModal
                    category={editingCategory}
                    onClose={() => setEditingCategory(null)}
                />
            )}
        </AppLayout>
    );
}
