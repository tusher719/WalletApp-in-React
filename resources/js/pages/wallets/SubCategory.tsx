// resources/js/pages/wallets/SubCategory.tsx - V2.2

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { Layers, Plus } from 'lucide-react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import SubCategoryCreateModal from './subcategory/CreateSubCategoryModal';
import SubCategoryEditModal from './subcategory/EditSubCategoryModal';
import SubCategoryShowModal from './subcategory/ShowSubCategoryModal';
import SubCategoryTable from './subcategory/SubCategoryTable';
import type { SubCategory, ParentCategory } from './subcategory/types/index';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Wallet Subcategories',
        href: '/walletsubcat',
    },
];

interface ModalState {
    create: boolean;
    show: SubCategory | null;
    edit: SubCategory | null;
    selectedCategoryId: number | null; // ✅ Selected category ID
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
            html: `<span style="font-size: 18px;">Delete subcategory</span> <span style="font-size: 16px; color: red; font-weight: bold;">"${subcat?.name}"?</span>`,
            text: 'This action cannot be undone!',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(`/walletsubcat/${id}`, {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Subcategory deleted successfully',
                            animation: false,
                        });
                    },
                    onError: (errors) => {
                        toastMixin.fire({
                            icon: 'error',
                            title: 'Failed to delete subcategory',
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

            <div className="relative mx-auto max-w-[1600px] px-4 py-8 sm:px-6 lg:px-8">
                {/* Animated Background */}
                <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
                    <div className="absolute -left-4 top-0 h-72 w-72 animate-blob rounded-full bg-purple-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-600"></div>
                    <div className="animation-delay-2000 absolute -right-4 top-0 h-72 w-72 animate-blob rounded-full bg-pink-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-pink-600"></div>
                    <div className="animation-delay-4000 absolute -bottom-8 left-20 h-72 w-72 animate-blob rounded-full bg-indigo-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-600"></div>
                </div>

                {/* Grid Layout */}
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Sidebar */}
                    <div className="lg:col-span-3">
                        <div className="sticky top-6 space-y-6">
                            {/* Header Card */}
                            <div className="rounded-xl border border-neutral-200 bg-white/80 p-6 shadow-sm backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900">
                                        <Layers className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                                    </div>
                                    <div>
                                        <h1 className="text-xl font-bold text-neutral-900 dark:text-white">Subcategories</h1>
                                        <p className="text-xs text-neutral-500 dark:text-neutral-400">Manage subcategories</p>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Card */}
                            <div className="rounded-xl border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-6 shadow-sm dark:border-purple-800 dark:from-purple-950 dark:to-pink-950">
                                <div className="flex items-center gap-3">
                                    <div className="rounded-full bg-purple-600 p-3 dark:bg-purple-500">
                                        <Layers className="h-5 w-5 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-medium text-neutral-600 dark:text-neutral-400">Total Count</p>
                                        <p className="text-3xl font-bold text-purple-600 dark:text-purple-400">{subcategories.length}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Create Button */}
                            <button
                                onClick={() => setModals({ ...modals, create: true, selectedCategoryId: null })}
                                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 px-4 py-3 text-sm font-medium text-white shadow-lg shadow-purple-500/50 transition-all hover:from-purple-700 hover:to-pink-700 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2"
                            >
                                <Plus className="h-5 w-5" />
                                Create Subcategory
                            </button>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-9">
                        {subcategories.length > 0 ? (
                            <SubCategoryTable
                                subcategories={subcategories}
                                categories={categories}
                                onView={(sub: SubCategory) => setModals({ ...modals, show: sub })}
                                onEdit={(sub: SubCategory) => setModals({ ...modals, edit: sub })}
                                onDelete={handleDelete}
                                onCreate={(categoryId: number) => {
                                    // ✅ Category select kore modal open
                                    setModals({
                                        ...modals,
                                        create: true,
                                        selectedCategoryId: categoryId
                                    });
                                }}
                            />
                        ) : (
                            <div className="rounded-xl border-2 border-dashed border-neutral-300 bg-white/80 p-12 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80">
                                <Layers className="mx-auto h-12 w-12 text-neutral-400" />
                                <h3 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">No subcategories yet</h3>
                                <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Get started by creating your first subcategory</p>
                                <button
                                    onClick={() => setModals({ ...modals, create: true, selectedCategoryId: null })}
                                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                                >
                                    <Plus className="h-5 w-5" />
                                    Create First Subcategory
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            <SubCategoryCreateModal
                isOpen={modals.create}
                onClose={closeAllModals}
                categories={categories}
                selectedCategoryId={modals.selectedCategoryId} // ✅ Pass selected category
            />
            <SubCategoryShowModal subcategory={modals.show} onClose={closeAllModals} />
            <SubCategoryEditModal subcategory={modals.edit} onClose={closeAllModals} categories={categories} />
        </AppLayout>
    );
}
