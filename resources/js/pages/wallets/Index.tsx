// resources/js/pages/wallets/Index.tsx

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { AlertCircle, Plus, TrendingDown, TrendingUp, Wallet, Zap } from 'lucide-react';
import { useMemo, useState } from 'react';
import Swal from 'sweetalert2';
import CategoryCreateModal from './Category/CategoryCreateModal';
import CategoryEditModal from './Category/CategoryEditModal';
import CategoryShowModal from './Category/CategoryShowModal';
import CategoryTable from './Category/CategoryTable';
import { Category } from './types';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Wallet Categories',
        href: '/walletcat',
    },
];

interface ModalState {
    create: boolean;
    show: Category | null;
    edit: Category | null;
}

export default function Walletcat({ categories }: { categories: Category[] }) {
    const [modals, setModals] = useState<ModalState>({
        create: false,
        show: null,
        edit: null,
    });

    const categoryCounts = useMemo(() => {
        const counts = {
            total: categories.length,
            none: 0,
            want: 0,
            need: 0,
            must: 0,
        };

        categories.forEach((cat) => {
            if (cat.category_nature in counts) {
                counts[cat.category_nature as keyof typeof counts]++;
            }
        });

        return counts;
    }, [categories]);

    const handleDelete = (id: number) => {
        const category = categories.find((cat) => cat.id === id);

        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `<span style="font-size: 18px;">Delete category</span> <span style="font-size: 16px; color: red; font-weight: bold;">"${category?.name}"?</span>`,
            text: 'This action cannot be undone!',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/walletcat/${id}`, {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Category deleted successfully',
                            animation: false,
                        });
                    },
                    onError: (errors) => {
                        toastMixin.fire({
                            icon: 'error',
                            title: 'Failed to delete category',
                            animation: false,
                            text: Object.values(errors).join(', '),
                        });
                    },
                });
            }
        });
    };

    const closeAllModals = () => {
        setModals({ create: false, show: null, edit: null });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Categories" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                {/* Header Section */}
                <div className="mb-8">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-blue-100 p-2 dark:bg-blue-900">
                                    <Wallet className="h-6 w-6 text-blue-600 dark:text-blue-300" />
                                </div>
                                <div>
                                    <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
                                        Wallet Categories
                                    </h1>
                                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                        Manage your expense and income categories
                                    </p>
                                </div>
                            </div>
                        </div>
                        <button
                            onClick={() => setModals({ ...modals, create: true })}
                            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-500/50 transition-all hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 dark:shadow-blue-500/30"
                        >
                            <Plus className="h-5 w-5" />
                            Create Category
                        </button>
                    </div>

                    {/* Stats Grid */}
                    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
                        <div className="rounded-lg border border-blue-200 bg-gradient-to-br from-blue-50 to-blue-100 p-4 dark:border-blue-800 dark:from-blue-950 dark:to-blue-900">
                            <div className="flex items-center gap-3">
                                <div className="rounded-full bg-blue-600 p-2 dark:bg-blue-500">
                                    <Wallet className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        Total
                                    </p>
                                    <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                        {categoryCounts.total}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-red-200 bg-gradient-to-br from-red-50 to-red-100 p-4 dark:border-red-800 dark:from-red-950 dark:to-red-900">
                            <div className="flex items-center gap-3">
                                <div className="rounded-full bg-red-600 p-2 dark:bg-red-500">
                                    <AlertCircle className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        Must
                                    </p>
                                    <p className="text-2xl font-bold text-red-600 dark:text-red-400">
                                        {categoryCounts.must}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-yellow-200 bg-gradient-to-br from-yellow-50 to-yellow-100 p-4 dark:border-yellow-800 dark:from-yellow-950 dark:to-yellow-900">
                            <div className="flex items-center gap-3">
                                <div className="rounded-full bg-yellow-600 p-2 dark:bg-yellow-500">
                                    <TrendingUp className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        Need
                                    </p>
                                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">
                                        {categoryCounts.need}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-green-200 bg-gradient-to-br from-green-50 to-green-100 p-4 dark:border-green-800 dark:from-green-950 dark:to-green-900">
                            <div className="flex items-center gap-3">
                                <div className="rounded-full bg-green-600 p-2 dark:bg-green-500">
                                    <TrendingDown className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        Want
                                    </p>
                                    <p className="text-2xl font-bold text-green-600 dark:text-green-400">
                                        {categoryCounts.want}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="rounded-lg border border-neutral-200 bg-gradient-to-br from-neutral-50 to-neutral-100 p-4 dark:border-neutral-700 dark:from-neutral-900 dark:to-neutral-800">
                            <div className="flex items-center gap-3">
                                <div className="rounded-full bg-neutral-600 p-2 dark:bg-neutral-500">
                                    <Zap className="h-5 w-5 text-white" />
                                </div>
                                <div>
                                    <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">
                                        None
                                    </p>
                                    <p className="text-2xl font-bold text-neutral-600 dark:text-neutral-400">
                                        {categoryCounts.none}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Table Section */}
                {categories.length > 0 ? (
                    <CategoryTable
                        categories={categories}
                        onView={(cat: Category) => setModals({ ...modals, show: cat })}
                        onEdit={(cat: Category) => setModals({ ...modals, edit: cat })}
                        onDelete={handleDelete}
                    />
                ) : (
                    <div className="rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50 p-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
                        <Wallet className="mx-auto h-12 w-12 text-neutral-400" />
                        <h3 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
                            No categories yet
                        </h3>
                        <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">
                            Get started by creating your first category
                        </p>
                        <button
                            onClick={() => setModals({ ...modals, create: true })}
                            className="mt-6 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                        >
                            <Plus className="h-5 w-5" />
                            Create First Category
                        </button>
                    </div>
                )}
            </div>

            {/* Modals */}
            <CategoryCreateModal
                isOpen={modals.create}
                onClose={closeAllModals}
            />
            <CategoryShowModal
                category={modals.show}
                onClose={closeAllModals}
            />
            <CategoryEditModal
                category={modals.edit}
                onClose={closeAllModals}
            />
        </AppLayout>
    );
}
