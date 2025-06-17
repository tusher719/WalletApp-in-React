import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Inertia } from '@inertiajs/inertia';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import CreateSubCategoryModal from './subcategory/CreateSubCategoryModal';
import EditSubCategoryModal from './subcategory/EditSubCategoryModal';
import ShowSubCategoryModal from './subcategory/ShowSubCategoryModal';
import SubCategoryTable from './subcategory/SubCategoryTable';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Wallet-SubCategory - Index',
        href: '/walletsubcat',
    },
];

interface SubCategoryProps {
    subcategories: any[];
    categories: any[];
}

export default function SubCategory({ subcategories, categories }: SubCategoryProps) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [modal, setModal] = useState({
        isOpen: false,
        type: '' as 'show' | 'edit' | '',
        subcategory: null as any,
    });

    const handleDelete = (id: number) => {
        if (confirm('Are you sure you want to delete this subcategory?')) {
            Inertia.delete(`/walletsubcat/${id}`);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Wallet Subcategories" />
            <div className="container mt-5 ml-8">
                <button
                    onClick={() => setIsCreateModalOpen(true)}
                    className="rounded-lg bg-blue-700 px-5 py-2.5 text-center text-sm font-medium text-white"
                >
                    Create Subcategory
                </button>

                <SubCategoryTable
                    subcategories={subcategories}
                    onView={(subcategory) => setModal({ isOpen: true, type: 'show', subcategory })}
                    onEdit={(subcategory) => setModal({ isOpen: true, type: 'edit', subcategory })}
                    onDelete={handleDelete}
                />

                <CreateSubCategoryModal isOpen={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} categories={categories} />

                {modal.type === 'show' && modal.subcategory && (
                    <ShowSubCategoryModal
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '', subcategory: null })}
                        subcategory={modal.subcategory}
                    />
                )}

                {modal.type === 'edit' && modal.subcategory && (
                    <EditSubCategoryModal
                        isOpen={modal.isOpen}
                        onClose={() => setModal({ isOpen: false, type: '', subcategory: null })}
                        subcategory={modal.subcategory}
                        categories={categories}
                    />
                )}
            </div>
        </AppLayout>
    );
}
