import './transactions.css';
import AppLayout from '@/layouts/app-layout';
import { Head, router } from '@inertiajs/react';
import { History, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CollectionDropdown, WalletCollectionHeader } from '../WalletCollection';
import TransactionCard from './TransactionCard';
import StatsHeader from './StatsHeader';
import TransactionCreateModal from './TransactionCreateModal';
import TransactionEditModal from './TransactionEditModal';
import TransactionShowModal from './TransactionShowModal';
import HistoryModal from './HistoryListModal';
import { Transaction } from './types';

const breadcrumbs = [{ title: 'Transactions', href: '/transactions' }];
const toastMixin = Swal.mixin({ toast: true, position: 'top-right', showConfirmButton: false, timer: 3000, timerProgressBar: true });
type StatusFilter = 'all' | 'active' | 'inactive';
interface Props {
    transactions: { data: Transaction[]; current_page: number; last_page: number; total: number };
    colors?: any;
    filters: { search: string; filter: StatusFilter; dateFilter: string; sort: string };
    summary: { income: number; expense: number; savings: number };
    flash?: { success?: string; error?: string };
}

const dateOptions = [
    ['all', 'All time'], ['today', 'Today'], ['yesterday', 'Yesterday'],
    ['this_week', 'This week'], ['last_week', 'Last week'],
    ['this_month', 'This month'], ['last_month', 'Last month'],
    ['this_year', 'This year'], ['last_year', 'Last year'],
];

