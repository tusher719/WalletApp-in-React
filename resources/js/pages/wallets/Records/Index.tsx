// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 11.2 - FIXED Filter Persistence
// LAST UPDATED: 2025-01-17
// PURPOSE: Main transactions page with filter re-apply after CRUD

import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Head, router } from '@inertiajs/react';
import AppLayout from '@/layouts/app-layout';
import { Toaster } from 'react-hot-toast';
import Swal from 'sweetalert2';

// ✅ Import Modular Components
import PageHeader from './components/UI/PageHeader';
import StatsCards from './components/Stats/StatsCards';
import StatusBreakdown from './components/Stats/StatusBreakdown';
import SearchAndFilters from './components/Filters/SearchAndFilters';
import RecordsList from './components/Records/RecordsList';
import CreateModal from './components/Modals/CreateModal';
import EditModal from './components/Modals/EditModal';
import ShowModal from './components/Modals/ShowModal';

// Interfaces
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
    subcategories: any[];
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
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: any;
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
    filters?: any;
    allRecords?: Record[];
}

// MAIN COMPONENT
export default function Index({ records, accounts = [], categories = [], tags = [], filters = {}, allRecords = [] }: Props) {
    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);

    // UI States
    const [isLoading, setIsLoading] = useState(false);
    const [showStatusDetails, setShowStatusDetails] = useState(false);

    // Filter States
    const [localFilters, setLocalFilters] = useState(() => {
        // Try to load from localStorage first
        const saved = localStorage.getItem('records_filters');
        const savedFilters = saved ? JSON.parse(saved) : {};

        return {
            search: filters.search || '',
            type: Array.isArray(filters.type) ? filters.type : (filters.type ? [filters.type] : savedFilters.type || []),
            account_id: Array.isArray(filters.account_id) ? filters.account_id : (filters.account_id ? [filters.account_id] : savedFilters.account_id || []),
            status: Array.isArray(filters.status) ? filters.status : (filters.status ? [filters.status] : savedFilters.status || []),
            category_id: Array.isArray(filters.category_id) ? filters.category_id : (filters.category_id ? [filters.category_id] : savedFilters.category_id || []),
            subcategory_id: Array.isArray(filters.subcategory_id) ? filters.subcategory_id : (filters.subcategory_id ? [filters.subcategory_id] : savedFilters.subcategory_id || []),
            tag_ids: Array.isArray(filters.tag_ids) ? filters.tag_ids : (filters.tag_ids ? [filters.tag_ids] : savedFilters.tag_ids || []),
            payment_method: Array.isArray(filters.payment_method) ? filters.payment_method : (filters.payment_method ? [filters.payment_method] : savedFilters.payment_method || []),
            amount_min: filters.amount_min || savedFilters.amount_min || '',
            amount_max: filters.amount_max || savedFilters.amount_max || '',
            sort_by: filters.sort_by || savedFilters.sort_by || 'time_newest',
            start_date: filters.start_date || '',
            end_date: filters.end_date || '',
        };
    });

    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // ✅ Calculate Stats with Memoization
    const stats = useMemo(() => {
        // Safety check
        if (!records?.data || !Array.isArray(records.data)) {
            return {
                completed: { income: 0, expense: 0, net: 0 },
                pending: { income: 0, expense: 0, net: 0 },
                cancelled: { income: 0, expense: 0, net: 0 },
                total: { income: 0, expense: 0, net: 0 },
            };
        }

        const completed = records.data.filter(r => r?.status === 'completed');
        const pending = records.data.filter(r => r?.status === 'pending');
        const cancelled = records.data.filter(r => r?.status === 'cancelled');

        const calculate = (items: Record[]) => {
            const income = items
                .filter(r => r?.type === 'income')
                .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

            const expense = items
                .filter(r => r?.type === 'expense')
                .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

            return { income, expense, net: income - expense };
        };

        return {
            completed: calculate(completed),
            pending: calculate(pending),
            cancelled: calculate(cancelled),
            total: calculate(records.data),
        };
    }, [records]);

    // ✅ NEW: Re-apply filters when records update (after add/edit/delete)
    useEffect(() => {
        // Check if we have active filters
        const hasActiveFilters =
            localFilters.type.length > 0 ||
            localFilters.status.length > 0 ||
            localFilters.account_id.length > 0 ||
            localFilters.category_id.length > 0 ||
            localFilters.subcategory_id.length > 0 ||
            localFilters.tag_ids.length > 0 ||
            localFilters.start_date ||
            localFilters.end_date;

        // If filters exist, check if URL has them
        if (hasActiveFilters) {
            const urlParams = new URLSearchParams(window.location.search);
            const hasUrlFilters =
                urlParams.has('type') ||
                urlParams.has('status') ||
                urlParams.has('account_id') ||
                urlParams.has('category_id') ||
                urlParams.has('start_date');

            // If URL doesn't have filters but localStorage does, re-apply
            if (!hasUrlFilters) {
                console.log('🔄 Re-applying filters after page update');
                // Small delay to ensure backend update is complete
                setTimeout(() => {
                    applyFilters(localFilters);
                }, 100);
            }
        }
    }, [records.data.length]); // Re-run when records count changes

    // ✅ Filter Handlers
    const handleSearchChange = (value: string) => {
        setLocalFilters(prev => ({ ...prev, search: value }));

        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        searchTimeoutRef.current = setTimeout(() => {
            applyFilters({ ...localFilters, search: value });
        }, 500);
    };

    const handleClearSearch = () => {
        setLocalFilters(prev => ({ ...prev, search: '' }));
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        applyFilters({ ...localFilters, search: '' });
    };

    // ✅ handleFilterChange with batch update support
    const handleFilterChange = (key: string, value: any) => {
        console.log('🔄 handleFilterChange called:', {
            key,
            value,
            type: typeof value,
            isArray: Array.isArray(value),
            isBatchUpdate: key === 'category_subcategory_batch'
        });

        let newFilters;

        // ✅ Handle batch update for category & subcategory
        if (key === 'category_subcategory_batch' && typeof value === 'object') {
            console.log('🔄 Batch update detected, merging filters');
            newFilters = {
                ...localFilters,
                ...value
            };
        } else {
            // Normal single field update
            newFilters = {
                ...localFilters,
                [key]: value
            };
        }

        console.log('🔄 New filters state:', newFilters);

        // Save to localStorage
        if (key === 'category_id' || (key === 'category_subcategory_batch' && value.category_id)) {
            const saved = localStorage.getItem('records_filters');
            const savedFilters = saved ? JSON.parse(saved) : {};
            savedFilters.category_id = key === 'category_subcategory_batch' ? value.category_id : value;
            savedFilters.subcategory_id = key === 'category_subcategory_batch' ? value.subcategory_id : savedFilters.subcategory_id;
            localStorage.setItem('records_filters', JSON.stringify(savedFilters));
        }

        setLocalFilters(newFilters);

        // Apply filters immediately
        applyFilters(newFilters);
    };

    // ✅ Date Range Handler
    const handleDateRangeChange = (range: {
        from: Date | undefined;
        to: Date | undefined;
        start_date: string;
        end_date: string;
        preset?: string;
    }) => {
        const newFilters = {
            ...localFilters,
            start_date: range.start_date,
            end_date: range.end_date,
        };
        setLocalFilters(newFilters);
        applyFilters(newFilters);
    };

    const clearFilters = () => {
        const emptyFilters = {
            search: '',
            type: [],
            account_id: [],
            status: [],
            category_id: [],
            subcategory_id: [],
            tag_ids: [],
            payment_method: [],
            amount_min: '',
            amount_max: '',
            sort_by: 'time_newest',
            start_date: '',
            end_date: '',
        };
        setLocalFilters(emptyFilters);

        // Clear localStorage
        localStorage.removeItem('records_date_range');
        localStorage.removeItem('records_filters');

        setIsLoading(true);

        router.get(route('record.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => setIsLoading(false)
        });
    };

    // ✅ applyFilters with detailed logging
    const applyFilters = (filters: any) => {
        console.log('🚀 applyFilters called with:', filters);

        setIsLoading(true);

        // Clean empty values
        const cleanFilters = Object.fromEntries(
            Object.entries(filters).filter(([key, value]) => {
                if (value === '' || value === null || value === undefined) return false;
                if (Array.isArray(value) && value.length === 0) return false;
                return true;
            })
        );

        console.log('✅ Clean filters (after removing empty):', cleanFilters);

        // Convert arrays to comma-separated strings for URL
        const urlFilters: any = {};
        Object.entries(cleanFilters).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                urlFilters[key] = value.map(String).join(',');
            } else {
                urlFilters[key] = value;
            }
        });

        console.log('🌐 URL filters (ready for backend):', urlFilters);
        console.log('🌐 Final URL params:', new URLSearchParams(urlFilters).toString());

        router.get(route('record.index'), urlFilters, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => {
                console.log('✅ Request finished');
                setIsLoading(false);
            }
        });
    };

    // ✅ Record Handlers
    const handleEdit = (record: Record) => {
        setSelectedRecord(record);
        setIsEditOpen(true);
    };

    const handleShow = (record: Record) => {
        setSelectedRecord(record);
        setIsShowOpen(true);
    };

    const handleDelete = (id: number) => {
        Swal.fire({
            title: 'Delete Transaction?',
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete it!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('record.destroy', id), {
                    preserveScroll: true,
                    only: ['records'],
                    onSuccess: () => {
                        Swal.fire('Deleted!', 'Transaction has been deleted.', 'success');
                    },
                });
            }
        });
    };

    // Cleanup
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) {
                clearTimeout(searchTimeoutRef.current);
            }
        };
    }, []);

    return (
        <AppLayout breadcrumbs={[{ title: 'Transactions', href: '/wallets/records' }]}>
            <Head title="Transactions" />
            <Toaster position="top-right" />

            <div className="relative h-screen overflow-hidden">
                {/* Animated Background */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-30">
                    <div className="absolute -left-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-purple-400 mix-blend-multiply blur-3xl filter dark:bg-purple-600" />
                    <div className="animation-delay-2000 absolute -right-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-pink-400 mix-blend-multiply blur-3xl filter dark:bg-pink-600" />
                    <div className="animation-delay-4000 absolute bottom-0 left-1/2 h-96 w-96 animate-blob rounded-full bg-blue-400 mix-blend-multiply blur-3xl filter dark:bg-blue-600" />
                </div>

                <div className="relative p-2 md:p-6 h-full flex flex-col">
                    {/* ✅ Page Header with DateRangePicker */}
                    <PageHeader
                        title="Transactions"
                        totalRecords={records?.total || 0}
                        onAddClick={() => setIsCreateOpen(true)}
                        dateRange={{
                            from: localFilters.start_date ? new Date(localFilters.start_date) : undefined,
                            to: localFilters.end_date ? new Date(localFilters.end_date) : undefined,
                        }}
                        onDateRangeChange={handleDateRangeChange}
                    />

                    {/* ✅ GRID LAYOUT: Left Sidebar + Main Content */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-3 overflow-auto">
                        {/* LEFT SIDEBAR */}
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
                                        allRecords={allRecords.length > 0 ? allRecords : records?.data || []}
                                        onFilterChange={handleFilterChange}
                                        onSearchChange={handleSearchChange}
                                        onClearSearch={handleClearSearch}
                                        onClearFilters={clearFilters}
                                    />
                                </div>
                            </div>
                        </aside>

                        {/* RIGHT CONTENT AREA */}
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
                                    onEdit={handleEdit}
                                    onShow={handleShow}
                                    onDelete={handleDelete}
                                />
                            </div>
                        </main>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <CreateModal
                isOpen={isCreateOpen}
                onClose={() => setIsCreateOpen(false)}
                accounts={accounts}
                categories={categories}
                tags={tags}
            />

            {selectedRecord && (
                <>
                    <EditModal
                        isOpen={isEditOpen}
                        onClose={() => {
                            setIsEditOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                        accounts={accounts}
                        categories={categories}
                        tags={tags}
                    />

                    <ShowModal
                        isOpen={isShowOpen}
                        onClose={() => {
                            setIsShowOpen(false);
                            setSelectedRecord(null);
                        }}
                        record={selectedRecord}
                    />
                </>
            )}
        </AppLayout>
    );
}
