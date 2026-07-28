// resources/js/pages/wallets/transactions/Index.tsx
// VERSION: 4.0 - MEDIUM FIX: Debounce logic improved + Optimized
// LAST UPDATED: 2025-01-14
// CHANGES:
// - Fixed debounce search logic - no unnecessary initial requests
// - Added proper cleanup for event listeners
// - Optimized filter handlers with single reusable function

import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { History, Plus, Search, X, Filter, Calendar } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import TransactionCard from './TransactionCard';
import StatsHeader from './StatsHeader';
import TransactionCreateModal from './TransactionCreateModal';
import TransactionEditModal from './TransactionEditModal';
import TransactionShowModal from './TransactionShowModal';
import HistoryModal from './HistoryListModal';

const breadcrumbs = [{ title: 'Transactions', href: '/transactions' }];

const toastMixin = Swal.mixin({
    toast: true,
    position: 'top-right',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
});

interface Color {
    id: number;
    color_name: string;
    color_code: string;
}

interface TransactionHistory {
    id: number;
    type: 'income' | 'expense' | 'gift';
    amount: string;
    payment_method: string;
    status: 'pending' | 'completed' | 'failed';
}

interface Transaction {
    id: number;
    name: string;
    icon: string | null;
    color_id: string | null; // ✅ Now hex code string
    status: 'active' | 'inactive';
    target_amount: string | null;
    saved_amount: string | null;
    target_date: string | null;
    current_date: string | null;
    note: string | null;
    histories: TransactionHistory[];
}

interface Props {
    transactions: {
        data: Transaction[];
        current_page: number;
        last_page: number;
    };
    recentColors?: string[]; // ✅ Optional recent colors for picker
    filters: {
        search: string;
        filter: 'all' | 'active' | 'inactive';
        dateFilter: string;
    };
    flash?: {
        success?: string;
        error?: string;
    };
}

