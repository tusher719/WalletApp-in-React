// resources/js/pages/wallets/SubCategory.tsx
// VERSION: 4.0 - Added beautiful animations
// LAST UPDATED: 2025-01-13
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { WalletCollectionHeader, WalletCollectionToolbar, WalletEmpty, useWalletCollection } from './WalletCollection';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { toastMixin } from '../../utils/toast';
import SubCategoryCreateModal from './subcategory/CreateSubCategoryModal';
import SubCategoryEditModal from './subcategory/EditSubCategoryModal';
import SubCategoryShowModal from './subcategory/ShowSubCategoryModal';
import SubCategoryTable from './subcategory/SubCategoryTable';
import type { ParentCategory, SubCategory } from './subcategory/types/index';
const breadcrumbs: BreadcrumbItem[] = [{ title: 'Wallet Subcategories', href: '/walletsubcat' }];
interface ModalState {
    create: boolean;
    show: SubCategory | null;
    edit: SubCategory | null;
    selectedCategoryId: number | null;
}
interface SubCategoryProps {
    subcategories: SubCategory[];
    categories: ParentCategory[];
}
export default function SubCategoryIndex({ subcategories, categories }: SubCategoryProps) {
    const collection = useWalletCollection(subcategories, (sub) => sub.category.name, (sub) => sub.nature);
    const [modals, setModals] = useState<ModalState>({
        create: false,
        show: null,
        edit: null,
        selectedCategoryId: null,
    });
    const handleDelete = (id: number) => {
        const subcat = subcategories.find((s) => s.id === id);

        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `<span style="font-size: 16px;">Delete subcategory</span> <span style="font-size: 14px; color: red; font-weight: bold;">"${subcat?.name}"?</span>`,
            text: 'This action cannot be undone!',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/walletsubcat/${id}`, {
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

    const closeAllModals = () => {
        setModals({ create: false, show: null, edit: null, selectedCategoryId: null });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Subcategories" />

            <div className="space-y-6">
                <WalletCollectionHeader title="Subcategories" description="Manage your wallet subcategories" createLabel="New Subcategory"
                    onCreate={() => setModals({ create: true, show: null, edit: null, selectedCategoryId: null })} />
                <WalletCollectionToolbar controls={collection} total={subcategories.length} withNature placeholder="Search subcategories or categories..." />
                {collection.filtered.length > 0 ? (
                    <SubCategoryTable subcategories={collection.filtered}
                        onView={(sub) => setModals({ ...modals, show: sub })}
                        onEdit={(sub) => setModals({ ...modals, edit: sub })}
                        onDelete={handleDelete}
                        onCreate={(categoryId) => setModals({ ...modals, create: true, selectedCategoryId: categoryId })} />
                ) : <WalletEmpty label={subcategories.length ? 'No subcategories match your filters.' : 'No subcategories yet'} />}
            </div>

            {/* Modals */}
            <SubCategoryCreateModal
                isOpen={modals.create}
                onClose={closeAllModals}
                categories={categories}
                selectedCategoryId={modals.selectedCategoryId}
            />
            <SubCategoryShowModal isOpen={modals.show !== null} subcategory={modals.show} onClose={closeAllModals} />
            <SubCategoryEditModal isOpen={modals.edit !== null} subcategory={modals.edit} onClose={closeAllModals} categories={categories} />
        </AppLayout>
    );
}
