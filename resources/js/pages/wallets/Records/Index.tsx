// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 23.0 - ADDED: Template auto-open with preview/edit capability

import React, { useState, lazy, Suspense, useCallback, useEffect } from 'react';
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
import StatsCardSkeleton from './components/Skeletons/StatsCardSkeleton';
import SearchAndFilters from './components/Filters/SearchAndFilters';
import BulkActionToolbar from './components/Bulk/BulkActionToolbar';
import Swal from 'sweetalert2';
import { Filter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const CreateModal = lazy(() => import('./components/Modals/CreateModal'));
const EditModal = lazy(() => import('./components/Modals/EditModal'));
const ShowModal = lazy(() => import('./components/Modals/ShowModal'));
import Pagination from '@/components/ui/pagination';

interface Props {
    records: any;
    accounts: any[];
    categories: any[];
    tags: any[];
    templates?: any[];
    noteSuggestions?: string[];
    filters: any;
    exportStats?: any;
    exportHistory?: any[];
}

type ModalMode = 'show' | 'edit' | 'create' | null;

export default function Index({
    records,
    accounts,
    categories,
    tags,
    templates = [],
    noteSuggestions = [],
    filters: initialFilters,
    exportStats = null,
    exportHistory = [],
}: Props) {
    const [modalMode, setModalMode] = useState<ModalMode>(null);
    const [selectedRecord, setSelectedRecord] = useState<any>(null);
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
    const [showStatusBreakdown, setShowStatusBreakdown] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);

    // ✅ NEW: Auto-open create modal with template
    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
        const templateId = urlParams.get('template_id');
        const shouldOpenCreate = urlParams.get('open_create');

        if (templateId && shouldOpenCreate === '1') {
            // Find template from list
            const template = templates.find(t => t.id === parseInt(templateId));

            if (template) {
                setSelectedTemplate(template);
                setModalMode('create');

                // Clean URL params after opening modal
                const cleanUrl = window.location.pathname;
                window.history.replaceState({}, '', cleanUrl);

                toast.success(`Template "${template.name}" loaded! 💫`);
            }
        }
    }, []); // Run once on mount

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

    const handleOpenShow = useCallback((record: any) => {
        setSelectedRecord(record);
        setSelectedTemplate(null);
        setModalMode('show');
    }, []);

    const handleOpenEdit = useCallback((record: any) => {
        setSelectedRecord(record);
        setSelectedTemplate(null);
        setModalMode('edit');
    }, []);

    const handleOpenCreate = useCallback(() => {
        setSelectedRecord(null);
        setSelectedTemplate(null);
        setModalMode('create');
    }, []);

    const handleCloseModal = useCallback(() => {
        setModalMode(null);
        setSelectedRecord(null);
        setSelectedTemplate(null);
    }, []);

    const handleDelete = useCallback((id: number) => {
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

                const urlParams = new URLSearchParams(window.location.search);
                const currentFilters: any = {};

                [
                    'start_date', 'end_date', 'search', 'type', 'account_id', 'status',
                    'category_id', 'subcategory_id', 'tag_ids', 'payment_method',
                    'amount_min', 'amount_max', 'sort_by', 'per_page'
                ].forEach(param => {
                    const value = urlParams.get(param);
                    if (value) currentFilters[param] = value;
                });

                router.delete(route('record.destroy', id), {
                    preserveScroll: true,
                    preserveState: true,
                    data: { _filters: currentFilters },
                    onSuccess: () => {
                        toast.success('Transaction deleted successfully');
                        handleCloseModal();
                        setIsDeleting(false);
                    },
                    onError: () => {
                        toast.error('Failed to delete transaction');
                        setIsDeleting(false);
                    },
                });
            }
        });
    }, [handleCloseModal]);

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

    // ✅ SAFE: Get records array with fallback
    const getRecordsArray = () => {
        if (Array.isArray(records?.data)) {
            return records.data;
        }
        if (Array.isArray(records)) {
            return records;
        }
        return [];
    };

    const recordsData = getRecordsArray();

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

            <div className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] sm:h-[calc(100vh-5rem)] gap-3 sm:gap-4 lg:gap-6 p-3 sm:p-4 lg:p-6">

                <div className="lg:hidden flex items-center justify-between gap-2 pb-2 border-b border-gray-200 dark:border-gray-700">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setShowMobileFilters(true)}
                        className="flex items-center gap-2 h-9 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700"
                    >
                        <Filter className="h-4 w-4" />
                        <span className="text-sm font-medium">Filters</span>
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
                            className="h-9 text-sm text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
                        >
                            Clear all
                        </Button>
                    )}
                </div>

                {showMobileFilters && (
                    <div className="lg:hidden fixed inset-0 z-50 animate-in fade-in duration-200">
                        <div
                            className="absolute inset-0 bg-black/50 dark:bg-black/70 backdrop-blur-sm"
                            onClick={() => setShowMobileFilters(false)}
                        />
                        <div className="absolute left-0 top-0 h-full w-[min(85vw,320px)] bg-white dark:bg-gray-800 shadow-2xl animate-in slide-in-from-left duration-300">
                            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                <div className="flex items-center gap-2">
                                    <Filter className="h-5 w-5 text-green-600 dark:text-green-400" />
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
                                    className="h-8 w-8 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700"
                                >
                                    <X className="h-5 w-5" />
                                </Button>
                            </div>
                            <div className="h-[calc(100%-4rem)] overflow-y-auto">
                                <SearchAndFilters
                                    filters={localFilters}
                                    accounts={accounts}
                                    categories={categories}
                                    tags={tags}
                                    records={recordsData}
                                    allRecords={recordsData}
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

                <div className="hidden lg:block w-64 xl:w-80 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
                    <SearchAndFilters
                        filters={localFilters}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        records={recordsData}
                        allRecords={recordsData}
                        onFilterChange={handleFilterChange}
                        onSearchChange={handleSearchChange}
                        onClearSearch={handleClearSearch}
                        onClearFilters={clearFilters}
                    />
                </div>

                <div className="flex-1 overflow-hidden min-w-0">
                    <div className="h-full flex flex-col gap-0 sm:gap-0">

                        <PageHeader
                            title="Transactions"
                            subtitle={`${records?.total || 0} total records`}
                            totalRecords={records?.total || 0}
                            onAddClick={handleOpenCreate}
                            showAddButton={true}
                            dateRange={{
                                from: localFilters.start_date ? new Date(localFilters.start_date) : undefined,
                                to: localFilters.end_date ? new Date(localFilters.end_date) : undefined,
                            }}
                            onDateRangeChange={handleDateRangeChange}
                            filters={localFilters}
                            exportStats={exportStats}
                            exportHistory={exportHistory}
                        />

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1 sm:gap-2">
                            {recordsLoading ? (
                                <>
                                    <StatsCardSkeleton />
                                    <StatsCardSkeleton />
                                </>
                            ) : (
                                <>
                                    <StatsCards
                                        stats={stats.completed}
                                        title="Completed Transactions"
                                    />
                                    <StatusBreakdown
                                        stats={stats}
                                        isExpanded={showStatusBreakdown}
                                        onToggle={() => setShowStatusBreakdown(!showStatusBreakdown)}
                                    />
                                </>
                            )}
                        </div>

                        {selectedRecords.length > 0 && (
                            <BulkActionToolbar
                                selectedCount={selectedRecords.length}
                                totalCount={recordsData.length}
                                selectedRecords={selectedRecords}
                                allRecords={recordsData}
                                onSelectAll={handleSelectAll}
                                onClearSelection={clearSelection}
                                onBulkDelete={bulkDelete}
                                onBulkUpdateStatus={bulkUpdateStatus}
                                onBulkUpdateCategory={bulkUpdateCategory}
                                categories={categories}
                                isLoading={recordsLoading}  // ✅ ADD THIS!
                            />
                        )}

                        <div className="flex-1 overflow-hidden rounded-sm border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm flex flex-col">
                            <div className="flex-1 overflow-auto">
                                <RecordsList
                                    records={records || { data: [], total: 0 }}
                                    isLoading={filtersLoading || recordsLoading || isDeleting}
                                    selectedRecords={selectedRecords}
                                    onSelectRecord={handleSelectRecord}
                                    onEdit={handleOpenEdit}
                                    onShow={handleOpenShow}
                                    onDelete={handleDelete}
                                />
                            </div>

                            {records && records.links && (
                                <div className="border-t border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                                    <Pagination
                                        links={records.links}
                                        currentPage={records.current_page}
                                        lastPage={records.last_page}
                                        from={records.from}
                                        to={records.to}
                                        total={records.total}
                                        perPage={records.per_page}
                                    />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <Suspense fallback={null}>
                {modalMode === 'create' && (
                    <CreateModal
                        isOpen={modalMode === 'create'}
                        onClose={handleCloseModal}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        templates={templates}
                        noteSuggestions={noteSuggestions}
                        selectedTemplate={selectedTemplate}
                    />
                )}

                {modalMode === 'edit' && selectedRecord && (
                    <EditModal
                        isOpen={modalMode === 'edit'}
                        onClose={handleCloseModal}
                        record={selectedRecord}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                        noteSuggestions={noteSuggestions}
                    />
                )}

                {modalMode === 'show' && selectedRecord && (
                    <ShowModal
                        isOpen={modalMode === 'show'}
                        onClose={handleCloseModal}
                        record={selectedRecord}
                        onEdit={() => handleOpenEdit(selectedRecord)}
                        onDelete={() => handleDelete(selectedRecord.id)}
                    />
                )}
            </Suspense>
        </AppLayout>
    );
}
