// resources/js/pages/wallets/SubCategory.tsx

import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { Layers, Plus } from 'lucide-react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import { toastMixin } from '../../../utils/toast';
import SubCategoryCreateModal from './subcategory/CreateSubCategoryModal';
import SubCategoryEditModal from './subcategory/EditSubCategoryModal';
import SubCategoryShowModal from './subcategory/SubCategoryShowModal';
import SubCategoryTable from './subcategory/SubCategoryTable';
import type { ParentCategory, SubCategory } from './subcategory/types/index';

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
        setModals({ create: false, show: null, edit: null });
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Subcategories" />

            <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 md:px-2 lg:px-8">
                {/* Animated Background */}
                <div className="pointer-events-none absolute inset-0 overflow-hidden">
                    <div className="animate-blob absolute top-0 -left-4 h-72 w-72 rounded-full bg-purple-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-600"></div>
                    <div className="animation-delay-2000 animate-blob absolute top-0 -right-4 h-72 w-72 rounded-full bg-pink-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-pink-600"></div>
                    <div className="animation-delay-4000 animate-blob absolute -bottom-8 left-20 h-72 w-72 rounded-full bg-indigo-300 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-600"></div>
                </div>

                {/* Content */}
                <div className="relative z-10">
                    {' '}
                    <div className="mb-8">
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="flex items-center gap-3">
                                    <div className="rounded-lg bg-purple-100 p-2 dark:bg-purple-900">
                                        <Layers className="h-6 w-6 text-purple-600 dark:text-purple-300" />
                                    </div>
                                    <div>
                                        <h1 className="text-2xl font-bold text-neutral-900 dark:text-white">Wallet Subcategories</h1>
                                        <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">
                                            Manage subcategories for your transactions
                                        </p>
                                    </div>
                                </div>
                            </div>
                            <button
                                onClick={() => setModals({ ...modals, create: true })}
                                className="inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-500/50 transition-all hover:bg-purple-700 focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 focus:outline-none"
                            >
                                <Plus className="h-5 w-5" />
                                Create Subcategory
                            </button>
                        </div>

                        {/* Stats Card */}
                        <div className="mt-6 rounded-lg border border-purple-200 bg-gradient-to-r from-purple-50 to-pink-50 p-4 dark:border-purple-800 dark:from-purple-950 dark:to-pink-950">
                            <div className="flex items-center gap-2">
                                <div className="rounded-full bg-purple-600 p-2 dark:bg-purple-500">
                                    <Layers className="h-4 w-4 text-white" />
                                </div>
                                <div>
                                    <p className="text-sm text-neutral-600 dark:text-neutral-400">Total Subcategories</p>
                                    <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{subcategories.length}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                    {/* Table */}
                    {subcategories.length > 0 ? (
                        <SubCategoryTable
                            subcategories={subcategories}
                            onView={(sub: SubCategory) => setModals({ ...modals, show: sub })}
                            onEdit={(sub: SubCategory) => setModals({ ...modals, edit: sub })}
                            onDelete={handleDelete}
                        />
                    ) : (
                        <div className="rounded-lg border-2 border-dashed border-neutral-300 bg-neutral-50 p-12 text-center dark:border-neutral-700 dark:bg-neutral-900">
                            <Layers className="mx-auto h-12 w-12 text-neutral-400" />
                            <h3 className="mt-4 text-lg font-semibold text-neutral-900 dark:text-white">No subcategories yet</h3>
                            <p className="mt-2 text-sm text-neutral-500 dark:text-neutral-400">Get started by creating your first subcategory</p>
                            <button
                                onClick={() => setModals({ ...modals, create: true })}
                                className="mt-6 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                            >
                                <Plus className="h-5 w-5" />
                                Create First Subcategory
                            </button>
                        </div>
                    )}
                </div>

                {/* Modals */}
                <SubCategoryCreateModal isOpen={modals.create} onClose={closeAllModals} categories={categories} />
                <SubCategoryShowModal subcategory={modals.show} onClose={closeAllModals} />
                <SubCategoryEditModal subcategory={modals.edit} onClose={closeAllModals} categories={categories} />
            </div>
        </AppLayout>
    );
}
