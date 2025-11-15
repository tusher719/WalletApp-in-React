// resources/js/pages/wallets/Index.tsx
// VERSION: 6.0 - Fixed Layout Import
// LAST UPDATED: 2025-01-13

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import CategoryTable from './Category/CategoryTable';
import CategoryFormModal from './Category/CategoryFormModal';
import CategoryShowModal from './Category/CategoryShowModal';

const breadcrumbs: BreadcrumbItem[] = [
    { title: 'Wallet Categories', href: '/walletcat' },
];

interface User {
    id: number;
    name: string;
    email: string;
}

interface Category {
    id: number;
    name: string;
    type: string;
    category_slug: string;
    category_nature: string;
    category_icon: string;
    color: string;
    status: string;
    created_at: string;
    updated_at: string;
    user: User;
}

interface CategoryProps {
    categories: Category[];
}

export default function Index({ categories }: CategoryProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
    const [isViewModalOpen, setIsViewModalOpen] = useState(false);

    const handleView = (category: Category) => {
        setSelectedCategory(category);
        setIsViewModalOpen(true);
    };

    const handleEdit = (category: Category) => {
        setSelectedCategory(category);
        setIsCreateModalOpen(true);
    };

    const handleDelete = (id: number) => {
        const category = categories.find((c) => c.id === id);

        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `<span style="font-size: 16px;">Delete category</span> <span style="font-size: 14px; color: red; font-weight: bold;">"${category?.name}"?</span>`,
            text: 'This action cannot be undone!',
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

    const handleCloseModals = () => {
        setIsCreateModalOpen(false);
        setIsViewModalOpen(false);
        setSelectedCategory(null);
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Categories" />

            <div className="py-6">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    {/* Header */}
                    <div className="mb-6 flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">
                                Categories
                            </h1>
                            <p className="mt-1 text-sm text-neutral-600 dark:text-neutral-400">
                                Manage your wallet categories
                            </p>
                        </div>
                        <button
                            onClick={() => setIsCreateModalOpen(true)}
                            className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-purple-700 hover:to-pink-700"
                        >
                            <Plus className="h-4 w-4" />
                            New Category
                        </button>
                    </div>

                    {/* Categories Display */}
                    {categories.length === 0 ? (
                        <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-neutral-50 p-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
                            <div className="mx-auto max-w-sm">
                                <Plus className="mx-auto h-12 w-12 text-neutral-400" />
                                <h3 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">
                                    No categories yet
                                </h3>
                                <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
                                    Get started by creating your first category
                                </p>
                                <button
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg transition-all hover:from-purple-700 hover:to-pink-700"
                                >
                                    <Plus className="h-4 w-4" />
                                    Create Category
                                </button>
                            </div>
                        </div>
                    ) : (
                        <CategoryTable
                            categories={categories}
                            onView={handleView}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    )}
                </div>
            </div>

            {/* Modals */}
            <CategoryFormModal
                isOpen={isCreateModalOpen}
                onClose={handleCloseModals}
                category={selectedCategory}
            />

            <CategoryShowModal
                category={isViewModalOpen ? selectedCategory : null}
                onClose={handleCloseModals}
            />
        </AppLayout>
    );
}
