// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 14.0 - COMPLETE REWRITE WITH DEBUG
// ✅ All packages: Radix UI, Lucide, React 19, Inertia, Tailwind
// ✅ Features: Note Autocomplete, Templates, Bulk Actions, Export

import React, { useState, lazy, Suspense, useEffect } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Toaster } from 'react-hot-toast';

// ✅ Custom Hooks (Performance)
import { useRecords } from '@/hooks/useRecords';
import { useFilters } from '@/hooks/useFilters';

// ✅ Optimized Components (Memoized)
import PageHeader from './components/UI/PageHeader';
import StatsCards from './components/Stats/StatsCards';
import StatusBreakdown from './components/Stats/StatusBreakdown';
import SearchAndFilters from './components/Filters/SearchAndFilters';
import RecordsList from './components/Records/RecordsList';
import BulkActionToolbar from './components/Bulk/BulkActionToolbar';
import SkeletonLoader from './components/UI/SkeletonLoader';

// ✅ Lazy Load Modals (Performance Boost)
const CreateModal = lazy(() => import('./components/Modals/CreateModal'));
const EditModal = lazy(() => import('./components/Modals/EditModal'));
const ShowModal = lazy(() => import('./components/Modals/ShowModal'));

// ==================== INTERFACES ====================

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
    subcategories: Subcategory[];
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon: string;
    color: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Template {
    id: number;
    name: string;
    icon?: string;
    color?: string;
    type: string;
    default_amount?: number;
    account: { id: number; name: string };
    category: { id: number; name: string };
    subcategory?: { id: number; name: string };
    default_note?: string;
    tags: Tag[];
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    transaction_time: string;
    note?: string;
    status: string;
    payment_method?: string;
    reference_number?: string;
    transfer_fee?: number;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: Subcategory;
    tags: Tag[];
}

interface PaginatedRecords {
    data: Record[];
    total: number;
    current_page: number;
    last_page: number;
    per_page: number;
}

interface Props {
    records: PaginatedRecords;
    accounts: Account[];
    categories: Category[];
    tags: Tag[];
    templates: Template[];
    noteSuggestions: string[];
    filters?: any;
    allRecordsCount?: number;
}

// ==================== MAIN COMPONENT ====================

