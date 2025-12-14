// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 18.0 - Full Responsive + Dark Mode + Mobile Filter Sidebar

import React, { useState, lazy, Suspense } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';
import { useRecords } from '../../../hooks/useRecords';
import { useFilters } from '../../../hooks/useFilters';
import StatsCards from './components/Stats/StatsCards';
import StatusBreakdown from './components/Stats/StatusBreakdown';
import PageHeader from './components/UI/PageHeader';
import RecordsList from './components/Records/RecordsList';
import SearchAndFilters from './components/Filters/SearchAndFilters';
import BulkActionToolbar from './components/Bulk/BulkActionToolbar';
import Swal from 'sweetalert2';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CreateModal = lazy(() => import('./components/Modals/CreateModal'));
const EditModal = lazy(() => import('./components/Modals/EditModal'));
const ShowModal = lazy(() => import('./components/Modals/ShowModal'));

interface Props {
    records: any;
    accounts: any[];
    categories: any[];
    tags: any[];
    templates?: any[];
    noteSuggestions?: string[];
    filters: any;
}

export default function Index({
    records,
    accounts,
    categories,
    tags,
    templates = [],
    noteSuggestions = [],
    filters: initialFilters
}: Props) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [showViewModal, setShowViewModal] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<any>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
    const [showStatusBreakdown, setShowStatusBreakdown] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    const {
        stats,
        selectedRecords,
        isLoading: recordsLoading,
        handleSelectAll,
        handleSelectRecord,
        clearSelection,
        bulkDelete,
        bulkUpdateStatus,
        bulkUpdateCategory
    } = useRecords({ initialRecords: records, initialFilters });

    const {
        localFilters,
        isLoading: filtersLoading,
        handleSearchChange,
        handleClearSearch,
        handleFilterChange,
        handleDateRangeChange,
        clearFilters
    } = useFilters(initialFilters);

    const handleView = (record: any) => {
        setSelectedRecord(record);
        setShowViewModal(true);
    };

    const handleEdit = (record: any) => {
        setSelectedRecord(record);
        setShowEditModal(true);
    };

    const handleCloseCreateModal = () => {
        setShowCreateModal(false);
        setSelectedTemplate(null);
    };

    const handleCloseEditModal = () => {
        setShowEditModal(false);
        setSelectedRecord(null);
    };

    const handleCloseViewModal = () => {
        setShowViewModal(false);
        setSelectedRecord(null);
    };

    const handleDelete = (id: number) => {
        const isDark = document.documentElement.classList.contains('dark');

        Swal.fire({
            title: 'Delete Transaction?',
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
            background: isDark ? '#1f2937' : '#ffffff',
            color: isDark ? '#f3f4f6' : '#1f2937',
        }).then((result) => {
            if (result.isConfirmed) {
                setIsDeleting(true);
                router.delete(route('record.destroy', id), {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        toast.success('Transaction deleted successfully');
                        setIsDeleting(false);
                    },
                    onError: () => {
                        toast.error('Failed to delete transaction');
                        setIsDeleting(false);
                    },
                });
            }
        });
    };

    // Count active filters
    const activeFilterCount = [
        localFilters.type?.length || 0,
        localFilters.status?.length || 0,
        localFilters.account_id?.length || 0,
        localFilters.category_id?.length || 0,
        localFilters.subcategory_id?.length || 0,
        localFilters.tag_ids?.length || 0,
        localFilters.payment_method?.length || 0,
        localFilters.amount_min ? 1 : 0,
        localFilters.amount_max ? 1 : 0,
    ].reduce((a, b) => a + b, 0);

    return (
        <AppLayout>
            <Head title="Transactions" />
            <Toaster
                position="top-right"
                toastOptions={{
                    className: 'dark:bg-gray-800 dark:text-white',
                    style: {
                        background: 'var(--background)',
                        color: 'var(--foreground)',
                    },
                }}
            />

            {/* Main Container - Responsive */}
            <div className="flex flex-col lg:flex-row h-[calc(100vh-5rem)] gap-4 lg:gap-6 p-4 lg:p-0">

                {/* Mobile Filter Button - Only on mobile/tablet */}
                <div className="lg:hidden flex items-center justify-between gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowMobileFilters(true)}
                        className="flex items-center gap-2 bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm"
                    >
                        <Filter className="h-4 w-4" />
                        <span>Filters</span>
                        {activeFilterCount > 0 && (
                            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-xs font-bold text-white">
                                {activeFilterCount}
                            </span>
                        )}
                    </Button>

                    {activeFilterCount > 0 && (
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={clearFilters}
                            className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            Clear all
                        </Button>
                    )}
                </div>

                {/* Mobile Filter Sidebar - Slide in from left */}
                {showMobileFilters && (
                    <div className="lg:hidden fixed inset-0 z-50">
                        {/* Backdrop */}
                        <div
                            className="absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
                            onClick={() => setShowMobileFilters(false)}
                        />

                        {/* Sidebar */}
                        <div className="absolute left-0 top-0 h-full w-80 max-w-[85vw] bg-white dark:bg-gray-800 shadow-2xl transform transition-transform animate-slide-in-left">
                            {/* Header */}
                            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                <div className="flex items-center gap-2">
                                    <Filter className="h-5 w-5 text-green-500" />
                                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">Filters</h2>
                                    {activeFilterCount > 0 && (
                                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-green-500 text-xs font-bold text-white">
                                            {activeFilterCount}
                                        </span>
                                    )}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => setShowMobileFilters(false)}
                                    className="h-8 w-8 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>

                            {/* Filter Content */}
                            <div className="h-[calc(100%-4rem)] overflow-hidden">
                                <SearchAndFilters
                                    filters={localFilters}
                                    accounts={accounts}
                                    categories={categories}
                                    tags={tags}
                                    records={records?.data || []}
                                    onFilterChange={handleFilterChange}
                                    onSearchChange={handleSearchChange}
                                    onClearSearch={handleClearSearch}
                                    onClearFilters={() => {
                                        clearFilters();
                                        setShowMobileFilters(false);
                                    }}
                                />
                            </div>
                        </div>
                    </div>
                )}

                {/* Desktop Filter Sidebar - Hidden on mobile */}
                <div className="hidden lg:block w-80 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                    <SearchAndFilters
                        filters={localFilters}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        records={records?.data || []}
                        onFilterChange={handleFilterChange}
                        onSearchChange={handleSearchChange}
                        onClearSearch={handleClearSearch}
                        onClearFilters={clearFilters}
                    />
                </div>

                {/* Main Content */}
                <div className="flex-1 overflow-hidden min-w-0">
                    <div className="h-full flex flex-col gap-3 lg:gap-4">
                        {/* Header */}
                        <PageHeader
                            title="Transactions"
                            subtitle={`${records?.total || 0} total records`}
                            totalRecords={records?.total || 0}
                            onAddClick={() => setShowCreateModal(true)}
                            showAddButton={true}
                            dateRange={{
                                from: localFilters.start_date ? new Date(localFilters.start_date) : undefined,
                                to: localFilters.end_date ? new Date(localFilters.end_date) : undefined,
                            }}
                            onDateRangeChange={handleDateRangeChange}
                            filters={localFilters}
                        />

                        {/* Stats Cards - Responsive Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:gap-4">
                            <StatsCards
                                stats={stats.completed}
                                title="Completed Transactions"
                            />
                            <StatusBreakdown
                                stats={stats}
                                isExpanded={showStatusBreakdown}
                                onToggle={() => setShowStatusBreakdown(!showStatusBreakdown)}
                            />
                        </div>

                        {/* Bulk Actions Toolbar */}
                        {selectedRecords.length > 0 && (
                            <BulkActionToolbar
                                selectedCount={selectedRecords.length}
                                totalCount={records?.data?.length || 0}
                                onSelectAll={handleSelectAll}
                                onClearSelection={clearSelection}
                                onBulkDelete={bulkDelete}
                                onBulkUpdateStatus={bulkUpdateStatus}
                                onBulkUpdateCategory={bulkUpdateCategory}
                                categories={categories}
                                isLoading={recordsLoading}
                            />
                        )}

                        {/* Records List */}
                        <div className="flex-1 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                            <RecordsList
                                records={records || { data: [], total: 0 }}
                                isLoading={filtersLoading || recordsLoading || isDeleting}
                                selectedRecords={selectedRecords}
                                onSelectRecord={handleSelectRecord}
                                onEdit={handleEdit}
                                onShow={handleView}
                                onDelete={handleDelete}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals - Lazy loaded */}
            <Suspense fallback={null}>
                {showCreateModal && (
                    <CreateModal
                        isOpen={showCreateModal}
                        onClose={handleCloseCreateModal}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        templates={templates}
                        noteSuggestions={noteSuggestions}
                        selectedTemplate={selectedTemplate}
                    />
                )}

                {showEditModal && selectedRecord && (
                    <EditModal
                        isOpen={showEditModal}
                        onClose={handleCloseEditModal}
                        record={selectedRecord}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        noteSuggestions={noteSuggestions}
                    />
                )}

                {showViewModal && selectedRecord && (
                    <ShowModal
                        isOpen={showViewModal}
                        onClose={handleCloseViewModal}
                        record={selectedRecord}
                        onEdit={() => {
                            setShowViewModal(false);
                            setShowEditModal(true);
                        }}
                    />
                )}
            </Suspense>
        </AppLayout>
    );
}
