// resources/js/pages/wallets/Index.tsx
// VERSION: 6.0 - Fixed Layout Import
// LAST UPDATED: 2025-01-13

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { WalletCollectionHeader, WalletCollectionToolbar, WalletEmpty, useWalletCollection } from './WalletCollection';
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
    const collection = useWalletCollection(categories, (category) => category.category_nature, (category) => category.category_nature);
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

            <div className="space-y-6">
                <WalletCollectionHeader title="Categories" description="Manage your wallet categories" createLabel="New Category" onCreate={() => { setSelectedCategory(null); setIsCreateModalOpen(true); }} />
                <WalletCollectionToolbar controls={collection} total={categories.length} withNature placeholder="Search categories..." />

                {/* Categories Display */}
                {categories.length === 0 ? (
                    <WalletEmpty label="No categories yet" onCreate={() => { setSelectedCategory(null); setIsCreateModalOpen(true); }} />
                ) : collection.filtered.length === 0 ? (
                    <WalletEmpty label="No categories match your filters." />
                ) : (
                    <CategoryTable
                        categories={collection.filtered}
                        onView={handleView}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                    />
                )}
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
