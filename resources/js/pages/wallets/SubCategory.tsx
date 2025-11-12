// resources/js/pages/wallets/SubCategory.tsx
// VERSION: 4.0 - Added beautiful animations
// LAST UPDATED: 2025-01-13
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { toastMixin } from '../../utils/toast';
import { router } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import { Layers, Plus, Sparkles } from 'lucide-react';
import { useState } from 'react';
import Swal from 'sweetalert2';
import SubCategoryCreateModal from './subcategory/CreateSubCategoryModal';
import SubCategoryEditModal from './subcategory/EditSubCategoryModal';
import SubCategoryShowModal from './subcategory/ShowSubCategoryModal';
import SubCategoryTable from './subcategory/SubCategoryTable';
import type { SubCategory, ParentCategory } from './subcategory/types/index';
const breadcrumbs: BreadcrumbItem[] = [
{ title: 'Wallet Subcategories', href: '/walletsubcat' },
];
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

        <div className="relative min-h-screen overflow-x-hidden bg-gradient-to-br from-neutral-50 via-purple-50/30 to-pink-50/30 dark:from-neutral-950 dark:via-purple-950/50 dark:to-pink-950/50">
            {/* Animated Background */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
                <div className="absolute -left-4 top-0 h-64 w-64 animate-blob rounded-full bg-purple-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-purple-500 dark:opacity-30"></div>
                <div className="animation-delay-2000 absolute -right-4 top-0 h-64 w-64 animate-blob rounded-full bg-pink-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-pink-500 dark:opacity-30"></div>
                <div className="animation-delay-4000 absolute left-1/2 top-20 h-64 w-64 animate-blob rounded-full bg-indigo-400 opacity-20 mix-blend-multiply blur-xl filter dark:bg-indigo-500 dark:opacity-30"></div>
            </div>

            <div className="relative z-10 mx-auto max-w-[1600px] px-3 py-4 sm:px-4 sm:py-6 lg:px-6">
                <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
                    {/* Sidebar */}
                    <div className="lg:col-span-3">
                        <div className="space-y-3 lg:sticky lg:top-4">
                            {/* Animated Header Card */}
                            <div className="group relative overflow-hidden rounded-lg border border-neutral-200 bg-white/80 p-3 shadow-sm backdrop-blur-xl transition-all hover:shadow-md dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-4">
                                {/* Sparkle Effect */}
                                <div className="absolute right-2 top-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                                    <Sparkles className="h-4 w-4 animate-pulse text-purple-400" />
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="rounded-lg bg-gradient-to-br from-purple-100 to-pink-100 p-1.5 dark:from-purple-900 dark:to-pink-900">
                                        <Layers className="h-5 w-5 text-purple-600 dark:text-purple-300" />
                                    </div>
                                    <div>
                                        <h1 className="animate-fadeIn text-base font-bold text-neutral-900 dark:text-white sm:text-lg">
                                            Subcategories
                                        </h1>
                                        <p className="animate-fadeIn text-xs text-neutral-500 dark:text-neutral-400" style={{ animationDelay: '0.1s' }}>
                                            Manage wallet items
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Stats Card with Pulse Animation */}
                            <div className="animate-fadeIn rounded-lg border border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50 p-3 shadow-sm dark:border-purple-800 dark:from-purple-950 dark:to-pink-950 sm:p-4" style={{ animationDelay: '0.2s' }}>
                                <div className="flex items-center gap-2">
                                    <div className="animate-pulse rounded-full bg-purple-600 p-2 dark:bg-purple-500">
                                        <Layers className="h-4 w-4 text-white" />
                                    </div>
                                    <div>
                                        <p className="text-xs font-medium text-neutral-600 dark:text-neutral-400">Total</p>
                                        <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{subcategories.length}</p>
                                    </div>
                                </div>
                            </div>

                            {/* Create Button with Hover Effect */}
                            <button
                                onClick={() => setModals({ ...modals, create: true, selectedCategoryId: null })}
                                className="animate-fadeIn group flex w-full cursor-pointer items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-purple-600 to-pink-600 px-3 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-500/50 transition-all hover:scale-105 hover:from-purple-700 hover:to-pink-700 hover:shadow-xl sm:py-3"
                                style={{ animationDelay: '0.3s' }}
                            >
                                <Plus className="h-4 w-4 transition-transform group-hover:rotate-90" />
                                Create New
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
                            <div className="animate-fadeIn rounded-lg border-2 border-dashed border-neutral-300 bg-white/80 p-8 text-center backdrop-blur-xl dark:border-neutral-700 dark:bg-neutral-900/80 sm:p-12">
                                <Layers className="mx-auto h-10 w-10 animate-bounce text-neutral-400 sm:h-12 sm:w-12" />
                                <h3 className="mt-3 text-base font-semibold text-neutral-900 dark:text-white sm:text-lg">No subcategories yet</h3>
                                <p className="mt-1 text-sm text-neutral-500 dark:text-neutral-400">Get started by creating your first subcategory</p>
                                <button
                                    onClick={() => setModals({ ...modals, create: true, selectedCategoryId: null })}
                                    className="mt-4 inline-flex cursor-pointer items-center gap-2 rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white transition-all hover:bg-purple-700"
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
        <SubCategoryShowModal
            isOpen={modals.show !== null}
            subcategory={modals.show}
            onClose={closeAllModals}
        />
        <SubCategoryEditModal
            isOpen={modals.edit !== null}
            subcategory={modals.edit}
            onClose={closeAllModals}
            categories={categories}
        />
    </AppLayout>
);
}