export default function TransactionIndex({ transactions, colors, filters, flash }: Props) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedTransactionForHistory, setSelectedTransactionForHistory] = useState<number | null>(null);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);

    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.filter || 'all');
    const [dateFilter, setDateFilter] = useState(filters.dateFilter || 'all');

    const [allTransactions, setAllTransactions] = useState<Transaction[]>(transactions.data);
    const [page, setPage] = useState(transactions.current_page);
    const [lastPage, setLastPage] = useState(transactions.last_page);
    const [isLoading, setIsLoading] = useState(false);

    const loaderRef = useRef<HTMLDivElement>(null);
    const hasMore = page < lastPage;

    // ✅ MEDIUM FIX: Improved load more function
    const loadMore = () => {
        if (isLoading || !hasMore) return;

        setIsLoading(true);
        const nextPage = page + 1;

        router.get(
            route('transactions.index'),
            {
                page: nextPage,
                search: searchTerm,
                filter: statusFilter,
                date_filter: dateFilter
            },
            {
                preserveScroll: true,
                preserveState: true,
                replace: true,
                only: ['transactions'],
                onSuccess: (res) => {
                    const newData = (res.props as any).transactions.data;
                    setAllTransactions((prev) => [...prev, ...newData]);
                    setPage((res.props as any).transactions.current_page);
                    setLastPage((res.props as any).transactions.last_page);
                    setIsLoading(false);
                },
                onError: () => {
                    setIsLoading(false);
                },
            }
        );
    };

    // ✅ MEDIUM FIX: Proper scroll listener with cleanup
    useEffect(() => {
        const handleScroll = () => {
            const scrollHeight = document.documentElement.scrollHeight;
            const scrollTop = document.documentElement.scrollTop;
            const clientHeight = document.documentElement.clientHeight;

            if (scrollTop + clientHeight >= scrollHeight - 200 && hasMore && !isLoading) {
                loadMore();
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [page, lastPage, isLoading, hasMore, searchTerm, statusFilter, dateFilter]);

    // Flash Message
    useEffect(() => {
        if (flash?.success) {
            toastMixin.fire({ icon: 'success', title: flash.success });
        } else if (flash?.error) {
            toastMixin.fire({ icon: 'error', title: flash.error });
        }
    }, [flash]);

    // ✅ CRITICAL FIX: Improved debounced search - no unnecessary initial requests
    useEffect(() => {
        // Skip if searchTerm hasn't actually changed from initial value
        if (searchTerm === filters.search) return;

        const timer = setTimeout(() => {
            setAllTransactions([]);
            setPage(1);
            router.get(
                route('transactions.index'),
                { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: (res) => {
                        setAllTransactions((res.props as any).transactions.data);
                        setPage((res.props as any).transactions.current_page);
                        setLastPage((res.props as any).transactions.last_page);
                    }
                }
            );
        }, 500);

        return () => clearTimeout(timer);
    }, [searchTerm]);

    // ✅ MEDIUM FIX: Reusable filter handler to reduce duplication
    const handleFilterChange = (type: 'status' | 'date', value: string) => {
        if (type === 'status') setStatusFilter(value as 'all' | 'active' | 'inactive');
        if (type === 'date') setDateFilter(value);

        setAllTransactions([]);
        setPage(1);

        router.get(
            route('transactions.index'),
            {
                search: searchTerm,
                filter: type === 'status' ? value : statusFilter,
                date_filter: type === 'date' ? value : dateFilter,
            },
            {
                preserveState: true,
                onSuccess: (res) => {
                    setAllTransactions((res.props as any).transactions.data);
                    setPage((res.props as any).transactions.current_page);
                    setLastPage((res.props as any).transactions.last_page);
                }
            }
        );
    };

    // Clear search
    const handleClearSearch = () => {
        setSearchTerm('');
        setAllTransactions([]);
        setPage(1);
        router.get(
            route('transactions.index'),
            { search: '', filter: statusFilter, date_filter: dateFilter },
            {
                preserveState: true,
                onSuccess: (res) => {
                    setAllTransactions((res.props as any).transactions.data);
                    setPage((res.props as any).transactions.current_page);
                    setLastPage((res.props as any).transactions.last_page);
                }
            }
        );
    };

    // Delete handler
    const handleDelete = (transaction: Transaction) => {
        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            html: `Delete transaction <strong>"${transaction.name}"</strong>?`,
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'Yes, delete!',
            background: '#1f2937',
            color: '#fff',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('transactions.destroy', transaction.id), {
                    preserveScroll: true,
                    onSuccess: () => {
                        setAllTransactions((prev) => prev.filter((t) => t.id !== transaction.id));
                        toastMixin.fire({ icon: 'success', title: 'Transaction deleted successfully' });
                    },
                });
            }
        });
    };

    // Handle history from card
    const handleShowHistory = (transaction: Transaction) => {
        setSelectedTransactionForHistory(transaction.id);
        setShowHistoryModal(true);
    };

    // Stats calculation
    const { totalIncome, totalExpense, totalSavings } = useMemo(() => {
        let income = 0;
        let expense = 0;

        allTransactions.forEach((t) => {
            t.histories?.forEach((h) => {
                if (h.type === 'income' && h.status === 'completed') income += parseFloat(h.amount || '0');
                if (h.type === 'expense' && h.status === 'completed') expense += parseFloat(h.amount || '0');
            });
        });

        return { totalIncome: income, totalExpense: expense, totalSavings: income - expense };
    }, [allTransactions]);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />

            <div className="min-h-screen bg-neutral-500 p-4 sm:p-6">
                <div className="mx-auto max-w-[1600px] space-y-4">
                    {/* Header */}
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-white sm:text-3xl">Transactions</h1>
                            <p className="text-xs text-neutral-400 sm:text-sm">
                                Showing {allTransactions.length} {hasMore ? '+' : ''} transactions
                            </p>
                        </div>

                        <div className="flex flex-wrap gap-2">
                            <Button
                                onClick={() => setShowHistoryModal(true)}
                                size="sm"
                                variant="outline"
                                className="h-9 gap-2 border-purple-500/30 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20"
                            >
                                <History className="h-4 w-4" />
                                <span className="hidden sm:inline">History</span>
                            </Button>
                            <Button
                                onClick={() => setShowCreateModal(true)}
                                size="sm"
                                className="h-9 gap-2 bg-blue-600 hover:bg-blue-700"
                            >
                                <Plus className="h-4 w-4" />
                                New Transaction
                            </Button>
                        </div>
                    </div>

                    {/* Modern Search & Filters */}
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                        {/* Search Bar with X */}
                        <div className="relative flex-1 sm:max-w-xs">
                            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
                            <Input
                                placeholder="Search..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="h-9 border-neutral-700 bg-neutral-800/50 pl-10 pr-10 text-sm text-white placeholder:text-neutral-500"
                            />
                            {searchTerm && (
                                <button
                                    onClick={handleClearSearch}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-neutral-400 transition-colors hover:bg-neutral-700 hover:text-white"
                                >
                                    <X className="h-3.5 w-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Status Filters */}
                        <div className="flex gap-2">
                            <Button
                                variant={statusFilter === 'all' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => handleFilterChange('status', 'all')}
                                className={`h-9 ${statusFilter === 'all' ? 'bg-neutral-700' : 'border-neutral-700'}`}
                            >
                                <Filter className="mr-1 h-3 w-3" />
                                All
                            </Button>
                            <Button
                                variant={statusFilter === 'active' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => handleFilterChange('status', 'active')}
                                className={`h-9 ${statusFilter === 'active' ? 'bg-green-500/20 text-green-400' : 'border-neutral-700'}`}
                            >
                                Active
                            </Button>
                            <Button
                                variant={statusFilter === 'inactive' ? 'default' : 'outline'}
                                size="sm"
                                onClick={() => handleFilterChange('status', 'inactive')}
                                className={`h-9 ${statusFilter === 'inactive' ? 'bg-red-500/20 text-red-400' : 'border-neutral-700'}`}
                            >
                                Inactive
                            </Button>
                        </div>

                        {/* Date Filter */}
                        <Select value={dateFilter} onValueChange={(value) => handleFilterChange('date', value)}>
                            <SelectTrigger className="h-9 w-full border-neutral-700 bg-neutral-800/50 text-white sm:w-[140px]">
                                <Calendar className="mr-2 h-3.5 w-3.5" />
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="border-neutral-700 bg-neutral-800 text-white">
                                <SelectItem value="all">All Time</SelectItem>
                                <SelectItem value="today">Today</SelectItem>
                                <SelectItem value="this_week">This Week</SelectItem>
                                <SelectItem value="this_month">This Month</SelectItem>
                                <SelectItem value="this_year">This Year</SelectItem>
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Stats */}
                    <StatsHeader totalIncome={totalIncome} totalExpense={totalExpense} totalSavings={totalSavings} />

                    {/* Cards Grid */}
                    {allTransactions.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                            {allTransactions.map((transaction, index) => (
                                <TransactionCard
                                    key={transaction.id}
                                    transaction={transaction}
                                    onView={(t) => setViewingTransaction(t)}
                                    onEdit={(t) => setEditingTransaction(t)}
                                    onDelete={handleDelete}
                                    onHistory={handleShowHistory}
                                    index={index}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-xl border-2 border-dashed border-neutral-700 bg-neutral-800/50 p-12 text-center">
                            <h3 className="text-lg font-semibold text-white">No transactions yet</h3>
                            <p className="mt-1 text-sm text-neutral-400">Create your first transaction</p>
                            <button
                                onClick={() => setShowCreateModal(true)}
                                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                            >
                                <Plus className="h-4 w-4" />
                                Create Transaction
                            </button>
                        </div>
                    )}

                    {/* Loader */}
                    <div ref={loaderRef} className="w-full py-4 text-center">
                        {isLoading && (
                            <div className="flex items-center justify-center gap-2 text-neutral-400">
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
                                <span className="text-sm">Loading...</span>
                            </div>
                        )}
                        {!hasMore && allTransactions.length > 0 && (
                            <div className="text-sm text-neutral-600">No more transactions</div>
                        )}
                    </div>
                </div>
            </div>

            {/* Modals */}
            {showCreateModal && (
                <TransactionCreateModal isOpen={showCreateModal} onClose={() => setShowCreateModal(false)} colors={colors} />
            )}
            {editingTransaction && (
                <TransactionEditModal transaction={editingTransaction} onClose={() => setEditingTransaction(null)} colors={colors} />
            )}
            {viewingTransaction && (
                <TransactionShowModal
                    transaction={viewingTransaction}
                    onClose={() => setViewingTransaction(null)}
                    onEdit={(t) => {
                        setViewingTransaction(null);
                        setEditingTransaction(t);
                    }}
                />
            )}
            {showHistoryModal && (
                <HistoryModal
                    isOpen={showHistoryModal}
                    onClose={() => {
                        setShowHistoryModal(false);
                        setSelectedTransactionForHistory(null);
                    }}
                    transactions={allTransactions}
                    selectedTransactionId={selectedTransactionForHistory}
                />
            )}
        </AppLayout>
    );
}