export default function Index({
    records,
    accounts = [],
    categories = [],
    tags = [],
    templates = [],
    noteSuggestions = [],
    filters = {},
    allRecordsCount = 0
}: Props) {

    // ✅ DEBUG: Check what props are received
    useEffect(() => {
        console.log('🔍 INDEX.TSX - Props Received:', {
            noteSuggestions: noteSuggestions,
            noteSuggestionsCount: noteSuggestions?.length || 0,
            noteSuggestionsType: typeof noteSuggestions,
            isArray: Array.isArray(noteSuggestions),
            firstSuggestion: noteSuggestions?.[0] || 'NONE',
            allProps: { accounts: accounts.length, categories: categories.length, tags: tags.length, templates: templates.length }
        });
    }, [noteSuggestions]);

    // ==================== STATE ====================

    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);
    const [showStatusDetails, setShowStatusDetails] = useState(false);

    // ✅ Custom Hooks (Clean & Fast)
    const {
        stats,
        selectedRecords,
        isLoading: bulkLoading,
        handleSelectAll,
        handleSelectRecord,
        clearSelection,
        bulkDelete,
        bulkUpdateStatus,
        bulkUpdateCategory,
    } = useRecords({ initialRecords: records, initialFilters: filters });

    const {
        localFilters,
        isLoading: filterLoading,
        handleSearchChange,
        handleClearSearch,
        handleFilterChange,
        handleDateRangeChange,
        clearFilters,
    } = useFilters(filters);

    // ✅ Combined Loading State
    const isLoading = bulkLoading || filterLoading;

    // ==================== HANDLERS ====================

    const handleEdit = (record: Record) => {
        console.log('✏️ Editing record:', record.id);
        setSelectedRecord(record);
        setIsEditOpen(true);
    };

    const handleShow = (record: Record) => {
        console.log('👁️ Viewing record:', record.id);
        setSelectedRecord(record);
        setIsShowOpen(true);
    };

    const handleDelete = (id: number) => {
        console.log('🗑️ Deleting record:', id);
        // Handled by useRecords hook
    };

    const handleCreateSuccess = () => {
        console.log('✅ Record created successfully');
        setIsCreateOpen(false);
    };

    const handleEditSuccess = () => {
        console.log('✅ Record updated successfully');
        setIsEditOpen(false);
        setSelectedRecord(null);
    };

    // ==================== RENDER ====================

    return (
        <AppLayout breadcrumbs={[{ title: 'Transactions', href: '/wallets/records' }]}>
            <Head title="Transactions" />
            <Toaster position="top-right" />

            <div className="relative h-screen overflow-hidden">
                {/* ✅ Animated Background */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-30">
                    <div className="absolute -left-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-purple-400 mix-blend-multiply blur-3xl filter dark:bg-purple-600" />
                    <div className="animation-delay-2000 absolute -right-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-pink-400 mix-blend-multiply blur-3xl filter dark:bg-pink-600" />
                    <div className="animation-delay-4000 absolute bottom-0 left-1/2 h-96 w-96 animate-blob rounded-full bg-blue-400 mix-blend-multiply blur-3xl filter dark:bg-blue-600" />
                </div>

                <div className="relative p-2 md:p-6 h-full flex flex-col">
                    {/* ✅ Page Header with Export & Date Range */}
                    <PageHeader
                        title="Transactions"
                        totalRecords={records?.total || 0}
                        onAddClick={() => {
                            console.log('➕ Opening create modal');
                            setIsCreateOpen(true);
                        }}
                        dateRange={{
                            from: localFilters.start_date ? new Date(localFilters.start_date) : undefined,
                            to: localFilters.end_date ? new Date(localFilters.end_date) : undefined,
                        }}
                        onDateRangeChange={handleDateRangeChange}
                        filters={localFilters}
                    />

                    {/* ✅ Bulk Action Toolbar (Shows when items selected) */}
                    {selectedRecords.length > 0 && (
                        <BulkActionToolbar
                            selectedCount={selectedRecords.length}
                            totalCount={records.data.length}
                            onSelectAll={handleSelectAll}
                            onClearSelection={clearSelection}
                            onBulkDelete={bulkDelete}
                            onBulkUpdateStatus={bulkUpdateStatus}
                            onBulkUpdateCategory={bulkUpdateCategory}
                            categories={categories}
                            isLoading={isLoading}
                        />
                    )}

                    {/* ✅ GRID LAYOUT: Left Sidebar + Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 overflow-auto">

                        {/* ==================== LEFT SIDEBAR ==================== */}
                        <aside className="lg:col-span-3 h-full flex flex-col">
                            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 flex-1 flex flex-col overflow-hidden">

                                {/* Sidebar Header */}
                                <div className="px-4 py-2 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-gray-900 dark:to-gray-900 flex-shrink-0">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                                            <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
                                            </svg>
                                            Search & Filters
                                        </h3>

                                        {/* Clear Filters Button */}
                                        {(localFilters.type.length > 0 ||
                                            localFilters.status.length > 0 ||
                                            localFilters.account_id.length > 0 ||
                                            localFilters.category_id.length > 0 ||
                                            localFilters.subcategory_id.length > 0 ||
                                            localFilters.tag_ids.length > 0 ||
                                            localFilters.payment_method.length > 0 ||
                                            localFilters.amount_min ||
                                            localFilters.amount_max) && (
                                            <button
                                                onClick={clearFilters}
                                                className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 dark:text-red-400 dark:bg-red-950/30 dark:hover:bg-red-950/50 rounded-lg transition-all shadow-sm hover:shadow"
                                                title="Clear all filters"
                                            >
                                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                                Reset
                                            </button>
                                        )}
                                    </div>
                                </div>

                                {/* Sidebar Content */}
                                <div className="flex-1 overflow-hidden">
                                    <SearchAndFilters
                                        filters={localFilters}
                                        accounts={accounts}
                                        categories={categories}
                                        tags={tags}
                                        records={records?.data || []}
                                        allRecords={records?.data || []}
                                        onFilterChange={handleFilterChange}
                                        onSearchChange={handleSearchChange}
                                        onClearSearch={handleClearSearch}
                                        onClearFilters={clearFilters}
                                    />
                                </div>
                            </div>
                        </aside>

                        {/* ==================== RIGHT CONTENT AREA ==================== */}
                        <main className="lg:col-span-9 flex flex-col h-full overflow-hidden">

                            {/* Stats Cards */}
                            <div className="flex-shrink-0">
                                <StatsCards records={records?.data || []} />
                            </div>

                            {/* Status Breakdown */}
                            <div className="flex-shrink-0 mt-4">
                                <StatusBreakdown
                                    stats={stats}
                                    isExpanded={showStatusDetails}
                                    onToggle={() => setShowStatusDetails(!showStatusDetails)}
                                />
                            </div>

                            {/* Records List */}
                            <div className="flex-1 overflow-y-auto mt-4 pr-2">
                                <RecordsList
                                    records={records}
                                    isLoading={isLoading}
                                    selectedRecords={selectedRecords}
                                    onSelectRecord={handleSelectRecord}
                                    onEdit={handleEdit}
                                    onShow={handleShow}
                                    onDelete={handleDelete}
                                />
                            </div>
                        </main>
                    </div>
                </div>
            </div>

            {/* ==================== MODALS (LAZY LOADED) ==================== */}
            <Suspense fallback={<SkeletonLoader />}>
                {/* ✅ CREATE MODAL */}
                <CreateModal
                    isOpen={isCreateOpen}
                    onClose={() => {
                        console.log('❌ Closing create modal');
                        setIsCreateOpen(false);
                    }}
                    accounts={accounts}
                    categories={categories}
                    tags={tags}
                    templates={templates}
                    noteSuggestions={noteSuggestions}
                    onSuccess={handleCreateSuccess}
                />

                {/* ✅ EDIT MODAL */}
                {selectedRecord && (
                    <EditModal
                        isOpen={isEditOpen}
                        onClose={() => {
                            console.log('❌ Closing edit modal');
                            setIsEditOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        noteSuggestions={noteSuggestions}
                        onSuccess={handleEditSuccess}
                    />
                )}

                {/* ✅ SHOW MODAL */}
                {selectedRecord && (
                    <ShowModal
                        isOpen={isShowOpen}
                        onClose={() => {
                            console.log('❌ Closing show modal');
                            setIsShowOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                    />
                )}
            </Suspense>
        </AppLayout>
    );
}