export default function TransactionIndex({ transactions, colors, filters, summary, flash }: Props) {
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [showHistoryModal, setShowHistoryModal] = useState(false);
    const [selectedTransactionForHistory, setSelectedTransactionForHistory] = useState<number | null>(null);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [viewingTransaction, setViewingTransaction] = useState<Transaction | null>(null);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState<StatusFilter>(filters.filter || 'all');
    const [dateFilter, setDateFilter] = useState(filters.dateFilter || 'all');
    const [sort, setSort] = useState(filters.sort || 'default');
    const [items, setItems] = useState(transactions.data);
    const [page, setPage] = useState(transactions.current_page);
    const [lastPage, setLastPage] = useState(transactions.last_page);
    const [filtering, setFiltering] = useState(false);
    const [loadingMore, setLoadingMore] = useState(false);
    const appendPage = useRef(false);
    const initialFilters = useRef(JSON.stringify([filters.search || '', filters.filter || 'all', filters.dateFilter || 'all', filters.sort || 'default']));

    // Restore filter controls when navigating through browser history.
    useEffect(() => {
        initialFilters.current = JSON.stringify([filters.search || '', filters.filter || 'all', filters.dateFilter || 'all', filters.sort || 'default']);
        setSearchTerm(filters.search || '');
        setStatusFilter(filters.filter || 'all');
        setDateFilter(filters.dateFilter || 'all');
        setSort(filters.sort || 'default');
    }, [filters.search, filters.filter, filters.dateFilter, filters.sort]);

    // Apply server responses consistently, including redirects after create/edit/delete.
    useEffect(() => {
        const append = appendPage.current && transactions.current_page > 1;
        setItems(previous => append
            ? [...previous, ...transactions.data.filter(item => !previous.some(existing => existing.id === item.id))]
            : transactions.data);
        setPage(transactions.current_page);
        setLastPage(transactions.last_page);
        appendPage.current = false;
    }, [transactions]);

    useEffect(() => {
        if (flash?.success) toastMixin.fire({ icon: 'success', title: flash.success });
        else if (flash?.error) toastMixin.fire({ icon: 'error', title: flash.error });
    }, [flash]);

    useEffect(() => {
        const key = JSON.stringify([searchTerm, statusFilter, dateFilter, sort]);
        if (key === initialFilters.current) {
            setFiltering(false);
            return;
        }
        setFiltering(true);
        let cancel: { cancel: () => void } | undefined;
        const timer = window.setTimeout(() => {
            appendPage.current = false;
            router.get(route('transactions.index'), {
                search: searchTerm, filter: statusFilter, date_filter: dateFilter, sort,
            }, {
                preserveState: true, preserveScroll: true, replace: true,
                onCancelToken: token => { cancel = token; },
                onSuccess: () => { initialFilters.current = key; },
                onFinish: () => setFiltering(false),
            });
        }, 300);
        return () => { window.clearTimeout(timer); cancel?.cancel(); };
    }, [searchTerm, statusFilter, dateFilter, sort]);

    const loadMore = () => {
        if (loadingMore || filtering || page >= lastPage) return;
        appendPage.current = true;
        setLoadingMore(true);
        router.get(route('transactions.index'), {
            page: page + 1, search: searchTerm, filter: statusFilter, date_filter: dateFilter, sort,
        }, {
            preserveState: true, preserveScroll: true, replace: true,
            onError: () => { appendPage.current = false; },
            onCancel: () => { appendPage.current = false; },
            onFinish: () => setLoadingMore(false),
        });
    };

    const resetFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setDateFilter('all');
        setSort('default');
    };
    const hasFilters = Boolean(searchTerm || statusFilter !== 'all' || dateFilter !== 'all' || sort !== 'default');

    // Delete handler
    const handleDelete = (transaction: Transaction) => {
        Swal.fire({
            icon: 'warning',
            title: 'Are you sure?',
            text: `Delete transaction "${transaction.name}"?`,
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            confirmButtonText: 'Yes, delete!',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('transactions.destroy', transaction.id), {
                    preserveScroll: true,
                    onSuccess: () => {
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

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />
            <div data-transactions-page>
                <div className="mx-auto max-w-[1600px] space-y-5">
                    <WalletCollectionHeader title="Transactions" description="Manage your savings goals and transaction history."
                        createLabel="New Transaction" onCreate={() => setShowCreateModal(true)}
                        actions={<Button variant="outline" className="h-10" onClick={() => setShowHistoryModal(true)}><History /> History</Button>} />

                    <section aria-label="Transaction summary" className="space-y-2">
                        <h2 className="text-sm font-semibold text-foreground">Filtered summary</h2>
                        <StatsHeader totalIncome={summary.income} totalExpense={summary.expense} totalSavings={summary.savings} />
                        <p className="text-xs text-muted-foreground">Completed histories across all matching goals.</p>
                    </section>

                    <section aria-label="Transaction filters" className="space-y-3 rounded-xl border border-neutral-200 bg-white p-3 dark:border-border dark:bg-popover">
                        <div className="grid grid-cols-2 gap-2 [&>button]:w-full sm:flex sm:flex-wrap sm:[&>button]:w-auto">
                            <label className="relative col-span-2 min-w-0 sm:min-w-48 sm:flex-1">
                                <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400" />
                                <Input aria-label="Search transactions" placeholder="Search transactions..." value={searchTerm}
                                    onChange={event => setSearchTerm(event.target.value)}
                                    className="h-10 bg-white pl-9 pr-9 dark:bg-secondary" />
                                {searchTerm && <button type="button" aria-label="Clear search" onClick={() => setSearchTerm('')}
                                    className="absolute right-1 top-1/2 flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground hover:bg-muted"><X size={16} /></button>}
                            </label>
                            <CollectionDropdown label="Filter by status" value={statusFilter} onChange={value => setStatusFilter(value as StatusFilter)}
                                options={[{ value: 'all', label: 'All statuses' }, { value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
                            <CollectionDropdown label="Filter by created date" value={dateFilter} onChange={setDateFilter}
                                options={dateOptions.map(([value, label]) => ({ value, label }))} />
                            <div className="col-span-2 [&>button]:w-full sm:contents sm:[&>button]:w-auto">
                                <CollectionDropdown label="Sort items" value={sort} onChange={setSort}
                                    options={[{ value: 'default', label: 'Default order' }, { value: 'az', label: 'Name A-Z' }, { value: 'za', label: 'Name Z-A' }]} />
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <p className="text-xs text-muted-foreground" aria-live="polite">
                                {filtering ? 'Updating results...' : 'Showing ' + items.length + ' of ' + transactions.total}
                            </p>
                            {hasFilters && <Button variant="ghost" size="sm" onClick={resetFilters}><X /> Clear filters</Button>}
                        </div>
                    </section>

                    <section aria-label="Transaction goals" aria-busy={filtering} className="space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h2 className="text-lg font-semibold text-foreground">Savings goals</h2>
                            {filtering && <p role="status" className="text-sm text-muted-foreground">Updating results...</p>}
                        </div>
                        {items.length ? (
                            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
                                {items.map((transaction, index) => <TransactionCard key={transaction.id} transaction={transaction}
                                    onView={setViewingTransaction} onEdit={setEditingTransaction} onDelete={handleDelete}
                                    onHistory={handleShowHistory} index={index} />)}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-border bg-card p-8 text-center sm:p-12">
                                <h3 className="font-semibold text-foreground">{hasFilters ? 'No matching goals' : 'No savings goals yet'}</h3>
                                <p className="mt-1 text-sm text-muted-foreground">{hasFilters ? 'Try changing or clearing your filters.' : 'Create a goal to start tracking your savings.'}</p>
                                <Button className="mt-4" variant={hasFilters ? 'outline' : 'default'} onClick={hasFilters ? resetFilters : () => setShowCreateModal(true)}>
                                    {hasFilters ? 'Clear filters' : 'Create transaction'}
                                </Button>
                            </div>
                        )}
                        {page < lastPage && <div className="flex justify-center pt-2">
                            <Button variant="outline" onClick={loadMore} disabled={loadingMore || filtering}>
                                {loadingMore ? 'Loading...' : 'Load more'}
                            </Button>
                        </div>}
                    </section>
                </div>
            </div>
            {showCreateModal && <TransactionCreateModal isOpen onClose={() => setShowCreateModal(false)} colors={colors} />}
            {editingTransaction && <TransactionEditModal transaction={editingTransaction} onClose={() => setEditingTransaction(null)} colors={colors} />}
            {viewingTransaction && <TransactionShowModal transaction={viewingTransaction} onClose={() => setViewingTransaction(null)}
                onEdit={t => { setViewingTransaction(null); setEditingTransaction(t); }} />}
            {showHistoryModal && <HistoryModal isOpen onClose={() => { setShowHistoryModal(false); setSelectedTransactionForHistory(null); }}
                transactions={items} selectedTransactionId={selectedTransactionForHistory} />}
        </AppLayout>
    );
}
