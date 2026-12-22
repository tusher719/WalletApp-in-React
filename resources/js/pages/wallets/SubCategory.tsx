// resources/js/pages/wallets/SubCategory.tsx
// VERSION: 4.0 - Added beautiful animations
// LAST UPDATED: 2025-01-13
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Layers, Plus, Sparkles } from 'lucide-react';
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

            <div className="relative min-h-screen overflow-x-hidden">
                {/* Subtle Background Accent */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-blob absolute top-0 -left-4 h-64 w-64 rounded-full bg-emerald-400/20 mix-blend-multiply blur-2xl filter dark:bg-emerald-600/10"></div>
                    <div className="animation-delay-2000 animate-blob absolute top-0 -right-4 h-64 w-64 rounded-full bg-teal-400/20 mix-blend-multiply blur-2xl filter dark:bg-teal-600/10"></div>
                </div>

                <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                    <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                        {/* Sidebar */}
                        <div className="lg:col-span-3">
                            <div className="space-y-3 lg:sticky lg:top-4">
                                {/* Header Card */}
                                <div className="group relative overflow-hidden rounded-xl border border-neutral-200 bg-white/90 p-3.5 shadow-sm backdrop-blur-xl transition-all hover:shadow-md sm:p-4 dark:border-neutral-700 dark:bg-neutral-900/90">
                                    <div className="flex items-center gap-2.5">
                                        <div className="rounded-xl bg-emerald-50 p-2 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
                                            <Layers className="h-5 w-5" />
                                        </div>
                                        <div>
                                            <h1 className="text-base font-bold text-neutral-900 sm:text-lg dark:text-white">
                                                Subcategories
                                            </h1>
                                            <p className="text-xs text-neutral-500 dark:text-neutral-400">
                                                Manage wallet items
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                {/* Stats Card */}
                                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 shadow-xs sm:p-4 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-xs">
                                            <Layers className="h-5 w-5 text-white" />
                                        </div>
                                        <div>
                                            <p className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">Total Subcategories</p>
                                            <p className="text-2xl font-bold text-neutral-900 dark:text-white">{subcategories.length}</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Create Button */}
                                <button
                                    onClick={() => setModals({ ...modals, create: true, selectedCategoryId: null })}
                                    className="group flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700 hover:shadow-lg sm:py-3"
                                >
                                    <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                    Create Subcategory
                                </button>
                            </div>
                        </div>

                        {/* Main Content */}
                        <div className="lg:col-span-9">
                            {subcategories.length > 0 ? (
                                <SubCategoryTable
                                    subcategories={subcategories}
                                    onView={(sub) => setModals({ ...modals, show: sub })}
                                    onEdit={(sub) => setModals({ ...modals, edit: sub })}
                                    onDelete={handleDelete}
                                    onCreate={(categoryId) => setModals({ ...modals, create: true, selectedCategoryId: categoryId })}
                                />
                            ) : (
                                <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-white/80 p-8 text-center backdrop-blur-xl sm:p-12 dark:border-neutral-700 dark:bg-neutral-900/80">
                                    <Layers className="mx-auto h-10 w-10 text-neutral-400 sm:h-12 sm:w-12" />
                                    <h3 className="mt-3 text-base font-semibold text-neutral-900 sm:text-lg dark:text-white">No subcategories yet</h3>
                                    <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                        Get started by creating your first subcategory
                                    </p>
                                    <button
                                        onClick={() => setModals({ ...modals, create: true, selectedCategoryId: null })}
                                        className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-700"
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
