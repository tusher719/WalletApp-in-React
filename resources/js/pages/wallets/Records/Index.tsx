// resources/js/pages/wallets/Records/Index.tsx

import React, { useState } from 'react';
import { Head } from '@inertiajs/react';
import AuthenticatedLayout from '@/layouts/app-layout';
import StatsCards from './components/StatsCards';
import FilterBar from './components/FilterBar';
import RecordsList from './components/RecordsList';
import CreateModal from './components/CreateModal';
import EditModal from './components/EditModal';
import ShowModal from './components/ShowModal';
import { Toaster } from 'react-hot-toast';
import { Plus } from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
    account_type: string;
    amount: number;
}

interface Category {
    id: number;
    name: string;
    type: string;
    category_icon: string;
    color: string;
    category_nature: string;
    subcategories: Subcategory[];
}

interface Subcategory {
    id: number;
    category_id: number;
    name: string;
    subcat_icon: string;
    color: string;
    nature: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    note?: string;
    status: string;
    payment_method?: string;
    reference_number?: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: Subcategory;
    tags: Tag[];
}

interface PaginatedRecords {
    data: Record[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
}

interface Props {
    records: PaginatedRecords;
    accounts?: Account[];
    categories?: Category[];
    tags?: Tag[];
    filters?: {
        type?: string;
        account_id?: number;
        category_id?: number;
        start_date?: string;
        end_date?: string;
        status?: string;
        search?: string;
    };
}

export default function Index({ records, accounts = [], categories = [], tags = [], filters = {} }: Props) {
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isShowModalOpen, setIsShowModalOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);
    const [currentFilters, setCurrentFilters] = useState(filters);

    const handleEdit = (record: Record) => {
        setSelectedRecord(record);
        setIsEditModalOpen(true);
    };

    const handleShow = (record: Record) => {
        setSelectedRecord(record);
        setIsShowModalOpen(true);
    };

    const handleFilterChange = (newFilters: any) => {
        setCurrentFilters(newFilters);
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="flex items-center justify-between">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                        Transactions
                    </h2>
                    <button
                        onClick={() => setIsCreateModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                    >
                        <Plus className="w-4 h-4" />
                        <span className="hidden sm:inline">Add Transaction</span>
                    </button>
                </div>
            }
        >
            <Head title="Transactions" />

            {/* Toast Notifications */}
            <Toaster
                position="top-right"
                toastOptions={{
                    duration: 3000,
                    style: {
                        background: '#363636',
                        color: '#fff',
                    },
                }}
            />

            <div className="py-6">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    {/* Stats Cards */}
                    <StatsCards records={records.data} />

                    {/* Filter Bar */}
                    <FilterBar
                        filters={currentFilters}
                        accounts={accounts}
                        categories={categories}
                        onFilterChange={handleFilterChange}
                    />

                    {/* Records List */}
                    <RecordsList
                        records={records}
                        onEdit={handleEdit}
                        onShow={handleShow}
                    />
                </div>
            </div>

            {/* Modals */}
            <CreateModal
                isOpen={isCreateModalOpen}
                onClose={() => setIsCreateModalOpen(false)}
                accounts={accounts}
                categories={categories}
                tags={tags}
            />

            {selectedRecord && (
                <>
                    <EditModal
                        isOpen={isEditModalOpen}
                        onClose={() => {
                            setIsEditModalOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                    />

                    <ShowModal
                        isOpen={isShowModalOpen}
                        onClose={() => {
                            setIsShowModalOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                    />
                </>
            )}
        </AuthenticatedLayout>
    );
}
