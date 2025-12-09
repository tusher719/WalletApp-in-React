// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 16.0 - FIXED: StatusBreakdown props, StatsCards props

import React, { useState, useEffect, lazy, Suspense } from 'react';
import { Head } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Toaster } from 'react-hot-toast';
import { useRecords } from '../../../hooks/useRecords';
import { useFilters } from '../../../hooks/useFilters';
import StatsCards from './components/Stats/StatsCards';
import StatusBreakdown from './components/Stats/StatusBreakdown';
import PageHeader from './components/UI/PageHeader';
import RecordsList from './components/Records/RecordsList';
import SearchAndFilters from './components/Filters/SearchAndFilters';
import BulkActionToolbar from './components/Bulk/BulkActionToolbar';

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
    const [showStatusBreakdown, setShowStatusBreakdown] = useState(false); // ✅ ADDED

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

    const handleCreateWithTemplate = (template: any) => {
        setSelectedTemplate(template);
        setShowCreateModal(true);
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

    return (
        <AppLayout>
            <Head title="Transactions" />
            <Toaster position="top-right" />

            <div className="flex h-[calc(100vh-4rem)] gap-6">
                {/* Left Sidebar - Filters */}
                <div className="w-80 flex-shrink-0 overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-sm">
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
                <div className="flex-1 overflow-hidden">
                    <div className="h-full flex flex-col gap-4">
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

                        {/* Stats Cards */}
                        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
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
                                isLoading={filtersLoading || recordsLoading}
                                selectedRecords={selectedRecords}
                                onSelectRecord={handleSelectRecord}
                                onEdit={handleEdit}
                                onShow={handleView}
                                onDelete={(id: number) => {
                                    // Handle single delete
                                    console.log('Delete record:', id);
                                }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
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
