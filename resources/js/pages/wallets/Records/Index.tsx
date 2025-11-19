// resources/js/pages/wallets/Records/Index.tsx
// VERSION: 11.0 - DateRangePicker in PageHeader with LocalStorage
// LAST UPDATED: 2025-01-17
// PURPOSE: Main transactions page with date range filtering in header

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
}

// MAIN COMPONENT
export default function Index({ records, accounts = [], categories = [], tags = [], filters = {} }: Props) {
    // Modal States
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [isShowOpen, setIsShowOpen] = useState(false);
    const [selectedRecord, setSelectedRecord] = useState<Record | null>(null);

    // UI States
    const [isLoading, setIsLoading] = useState(false);
    const [showStatusDetails, setShowStatusDetails] = useState(false);

    // Filter States
    const [localFilters, setLocalFilters] = useState({
        search: filters.search || '',
        type: filters.type || '',
        account_id: filters.account_id || '',
        status: filters.status || '',
        category_id: filters.category_id || '',
        start_date: filters.start_date || '',
        end_date: filters.end_date || '',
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

    const handleFilterChange = (key: string, value: any) => {
        const newFilters = {
            ...localFilters,
            [key]: value === 'all' ? '' : value
        };
        setLocalFilters(newFilters);
        applyFilters(newFilters);
    };

    // ✅ Date Range Handler (now passed to PageHeader)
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
            type: '',
            account_id: '',
            status: '',
            category_id: '',
            start_date: '',
            end_date: '',
        };
        setLocalFilters(emptyFilters);

        // ✅ Also clear localStorage
        localStorage.removeItem('records_date_range');

        setIsLoading(true);

        router.get(route('record.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => setIsLoading(false)
        });
    };

    const applyFilters = (filters: any) => {
        setIsLoading(true);

        const cleanFilters = Object.fromEntries(
            Object.entries(filters).filter(([_, v]) => v !== '' && v !== null && v !== undefined)
        );

        router.get(route('record.index'), cleanFilters, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => setIsLoading(false)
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

            <div className="relative min-h-screen">
                {/* Animated Background */}
                <div className="pointer-events-none fixed inset-0 overflow-hidden opacity-30">
                    <div className="absolute -left-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-purple-400 mix-blend-multiply blur-3xl filter dark:bg-purple-600" />
                    <div className="animation-delay-2000 absolute -right-1/4 top-0 h-96 w-96 animate-blob rounded-full bg-pink-400 mix-blend-multiply blur-3xl filter dark:bg-pink-600" />
                    <div className="animation-delay-4000 absolute bottom-0 left-1/2 h-96 w-96 animate-blob rounded-full bg-blue-400 mix-blend-multiply blur-3xl filter dark:bg-blue-600" />
                </div>

                <div className="relative space-y-4 p-4 md:p-6">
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

                    {/* ✅ Stats Cards Component */}
                    <StatsCards records={records?.data || []} />

                    {/* ✅ Status Breakdown Component */}
                    <StatusBreakdown
                        stats={stats}
                        isExpanded={showStatusDetails}
                        onToggle={() => setShowStatusDetails(!showStatusDetails)}
                    />

                    {/* ✅ Search & Filters Component */}
                    <SearchAndFilters
                        filters={localFilters}
                        accounts={accounts}
                        categories={categories}
                        onFilterChange={handleFilterChange}
                        onSearchChange={handleSearchChange}
                        onClearSearch={handleClearSearch}
                        onClearFilters={clearFilters}
                    />

                    {/* ✅ Records List Component */}
                    <RecordsList
                        records={records}
                        isLoading={isLoading}
                        onEdit={handleEdit}
                        onShow={handleShow}
                        onDelete={handleDelete}
                    />
                </div>
            </div>

            {/* ✅ Modal Components */}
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
