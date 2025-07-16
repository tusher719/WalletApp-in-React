import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import clsx from 'clsx';
import {
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    EditIcon,
    EyeIcon,
    Filter,
    FilterX,
    History,
    ListFilter,
    ListFilterPlus,
    Pencil,
    Plus,
    Search,
    Trash2,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

const toastMixin = Swal.mixin({
    toast: true,
    position: 'top-right',
    showConfirmButton: false,
    timer: 3000,
    timerProgressBar: true,
    didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
    },
});

interface Color {
    id: number;
    color_name: string;
    color_code: string;
    color_slug?: string;
}

interface TransactionHistory {
    id: number;
    transaction_id: number;
    type: 'income' | 'expense' | 'transfer' | 'refund' | 'withdrawal' | 'gift';
    amount: string;
    payment_method: string;
    charge: string | null;
    status: 'pending' | 'completed' | 'failed';
    transaction_ref: string;
    date: string | null;
    time: string | null;
    attachment: string | null;
    note: string | null;
    created_at: string;
}

interface Transaction {
    id: number;
    name: string;
    icon: string | null;
    color_id: string | null;
    status: 'active' | 'inactive';
    target_amount: string | null;
    saved_amount: string | null;
    target_date: string | null;
    current_date: string | null;
    note: string | null;
    user_id: number;
    color: Color | null;
    histories: TransactionHistory[];
}

interface Props {
    transactions?: {
        data?: Transaction[];
        current_page?: number;
        last_page?: number;
        per_page?: number;
        total?: number;
        from?: number;
        to?: number;
    };
    colors?: Color[];
    filters?: {
        search?: string;
        filter?: 'all' | 'active' | 'inactive';
        dateFilter?: 'today' | 'yesterday' | 'tomorrow' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_year' | 'last_year' | 'all';
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
}

const breadcrumbs = [
    {
        title: 'Transactions',
        href: '/transactions',
    },
];

const typeColors: { [key: string]: string } = {
    income: 'bg-green-100/20 text-green-400',
    expense: 'bg-red-100/20 text-red-400',
    transfer: 'bg-blue-100/20 text-blue-400',
    refund: 'bg-purple-100/20 text-purple-400',
    withdrawal: 'bg-orange-100/20 text-orange-400',
    gift: 'bg-pink-100/20 text-pink-400',
};

export default function TransactionIndex({
    transactions = {},
    colors = [],
    filters = { search: '', filter: 'all', dateFilter: 'all' },
    flash,
}: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [historyOpen, setHistoryOpen] = useState(false);
    const [showOpen, setShowOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
    const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
    const [editingHistory, setEditingHistory] = useState<TransactionHistory | null>(null);
    const [searchTerm, setSearchTerm] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(filters.filter || 'all');
    const [dateFilter, setDateFilter] = useState<
        'today' | 'yesterday' | 'tomorrow' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_year' | 'last_year' | 'all'
    >(filters.dateFilter || 'all');

    const {
        data: transactionData,
        setData: setTransactionData,
        post: transactionPost,
        put: transactionPut,
        processing: transactionProcessing,
        reset: transactionReset,
        errors: transactionErrors,
    } = useForm({
        name: '',
        icon: '',
        color_id: '',
        status: 'active' as 'active' | 'inactive',
        target_amount: '',
        saved_amount: '',
        target_date: '',
        current_date: '',
        note: '',
    });

    const {
        data: historyData,
        setData: setHistoryData,
        post: historyPost,
        put: historyPut,
        processing: historyProcessing,
        reset: historyReset,
        errors: historyErrors,
    } = useForm<{
        transaction_id: number;
        type: 'income' | 'expense' | 'transfer' | 'refund' | 'withdrawal' | 'gift';
        amount: string;
        payment_method: string;
        charge: string;
        transaction_ref: string;
        status: 'pending' | 'completed' | 'failed';
        date: string;
        time: string;
        attachment: File | string;
        note: string;
    }>({
        transaction_id: 0,
        type: 'income',
        amount: '',
        payment_method: 'cash',
        charge: '',
        transaction_ref: '',
        status: 'pending',
        date: '',
        time: '',
        attachment: '',
        note: '',
    });

    useEffect(() => {
        if (flash?.success) {
            toastMixin.fire({
                icon: 'success',
                title: flash.success,
                animation: false,
            });
        } else if (flash?.error) {
            toastMixin.fire({
                icon: 'error',
                title: flash.error,
                animation: false,
            });
        }
    }, [flash]);

    useEffect(() => {
        if (selectedTransactionId) {
            const transaction = transactions.data?.find((t) => t.id.toString() === selectedTransactionId);
            setSelectedTransaction(transaction || null);
            setHistoryData('transaction_id', transaction?.id || 0);
        } else {
            setSelectedTransaction(null);
            setHistoryData('transaction_id', 0);
        }
    }, [selectedTransactionId, transactions.data]);

    const handleSubmitTransaction = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (editingTransaction) {
            transactionPut(route('transactions.update', editingTransaction.id), {
                onSuccess: () => {
                    setIsOpen(false);
                    transactionReset();
                    setEditingTransaction(null);
                    router.get(
                        route('transactions.index'),
                        { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                        { only: ['transactions'], preserveScroll: true, preserveState: true },
                    );
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction updated successfully',
                        animation: false,
                    });
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to update transaction',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                },
            });
        } else {
            transactionPost(route('transactions.store'), {
                onSuccess: () => {
                    setIsOpen(false);
                    transactionReset();
                    router.get(
                        route('transactions.index'),
                        { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                        { only: ['transactions'], preserveScroll: true, preserveState: true },
                    );
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction created successfully',
                        animation: false,
                    });
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to create transaction',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                },
            });
        }
    };

    const handleEdit = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setTransactionData({
            name: transaction.name || '',
            icon: transaction.icon || '',
            color_id: transaction.color_id || '',
            status: transaction.status || 'active',
            target_amount: transaction.target_amount || '',
            saved_amount: transaction.saved_amount || '',
            target_date: transaction.target_date ? transaction.target_date.substring(0, 10) : '',
            current_date: transaction.current_date ? transaction.current_date.substring(0, 10) : '',
            note: transaction.note || '',
        });
        setIsOpen(true);
    };

    const handleDelete = (transaction: Transaction) => {
        Swal.fire({
            icon: 'warning',
            title: `Are you sure?`,
            html: `<span style="font-size: 20px; font-weight: bold">Delete</span> <span style="font-size: 18px; color: red">"${transaction.name}"?</span>`,
            text: transaction.note || 'No note provided',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('transactions.destroy', transaction.id), {
                    onSuccess: () => {
                        router.get(
                            route('transactions.index'),
                            { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                            { only: ['transactions'], preserveScroll: true, preserveState: true },
                        );
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Transaction deleted successfully',
                            animation: false,
                        });
                    },
                    onError: (errors) => {
                        toastMixin.fire({
                            icon: 'error',
                            title: 'Failed to delete transaction',
                            animation: false,
                            text: Object.values(errors).join(', '),
                        });
                    },
                    preserveState: true,
                    preserveScroll: true,
                });
            }
        });
    };

    const handleHistoryDelete = (history: TransactionHistory) => {
        const transaction = transactions.data?.find((t) => t.id === history.transaction_id);
        Swal.fire({
            icon: 'warning',
            title: `Are you sure?`,
            html: `<span style="font-size: 20px; font-weight: bold">Delete</span> <span style="font-size: 18px; color: red">History Entry for "${transaction?.name ?? 'Unknown'}"?</span><br>Amount: ${history.amount}, Payment Method: ${history.payment_method}`,
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                router.delete(route('transactions.history.destroy', history.id), {
                    onSuccess: () => {
                        router.get(
                            route('transactions.index'),
                            { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                            {
                                only: ['transactions'],
                                preserveScroll: true,
                                preserveState: true,
                                onSuccess: () => {
                                    const updatedTransaction = transactions.data?.find((t) => t.id === history.transaction_id);
                                    setSelectedTransaction(updatedTransaction || null);
                                    setHistoryData('transaction_id', updatedTransaction?.id || 0);
                                },
                            },
                        );
                        toastMixin.fire({
                            icon: 'success',
                            title: 'Transaction history deleted successfully',
                            animation: false,
                        });
                    },
                    onError: (errors) => {
                        toastMixin.fire({
                            icon: 'error',
                            title: 'Failed to delete transaction history',
                            animation: false,
                            text: Object.values(errors).join(', '),
                        });
                        console.error('Delete error:', errors);
                    },
                    preserveState: true,
                    preserveScroll: true,
                });
            }
        });
    };

    const handleHistoryEdit = (history: TransactionHistory) => {
        historyReset();
        setEditingHistory(history);
        setHistoryData({
            transaction_id: history.transaction_id,
            type: history.type,
            amount: history.amount || '',
            payment_method: history.payment_method || 'cash',
            charge: history.charge || '',
            transaction_ref: history.transaction_ref || '',
            status: history.status || 'pending',
            date: history.date ? history.date.substring(0, 10) : '',
            time: history.time && history.time.match(/^\d{2}:\d{2}:\d{2}$/) ? history.time.substring(0, 5) : '', // Fix: Trim seconds from HH:mm:ss to HH:mm
            attachment: '',
            note: history.note || '',
        });
        setShowOpen(true);
    };

    const handleHistorySubmit = (e: React.FormEvent<HTMLFormElement>, transactionId: number) => {
        e.preventDefault();
        if (!historyData.amount || parseFloat(historyData.amount) <= 0) {
            toastMixin.fire({
                icon: 'error',
                title: 'Invalid amount',
                text: 'Amount must be a positive number.',
                animation: false,
            });
            return;
        }
        const formattedData = {
            ...historyData,
            time: historyData.time ? `${historyData.time}:00` : '',
            // Remove transaction_ref for auto-generation in backend for specific payment methods
            transaction_ref: ['bkash', 'nagad', 'rocket', 'bank'].includes(historyData.payment_method) ? '' : historyData.transaction_ref,
        };
        if (editingHistory) {
            historyPut(route('transactions.history.update', editingHistory.id), {
                data: { ...formattedData, transaction_id: transactionId },
                onSuccess: () => {
                    historyReset();
                    setEditingHistory(null);
                    setHistoryData({
                        transaction_id: transactionId,
                        type: 'income',
                        amount: '',
                        payment_method: 'cash',
                        charge: '',
                        transaction_ref: '',
                        status: 'pending',
                        date: '',
                        time: '',
                        attachment: '',
                        note: '',
                    });
                    router.get(
                        route('transactions.index'),
                        { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                        {
                            only: ['transactions'],
                            preserveScroll: true,
                            preserveState: true,
                            onSuccess: () => {
                                const updatedTransaction = transactions.data?.find((t) => t.id === transactionId);
                                setSelectedTransaction(updatedTransaction || null);
                                setSelectedTransactionId(transactionId.toString());
                                setHistoryData('transaction_id', updatedTransaction?.id || 0);
                            },
                        },
                    );
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction history updated successfully',
                        animation: false,
                    });
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to update transaction history',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                    console.error('Update error:', errors);
                },
                forceFormData: historyData.attachment instanceof File,
            });
        } else {
            historyPost(route('transactions.history.store'), {
                data: { ...formattedData, transaction_id: transactionId },
                onSuccess: () => {
                    historyReset();
                    setEditingHistory(null);
                    setHistoryData({
                        transaction_id: transactionId,
                        type: 'income',
                        amount: '',
                        payment_method: 'cash',
                        charge: '',
                        transaction_ref: '',
                        status: 'pending',
                        date: '',
                        time: '',
                        attachment: '',
                        note: '',
                    });
                    router.get(
                        route('transactions.index'),
                        { search: searchTerm, filter: statusFilter, date_filter: dateFilter },
                        {
                            only: ['transactions'],
                            preserveScroll: true,
                            preserveState: true,
                            onSuccess: () => {
                                const updatedTransaction = transactions.data?.find((t) => t.id === transactionId);
                                setSelectedTransaction(updatedTransaction || null);
                                setSelectedTransactionId(transactionId.toString());
                                setHistoryData('transaction_id', updatedTransaction?.id || 0);
                            },
                        },
                    );
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction history added successfully',
                        animation: false,
                    });
                },
                onError: (errors) => {
                    toastMixin.fire({
                        icon: 'error',
                        title: 'Failed to add transaction history',
                        animation: false,
                        text: Object.values(errors).join(', '),
                    });
                    console.error('Create error:', errors);
                },
                forceFormData: historyData.attachment instanceof File,
            });
        }
    };

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get(
            route('transactions.index'),
            {
                search: searchTerm,
                filter: statusFilter,
                date_filter: dateFilter,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleDateFilterChange = (
        value: 'today' | 'yesterday' | 'tomorrow' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'this_year' | 'last_year' | 'all',
    ) => {
        setDateFilter(value);
        router.get(
            route('transactions.index'),
            {
                search: searchTerm,
                filter: statusFilter,
                date_filter: value,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleFilterChange = (value: 'all' | 'active' | 'inactive') => {
        setStatusFilter(value);
        router.get(
            route('transactions.index'),
            {
                search: searchTerm,
                filter: value,
                date_filter: dateFilter,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handlePageChange = (page: number) => {
        router.get(
            route('transactions.index'),
            {
                page,
                search: searchTerm,
                filter: statusFilter,
                date_filter: dateFilter,
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleShow = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setSelectedTransactionId(transaction.id.toString());
        setHistoryData('transaction_id', transaction.id);
        setShowOpen(true);
    };

    const handleHistory = (transactionId?: string) => {
        if (transactionId) {
            setSelectedTransactionId(transactionId);
        }
        setHistoryOpen(true);
    };

    if (!transactions || !transactions.data) {
        return (
            <AppLayout breadcrumbs={breadcrumbs}>
                <Head title="Transactions" />
                <div className="p-6">
                    <h1 className="text-3xl font-bold">Transactions</h1>
                    <p className="text-red-500">Error: No transaction data available. Please try refreshing the page or contact support.</p>
                </div>
            </AppLayout>
        );
    }

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />
            <div className="flex flex-col gap-6 bg-gray-900 p-6 text-white">
                <div className="grid grid-cols-1 items-center gap-4 md:grid-cols-2 lg:grid-cols-2">
                    <div className="rounded-sm p-4">
                        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
                        <p className="text-gray-400">
                            Showing {transactions.from ?? 0} to {transactions.to ?? 0} of {transactions.total ?? 0} transactions
                        </p>
                        <p className="text-gray-400">
                            Page {transactions.current_page ?? 1} of {transactions.last_page ?? 1}
                        </p>
                        <p className="mt-1 text-gray-400">Manage your transactions</p>
                    </div>

                    <div className="flex flex-col items-end gap-2 rounded-sm p-4">
                        <div className="flex items-center gap-2">
                            <Button onClick={() => handleHistory()} className="bg-gray-600 text-white hover:bg-gray-700">
                                <History className="h-4 w-4" />
                                Transaction History
                            </Button>
                            <Dialog open={isOpen} onOpenChange={setIsOpen}>
                                <DialogTrigger asChild>
                                    <Button className="bg-blue-600 text-white hover:bg-blue-700">
                                        <Plus className="h-4 w-4" />
                                        New Transaction
                                    </Button>
                                </DialogTrigger>
                                <DialogContent className="bg-gray-800 text-white sm:max-w-[600px]">
                                    <DialogHeader>
                                        <DialogTitle className="text-xl">
                                            {editingTransaction ? 'Edit Transaction' : 'Create New Transaction'}
                                        </DialogTitle>
                                    </DialogHeader>
                                    <form onSubmit={handleSubmitTransaction} className="space-y-4">
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="name" className="text-gray-300">
                                                    Name
                                                </Label>
                                                <Input
                                                    id="name"
                                                    value={transactionData.name}
                                                    onChange={(e) => setTransactionData('name', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.name ? 'true' : 'false'}
                                                    aria-describedby="name-error"
                                                />
                                                <InputError message={transactionErrors.name} id="name-error" />
                                            </div>
                                            <div>
                                                <Label htmlFor="icon" className="text-gray-300">
                                                    Icon
                                                </Label>
                                                <Input
                                                    id="icon"
                                                    value={transactionData.icon}
                                                    onChange={(e) => setTransactionData('icon', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.icon ? 'true' : 'false'}
                                                    aria-describedby="icon-error"
                                                />
                                                <InputError message={transactionErrors.icon} id="icon-error" />
                                            </div>
                                            <div>
                                                <Label htmlFor="color_id" className="text-gray-300">
                                                    Color
                                                </Label>
                                                <Select
                                                    value={transactionData.color_id ? transactionData.color_id.toString() : ''}
                                                    onValueChange={(value) => setTransactionData('color_id', value)}
                                                >
                                                    <SelectTrigger
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        style={{
                                                            backgroundColor:
                                                                colors.find((c) => c.id.toString() === transactionData.color_id)?.color_code ||
                                                                undefined,
                                                        }}
                                                    >
                                                        <SelectValue placeholder="Select a color" />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-gray-600 bg-gray-800 text-white">
                                                        {colors.map((color) => (
                                                            <SelectItem
                                                                key={color.id}
                                                                value={color.id.toString()}
                                                                style={{ backgroundColor: color.color_code }}
                                                            >
                                                                {color.color_name || color.color_code}
                                                            </SelectItem>
                                                        ))}
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={transactionErrors.color_id} />
                                            </div>
                                            <div>
                                                <Label htmlFor="target_amount" className="text-gray-300">
                                                    Target Amount
                                                </Label>
                                                <Input
                                                    id="target_amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={transactionData.target_amount}
                                                    onChange={(e) => setTransactionData('target_amount', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.target_amount ? 'true' : 'false'}
                                                    aria-describedby="target_amount-error"
                                                />
                                                <InputError message={transactionErrors.target_amount} id="target_amount-error" />
                                            </div>
                                            <div>
                                                <Label htmlFor="saved_amount" className="text-gray-300">
                                                    Saved Amount
                                                </Label>
                                                <Input
                                                    id="saved_amount"
                                                    type="number"
                                                    step="0.01"
                                                    min="0"
                                                    value={transactionData.saved_amount}
                                                    onChange={(e) => setTransactionData('saved_amount', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.saved_amount ? 'true' : 'false'}
                                                    aria-describedby="saved_amount-error"
                                                />
                                                <InputError message={transactionErrors.saved_amount} id="saved_amount-error" />
                                            </div>
                                            <div>
                                                <Label htmlFor="target_date" className="text-gray-300">
                                                    Target Date
                                                </Label>
                                                <Input
                                                    id="target_date"
                                                    type="date"
                                                    value={transactionData.target_date}
                                                    onChange={(e) => setTransactionData('target_date', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.target_date ? 'true' : 'false'}
                                                    aria-describedby="target_date-error"
                                                />
                                                <InputError message={transactionErrors.target_date} id="target_date-error" />
                                            </div>
                                            <div>
                                                <Label htmlFor="current_date" className="text-gray-300">
                                                    Current Date
                                                </Label>
                                                <Input
                                                    id="current_date"
                                                    type="date"
                                                    value={transactionData.current_date}
                                                    onChange={(e) => setTransactionData('current_date', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.current_date ? 'true' : 'false'}
                                                    aria-describedby="current_date-error"
                                                />
                                                <InputError message={transactionErrors.current_date} id="current_date-error" />
                                            </div>
                                            <div className="md:col-span-2">
                                                <Label htmlFor="note" className="text-gray-300">
                                                    Note
                                                </Label>
                                                <Textarea
                                                    id="note"
                                                    value={transactionData.note}
                                                    onChange={(e) => setTransactionData('note', e.target.value)}
                                                    className="border-gray-600 bg-gray-700 text-white"
                                                    aria-invalid={transactionErrors.note ? 'true' : 'false'}
                                                    aria-describedby="note-error"
                                                />
                                                <InputError message={transactionErrors.note} id="note-error" />
                                            </div>
                                            <div>
                                                <Label htmlFor="status" className="text-gray-300">
                                                    Status
                                                </Label>
                                                <Select
                                                    value={transactionData.status}
                                                    onValueChange={(value) => setTransactionData('status', value as 'active' | 'inactive')}
                                                >
                                                    <SelectTrigger className="border-gray-600 bg-gray-700 text-white">
                                                        <SelectValue placeholder="Select status" />
                                                    </SelectTrigger>
                                                    <SelectContent className="border-gray-600 bg-gray-800 text-white">
                                                        <SelectItem value="active">Active</SelectItem>
                                                        <SelectItem value="inactive">Inactive</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={transactionErrors.status} />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button
                                                variant="outline"
                                                type="button"
                                                onClick={() => {
                                                    transactionReset();
                                                    setEditingTransaction(null);
                                                    setIsOpen(false);
                                                }}
                                                className="border-gray-600 text-gray-300 hover:bg-gray-700"
                                            >
                                                Cancel
                                            </Button>
                                            <Button type="submit" disabled={transactionProcessing} className="bg-blue-600 hover:bg-blue-700">
                                                {transactionProcessing
                                                    ? editingTransaction
                                                        ? 'Updating...'
                                                        : 'Creating...'
                                                    : editingTransaction
                                                      ? 'Update'
                                                      : 'Create'}
                                            </Button>
                                        </DialogFooter>
                                    </form>
                                </DialogContent>
                            </Dialog>
                        </div>

                        <div className="flex items-end pt-4">
                            <div className="flex space-x-4">
                                <form onSubmit={handleSearch} className="relative flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                    <Input
                                        placeholder="Search transactions..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="border-gray-600 bg-gray-700 pl-10 text-white"
                                    />
                                </form>
                                <div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="border-gray-600 bg-gray-700 text-white hover:bg-gray-600">
                                                {statusFilter === 'all' ? (
                                                    <ListFilter className="mr-2 h-4 w-4" />
                                                ) : statusFilter === 'active' ? (
                                                    <ListFilterPlus className="mr-2 text-green-400" />
                                                ) : (
                                                    <FilterX className="mr-2 text-red-400" />
                                                )}

                                                {/* {statusFilter === 'all' ? 'All Transactions' :
                                                statusFilter === 'active' ? 'Active' :
                                                'Inactive'} */}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-44 border-gray-600 bg-gray-800 text-white">
                                            {[
                                                { value: 'all', label: 'All Transactions' },
                                                { value: 'active', label: 'Active' },
                                                { value: 'inactive', label: 'Inactive' },
                                            ].map((option) => (
                                                <DropdownMenuItem
                                                    key={option.value}
                                                    onSelect={() => handleFilterChange(option.value)}
                                                    className={clsx('cursor-pointer text-gray-200 hover:bg-gray-600 hover:text-white', {
                                                        'bg-gray-600 font-bold': statusFilter === option.value,
                                                    })}
                                                >
                                                    {option.label}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                                <div>
                                    <DropdownMenu>
                                        <DropdownMenuTrigger asChild>
                                            <Button variant="outline" className="border-gray-600 bg-gray-700 text-white hover:bg-gray-600">
                                                <Filter className="mr-2 h-4 w-4" />
                                                {dateFilter === 'all'
                                                    ? 'All Time'
                                                    : dateFilter === 'today'
                                                      ? 'Today'
                                                      : dateFilter === 'yesterday'
                                                        ? 'Yesterday'
                                                        : dateFilter === 'tomorrow'
                                                          ? 'Tomorrow'
                                                          : dateFilter === 'this_week'
                                                            ? 'This Week'
                                                            : dateFilter === 'last_week'
                                                              ? 'Last Week'
                                                              : dateFilter === 'this_month'
                                                                ? 'This Month'
                                                                : dateFilter === 'last_month'
                                                                  ? 'Last Month'
                                                                  : dateFilter === 'this_year'
                                                                    ? 'This Year'
                                                                    : 'Last Year'}
                                            </Button>
                                        </DropdownMenuTrigger>
                                        <DropdownMenuContent className="w-44 border-gray-600 bg-gray-800 text-white">
                                            {[
                                                { value: 'all', label: 'All Time' },
                                                { value: 'today', label: 'Today' },
                                                { value: 'yesterday', label: 'Yesterday' },
                                                { value: 'tomorrow', label: 'Tomorrow' },
                                                { value: 'this_week', label: 'This Week' },
                                                { value: 'last_week', label: 'Last Week' },
                                                { value: 'this_month', label: 'This Month' },
                                                { value: 'last_month', label: 'Last Month' },
                                                { value: 'this_year', label: 'This Year' },
                                                { value: 'last_year', label: 'Last Year' },
                                            ].map((option) => (
                                                <DropdownMenuItem
                                                    key={option.value}
                                                    onSelect={() => handleDateFilterChange(option.value)}
                                                    className={clsx('cursor-pointer text-gray-200 hover:bg-gray-600 hover:text-white', {
                                                        'bg-gray-600 font-bold': dateFilter === option.value,
                                                    })}
                                                >
                                                    {option.label}
                                                </DropdownMenuItem>
                                            ))}
                                        </DropdownMenuContent>
                                    </DropdownMenu>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
                <Dialog
                    open={showOpen}
                    onOpenChange={(open) => {
                        setShowOpen(open);
                        if (!open) {
                            setSelectedTransaction(null);
                            setSelectedTransactionId(null);
                            setEditingHistory(null);
                            historyReset();
                        }
                    }}
                >
                    <DialogContent className="bg-gray-800 text-white sm:max-w-[1000px]">
                        <DialogHeader>
                            <DialogTitle>
                                {editingHistory ? 'Edit Transaction History' : 'Add Transaction History'}
                                {selectedTransaction && (
                                    <span className="ml-2 text-sm text-gray-400">
                                        for <span className="font-bold">{selectedTransaction.name}</span>
                                    </span>
                                )}
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => selectedTransaction && handleEdit(selectedTransaction)}
                                    disabled={!selectedTransaction}
                                    className="ml-2 cursor-pointer hover:bg-blue-100/20 hover:text-blue-400"
                                >
                                    <EditIcon className="h-4 w-4 text-gray-400" />
                                </Button>
                            </DialogTitle>
                            <DialogDescription className="text-gray-300">
                                <div>
                                    <div className="flex items-center justify-between">
                                        <div className="w-2xs text-sm text-gray-400">Manage transaction History</div>
                                        {selectedTransaction ? (
                                            <div className="mt-2 w-full rounded-full bg-gray-700">
                                                {(() => {
                                                    const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                    const target = parseFloat(selectedTransaction.target_amount || '0');
                                                    const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                                    return (
                                                        <div
                                                            className="p-0.1 rounded-full text-center text-xs font-medium text-white"
                                                            style={{
                                                                width: `${percent}%`,
                                                                backgroundColor: selectedTransaction.color?.color_code || '#3b82f6',
                                                            }}
                                                        >
                                                            {percent}%
                                                        </div>
                                                    );
                                                })()}
                                            </div>
                                        ) : (
                                            <div className="text-sm text-gray-400">Select a transaction to manage its history</div>
                                        )}
                                    </div>
                                </div>
                            </DialogDescription>
                        </DialogHeader>
                        {selectedTransaction ? (
                            <div className="flex gap-4 space-y-4">
                                <div>
                                    <div className="space-y-2">
                                        <table className="w-full border-collapse text-left text-sm">
                                            <tbody>
                                                <tr>
                                                    <th className="p-1 text-gray-400">Name:</th>
                                                    <td className="p-1">{selectedTransaction.name}</td>
                                                    <th className="p-1 text-gray-400">Target Date:</th>
                                                    <td className="p-1">
                                                        <span className="font-bold">
                                                            {selectedTransaction.target_date
                                                                ? new Date(selectedTransaction.target_date).toLocaleDateString('en-US', {
                                                                      year: 'numeric',
                                                                      month: 'short',
                                                                      day: 'numeric',
                                                                  })
                                                                : 'No date'}
                                                        </span>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <th className="p-1 text-gray-400">Target Amount:</th>
                                                    <td className="p-1">
                                                        <DollarSign className="inline h-4 w-4" />
                                                        {selectedTransaction.target_amount
                                                            ? Number(selectedTransaction.target_amount).toLocaleString()
                                                            : 'N/A'}
                                                    </td>
                                                    <th className="p-1 text-gray-400">Saved Amount:</th>
                                                    <td className="p-1">
                                                        <DollarSign className="inline h-4 w-4" />
                                                        {selectedTransaction.saved_amount
                                                            ? Number(selectedTransaction.saved_amount).toLocaleString()
                                                            : 'N/A'}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <th className="p-1 text-gray-400">Note:</th>
                                                    <td className="p-1">{selectedTransaction.note || 'No note'}</td>
                                                    <th className="p-1 text-gray-400">Color:</th>
                                                    <td className="p-1">
                                                        {selectedTransaction.color ? (
                                                            <span
                                                                className="rounded-2xl px-2 py-1"
                                                                style={{ backgroundColor: selectedTransaction.color.color_code }}
                                                            >
                                                                {selectedTransaction.color.color_name || selectedTransaction.color.color_code}
                                                            </span>
                                                        ) : (
                                                            'No color'
                                                        )}
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <th className="p-1 text-gray-400">Status:</th>
                                                    <td className="p-1">
                                                        {selectedTransaction.status === 'inactive' ? (
                                                            <span className="text-red-500">
                                                                <XCircle className="mr-1 inline h-4 w-4" />
                                                                Inactive
                                                            </span>
                                                        ) : (
                                                            <span className="text-green-500">
                                                                <CheckCircle className="mr-1 inline h-4 w-4" />
                                                                Active
                                                            </span>
                                                        )}
                                                    </td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    <div>
                                        <h3 className="text-lg font-bold">{editingHistory ? 'Edit' : 'Add'} Transaction History</h3>
                                        <form
                                            onSubmit={(e) => handleHistorySubmit(e, selectedTransaction.id)}
                                            className={clsx('rounded-sm p-4 text-sm', {
                                                'bg-green-500/50': historyData.type === 'income',
                                                'bg-red-500/50': historyData.type === 'expense',
                                                'bg-blue-500/50': historyData.type === 'transfer',
                                                'bg-emerald-500/50': historyData.type === 'refund',
                                                'bg-orange-500/50': historyData.type === 'withdrawal',
                                                'bg-purple-500/50': historyData.type === 'gift',
                                                'bg-gray-500/50': !['income', 'expense', 'transfer', 'refund', 'withdrawal', 'gift'].includes(
                                                    historyData.type,
                                                ),
                                            })}
                                        >
                                            <Tabs
                                                value={historyData.type}
                                                onValueChange={(value) =>
                                                    setHistoryData(
                                                        'type',
                                                        value as 'income' | 'expense' | 'transfer' | 'refund' | 'withdrawal' | 'gift',
                                                    )
                                                }
                                                className="w-full"
                                            >
                                                <TabsList className="grid w-full grid-cols-6 gap-2 bg-gray-700">
                                                    {['income', 'expense', 'transfer', 'refund', 'withdrawal', 'gift'].map((type) => (
                                                        <TabsTrigger
                                                            key={type}
                                                            value={type}
                                                            className={clsx('rounded-sm text-gray-300 data-[state=active]:font-bold', {
                                                                'data-[state=active]:bg-green-500/50 data-[state=active]:text-white':
                                                                    type === 'income', // Fix: Proper active tab styling
                                                                'data-[state=active]:bg-red-500/50 data-[state=active]:text-white':
                                                                    type === 'expense',
                                                                'data-[state=active]:bg-blue-500/50 data-[state=active]:text-white':
                                                                    type === 'transfer',
                                                                'data-[state=active]:bg-emerald-500/50 data-[state=active]:text-white':
                                                                    type === 'refund',
                                                                'data-[state=active]:bg-orange-500/50 data-[state=active]:text-white':
                                                                    type === 'withdrawal',
                                                                'data-[state=active]:bg-purple-500/50 data-[state=active]:text-white':
                                                                    type === 'gift',
                                                            })}
                                                        >
                                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                                        </TabsTrigger>
                                                    ))}
                                                </TabsList>
                                            </Tabs>
                                            <div className="grid grid-cols-1 gap-4 text-white md:grid-cols-2">
                                                <div>
                                                    <Label htmlFor="amount" className="text-gray-300">
                                                        Amount
                                                    </Label>
                                                    <Input
                                                        id="amount"
                                                        type="number"
                                                        step="0.01"
                                                        min="0"
                                                        value={historyData.amount}
                                                        onChange={(e) => setHistoryData('amount', e.target.value)}
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        aria-invalid={historyErrors.amount ? 'true' : 'false'}
                                                        aria-describedby="amount-error"
                                                    />
                                                    <InputError message={historyErrors.amount} id="amount-error" />
                                                </div>
                                                <div>
                                                    <Label htmlFor="payment_method" className="text-gray-300">
                                                        Payment Method
                                                    </Label>
                                                    <Select
                                                        value={historyData.payment_method}
                                                        onValueChange={(value) => setHistoryData('payment_method', value)}
                                                    >
                                                        <SelectTrigger className="border-gray-600 bg-gray-700 text-white">
                                                            <SelectValue placeholder="Select payment method" />
                                                        </SelectTrigger>
                                                        <SelectContent className="border-gray-600 bg-gray-800 text-white">
                                                            <SelectItem value="cash">Cash</SelectItem>
                                                            <SelectItem value="bkash">bKash</SelectItem>
                                                            <SelectItem value="nagad">Nagad</SelectItem>
                                                            <SelectItem value="rocket">Rocket</SelectItem>
                                                            <SelectItem value="bank">Bank</SelectItem>
                                                            <SelectItem value="other">Other</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError message={historyErrors.payment_method} />
                                                </div>
                                                {['bkash', 'nagad', 'rocket', 'bank'].includes(historyData.payment_method) && (
                                                    <div>
                                                        <Label htmlFor="charge" className="text-gray-300">
                                                            Charge
                                                        </Label>
                                                        <Input
                                                            id="charge"
                                                            type="number"
                                                            step="0.01"
                                                            min="0"
                                                            value={historyData.charge}
                                                            onChange={(e) => setHistoryData('charge', e.target.value)}
                                                            className="border-gray-600 bg-gray-700 text-white"
                                                            aria-invalid={historyErrors.charge ? 'true' : 'false'}
                                                            aria-describedby="charge-error"
                                                        />
                                                        <InputError message={historyErrors.charge} id="charge-error" />
                                                    </div>
                                                )}
                                                {['bkash', 'nagad', 'rocket', 'bank'].includes(historyData.payment_method) && (
                                                    <div>
                                                        <Label htmlFor="transaction_ref" className="text-gray-300">
                                                            Transaction Reference
                                                        </Label>
                                                        <Input
                                                            id="transaction_ref"
                                                            type="text"
                                                            value={historyData.transaction_ref || ''}
                                                            onChange={(e) => setHistoryData('transaction_ref', e.target.value)}
                                                            className="border-gray-600 bg-gray-700 text-white"
                                                            aria-invalid={historyErrors.transaction_ref ? 'true' : 'false'}
                                                            aria-describedby="transaction_ref-error"
                                                        />
                                                        <InputError message={historyErrors.transaction_ref} id="transaction_ref-error" />
                                                    </div>
                                                )}
                                                <div>
                                                    <Label htmlFor="status" className="text-gray-300">
                                                        Status
                                                    </Label>
                                                    <Select
                                                        value={historyData.status}
                                                        onValueChange={(value) =>
                                                            setHistoryData('status', value as 'pending' | 'completed' | 'failed')
                                                        }
                                                    >
                                                        <SelectTrigger className="border-gray-600 bg-gray-700 text-white">
                                                            <SelectValue placeholder="Select status" />
                                                        </SelectTrigger>
                                                        <SelectContent className="border-gray-600 bg-gray-800 text-white">
                                                            <SelectItem value="pending">Pending</SelectItem>
                                                            <SelectItem value="completed">Completed</SelectItem>
                                                            <SelectItem value="failed">Failed</SelectItem>
                                                        </SelectContent>
                                                    </Select>
                                                    <InputError message={historyErrors.status} />
                                                </div>
                                                <div>
                                                    <Label htmlFor="date" className="text-gray-300">
                                                        Date
                                                    </Label>
                                                    <Input
                                                        id="date"
                                                        type="date"
                                                        value={historyData.date}
                                                        onChange={(e) => setHistoryData('date', e.target.value)}
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        aria-invalid={historyErrors.date ? 'true' : 'false'}
                                                        aria-describedby="date-error"
                                                    />
                                                    <InputError message={historyErrors.date} id="date-error" />
                                                </div>
                                                <div>
                                                    <Label htmlFor="time" className="text-gray-300">
                                                        Time
                                                    </Label>
                                                    <Input
                                                        id="time"
                                                        type="time"
                                                        value={historyData.time}
                                                        onChange={(e) => setHistoryData('time', e.target.value)}
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        aria-invalid={historyErrors.time ? 'true' : 'false'}
                                                        aria-describedby="time-error"
                                                    />
                                                    <InputError message={historyErrors.time} id="time-error" />
                                                </div>
                                                <div>
                                                    <Label htmlFor="attachment" className="text-gray-300">
                                                        Attachment
                                                    </Label>
                                                    <Input
                                                        id="attachment"
                                                        type="file"
                                                        onChange={(e) => setHistoryData('attachment', e.target.files ? e.target.files[0] : '')}
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        aria-invalid={historyErrors.attachment ? 'true' : 'false'}
                                                        aria-describedby="attachment-error"
                                                    />
                                                    <InputError message={historyErrors.attachment} id="attachment-error" />
                                                    {editingHistory?.attachment && (
                                                        <p className="text-sm text-gray-400">Current: {editingHistory.attachment}</p>
                                                    )}
                                                </div>
                                                <div className="md:col-span-2">
                                                    <Label htmlFor="note" className="text-gray-300">
                                                        Note
                                                    </Label>
                                                    <Textarea
                                                        id="note"
                                                        value={historyData.note}
                                                        onChange={(e) => setHistoryData('note', e.target.value)}
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        aria-invalid={historyErrors.note ? 'true' : 'false'}
                                                        aria-describedby="note-error"
                                                    />
                                                    <InputError message={historyErrors.note} id="note-error" />
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button type="submit" disabled={historyProcessing} className="bg-blue-600 hover:bg-blue-700">
                                                    {historyProcessing
                                                        ? editingHistory
                                                            ? 'Updating...'
                                                            : 'Adding...'
                                                        : editingHistory
                                                          ? 'Update History'
                                                          : 'Add History'}
                                                </Button>
                                                {editingHistory && (
                                                    <Button
                                                        variant="outline"
                                                        onClick={() => {
                                                            historyReset();
                                                            setEditingHistory(null);
                                                            setHistoryData({
                                                                transaction_id: selectedTransaction?.id || 0,
                                                                type: 'income',
                                                                amount: '',
                                                                payment_method: 'cash',
                                                                charge: '',
                                                                transaction_ref: '',
                                                                status: 'pending',
                                                                date: '',
                                                                time: '',
                                                                attachment: '',
                                                                note: '',
                                                            });
                                                        }}
                                                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                                                    >
                                                        Cancel
                                                    </Button>
                                                )}
                                            </div>
                                        </form>
                                    </div>
                                </div>
                                <div>
                                    <h3 className="flex justify-between text-sm font-bold">
                                        Transaction History
                                        <span>
                                            <span className="text-sm text-gray-400">Total Histories: {selectedTransaction.histories.length}</span> -{' '}
                                            <span className="text-sm text-gray-400">
                                                <DollarSign className="inline h-4 w-4" />
                                                {selectedTransaction.histories
                                                    .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                    .toLocaleString()}
                                            </span>{' '}
                                            -{' '}
                                            <span className="text-sm text-gray-400">
                                                <DollarSign className="inline h-4 w-4" />
                                                {selectedTransaction.histories
                                                    .reduce((total, history) => total + (Number(history.charge) || 0), 0)
                                                    .toLocaleString()}
                                            </span>
                                        </span>
                                    </h3>
                                    {selectedTransaction.histories?.length > 0 ? (
                                        <table className="w-full border-collapse text-sm">
                                            <tbody>
                                                {selectedTransaction.histories.map((history) => (
                                                    <div
                                                        key={history.id}
                                                        className={clsx(
                                                            'mb-2 flex items-center justify-between rounded-lg border-l-4 bg-gray-800 p-2 text-white',
                                                            {
                                                                'border-green-500/50 text-green-500': history.type === 'income',
                                                                'border-red-500/50 text-red-500': history.type === 'expense',
                                                                'border-blue-500/50 text-blue-500': history.type === 'transfer',
                                                                'border-emerald-500/50 text-emerald-500': history.type === 'refund',
                                                                'border-orange-500/50 text-orange-500': history.type === 'withdrawal',
                                                                'border-purple-500/50 text-purple-500': history.type === 'gift',
                                                                'border-gray-500/50 text-gray-500': ![
                                                                    'income',
                                                                    'expense',
                                                                    'transfer',
                                                                    'refund',
                                                                    'withdrawal',
                                                                    'gift',
                                                                ].includes(history.type),
                                                            },
                                                            `${typeColors[history.type]} `,
                                                        )}
                                                    >
                                                        <div className="flex w-full items-center space-x-4">
                                                            <div className="relative flex flex-col items-center justify-center rounded-sm bg-white/70 p-2">
                                                                <span className="text-sm font-bold text-gray-800">
                                                                    {history.date
                                                                        ? new Date(history.date).toLocaleDateString('en-US', {
                                                                              day: 'numeric',
                                                                          })
                                                                        : 'N/A'}
                                                                </span>
                                                                <span className="text-sm flex items-center justify-center w-[55px] text-gray-600">
                                                                    {history.date
                                                                        ? new Date(history.date).toLocaleDateString('en-US', {
                                                                              year: 'numeric',
                                                                              month: 'short',
                                                                          })
                                                                        : 'No date'}
                                                                </span>
                                                                <span className="absolute top-1/2 right-[-40px] -translate-y-1/2 rotate-90 transform text-white">
                                                                    {history.time && history.time.match(/^\d{2}:\d{2}:\d{2}$/)
                                                                        ? new Date(`1970-01-01T${history.time}Z`).toLocaleTimeString('en-US', {
                                                                              hour: 'numeric',
                                                                              minute: '2-digit',
                                                                              hour12: true,
                                                                          })
                                                                        : 'N/A'}
                                                                </span>
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <span
                                                                    className={clsx('flex flex-col pr-3 pl-4', {
                                                                        'text-green-500': history.type === 'income',
                                                                        'text-red-500': history.type === 'expense',
                                                                        'text-blue-500': history.type === 'transfer',
                                                                        'text-emerald-500': history.type === 'refund',
                                                                        'text-orange-500': history.type === 'withdrawal',
                                                                        'text-purple-500': history.type === 'gift',
                                                                        'text-gray-500': ![
                                                                            'income',
                                                                            'expense',
                                                                            'transfer',
                                                                            'refund',
                                                                            'withdrawal',
                                                                            'gift',
                                                                        ].includes(history.type),
                                                                    })}
                                                                >
                                                                    <span className="font-bold">
                                                                        {history.type.charAt(0).toUpperCase() + history.type.slice(1)}
                                                                    </span>
                                                                    <span
                                                                        className={clsx('text-sm', {
                                                                            'text-green-500/70': history.status === 'completed',
                                                                            'text-red-500/70': history.status === 'failed',
                                                                            'text-yellow-500/70': history.status === 'pending',
                                                                            'text-gray-500/70': !['completed', 'failed', 'pending'].includes(
                                                                                history.status,
                                                                            ),
                                                                        })}
                                                                    >
                                                                        {history.status.charAt(0).toUpperCase() + history.status.slice(1)}
                                                                    </span>
                                                                </span>
                                                                <span className="flex flex-col pr-5 pl-4 text-sm text-white/70">
                                                                    <span className="flex items-center justify-between text-sm font-bold">
                                                                        <span className="text-sm text-gray-400">
                                                                            {history.payment_method.charAt(0).toUpperCase() +
                                                                                history.payment_method.slice(1)}
                                                                        </span>
                                                                        <span className="flex items-center">
                                                                            {history.charge ? (
                                                                                <>
                                                                                    <DollarSign className="inline h-4 w-4" />
                                                                                    {Number(history.charge).toLocaleString()}
                                                                                </>
                                                                            ) : (
                                                                                'N/A'
                                                                            )}
                                                                        </span>
                                                                    </span>
                                                                    <span>{history.transaction_ref}</span>
                                                                </span>
                                                                <span>
                                                                    {history.attachment ? (
                                                                        <a
                                                                            href={history.attachment}
                                                                            target="_blank"
                                                                            rel="noopener noreferrer"
                                                                            className="text-blue-400 hover:underline"
                                                                        >
                                                                            View Attachment
                                                                        </a>
                                                                    ) : (
                                                                        'N/A'
                                                                    )}
                                                                </span>
                                                                <span
                                                                    className={clsx('flex items-center justify-between text-2xl font-bold', {
                                                                        'text-green-500/70': history.type === 'income',
                                                                        'text-red-500/70': history.type === 'expense',
                                                                        'text-blue-500/70': history.type === 'transfer',
                                                                        'text-emerald-500/70': history.type === 'refund',
                                                                        'text-orange-500/70': history.type === 'withdrawal',
                                                                        'text-purple-500/70': history.type === 'gift',
                                                                        'text-gray-500/70': ![
                                                                            'income',
                                                                            'expense',
                                                                            'transfer',
                                                                            'refund',
                                                                            'withdrawal',
                                                                            'gift',
                                                                        ].includes(history.type),
                                                                    })}
                                                                >
                                                                    <DollarSign className="inline h-4 w-4" />
                                                                    {Number(history.amount).toLocaleString()}
                                                                </span>
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryEdit(history)}
                                                                disabled={editingHistory?.id === history.id}
                                                                className={`${editingHistory?.id === history.id ? 'cursor-not-allowed bg-blue-100/50 opacity-50' : 'hover:bg-blue-100/50 hover:text-blue-600'}`}
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryDelete(history)}
                                                                disabled={!!editingHistory}
                                                                className={`${editingHistory ? 'cursor-not-allowed opacity-50' : 'hover:bg-red-100/50 hover:text-red-600'}`}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </div>
                                                    </div>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr>
                                                    <td colSpan={4} className="p-2 text-gray-400"></td>
                                                </tr>
                                            </tfoot>
                                        </table>
                                    ) : (
                                        <p className="text-gray-400">No transaction history available.</p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-400">No transaction selected.</p>
                        )}
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setShowOpen(false);
                                    setSelectedTransaction(null);
                                    setSelectedTransactionId(null);
                                    setEditingHistory(null);
                                    historyReset();
                                }}
                                className="border-gray-600 text-gray-300 hover:bg-gray-700"
                            >
                                Close
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <Dialog
                    open={historyOpen}
                    onOpenChange={(open) => {
                        setHistoryOpen(open);
                        if (!open) {
                            setSelectedTransactionId(null);
                            setSelectedTransaction(null);
                            setEditingHistory(null);
                            historyReset();
                        }
                    }}
                >
                    <DialogContent className="bg-gray-800 text-white sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle className="text-xl">Transaction and History Details</DialogTitle>
                            <DialogDescription className="text-gray-300">Select a transaction to view details and history</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="transaction_select" className="text-gray-300">
                                    Select Transaction
                                </Label>
                                <Select
                                    value={selectedTransactionId || ''}
                                    onValueChange={(value) => {
                                        setSelectedTransactionId(value);
                                        setEditingHistory(null);
                                        historyReset();
                                    }}
                                >
                                    <SelectTrigger className="border-gray-600 bg-gray-700 text-white">
                                        <SelectValue placeholder="Select a transaction" />
                                    </SelectTrigger>
                                    <SelectContent className="border-gray-600 bg-gray-800 text-white">
                                        {transactions.data.map((transaction) => (
                                            <SelectItem key={transaction.id} value={transaction.id.toString()}>
                                                {transaction.name}
                                                <span className="text-gray-500"> ({transaction.histories?.length || 0} histories)</span>
                                            </SelectItem>
                                        ))}
                                        {transactions.data.length === 0 && (
                                            <SelectItem value="" disabled>
                                                No transactions available
                                            </SelectItem>
                                        )}
                                    </SelectContent>
                                </Select>
                            </div>
                            {selectedTransactionId ? (
                                (() => {
                                    const transaction = transactions.data.find((t) => t.id.toString() === selectedTransactionId);
                                    if (!transaction) {
                                        return <p className="text-gray-400">Selected transaction not found.</p>;
                                    }
                                    return (
                                        <div className="space-y-4">
                                            <div>
                                                <h3 className="text-lg font-bold">Transaction Details</h3>
                                                <div className="mt-2 w-full rounded-full bg-gray-700">
                                                    {(() => {
                                                        const saved = parseFloat(transaction.saved_amount || '0');
                                                        const target = parseFloat(transaction.target_amount || '0');
                                                        const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                                        return (
                                                            <div
                                                                className="p-0.1 rounded-full text-center text-xs font-medium text-white"
                                                                style={{
                                                                    width: `${percent}%`,
                                                                    backgroundColor: transaction.color?.color_code || '#3b82f6',
                                                                }}
                                                            >
                                                                {percent}%
                                                            </div>
                                                        );
                                                    })()}
                                                </div>
                                                <div className="space-y-2">
                                                    <table className="w-full border-collapse text-left text-sm">
                                                        <tbody>
                                                            <tr>
                                                                <th className="p-1 text-gray-400">Name:</th>
                                                                <td className="p-1">{transaction.name}</td>
                                                                <th className="p-1 text-gray-400">Target Date:</th>
                                                                <td className="p-1">
                                                                    <span className="font-bold">
                                                                        {transaction.target_date
                                                                            ? new Date(transaction.target_date).toLocaleDateString('en-US', {
                                                                                  year: 'numeric',
                                                                                  month: 'short',
                                                                                  day: 'numeric',
                                                                              })
                                                                            : 'No date'}
                                                                    </span>
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <th className="p-1 text-gray-400">Target Amount:</th>
                                                                <td className="p-1">
                                                                    <DollarSign className="inline h-4 w-4" />
                                                                    {transaction.target_amount
                                                                        ? Number(transaction.target_amount).toLocaleString()
                                                                        : 'N/A'}
                                                                </td>
                                                                <th className="p-1 text-gray-400">Saved Amount:</th>
                                                                <td className="p-1">
                                                                    <DollarSign className="inline h-4 w-4" />
                                                                    {transaction.saved_amount
                                                                        ? Number(transaction.saved_amount).toLocaleString()
                                                                        : 'N/A'}
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <th className="p-1 text-gray-400">Note:</th>
                                                                <td className="p-1">{transaction.note || 'No note'}</td>
                                                                <th className="p-1 text-gray-400">Color:</th>
                                                                <td className="p-1">
                                                                    {transaction.color ? (
                                                                        <span
                                                                            className="rounded-2xl px-2 py-1"
                                                                            style={{ backgroundColor: transaction.color.color_code }}
                                                                        >
                                                                            {transaction.color.color_name || transaction.color.color_code}
                                                                        </span>
                                                                    ) : (
                                                                        'No color'
                                                                    )}
                                                                </td>
                                                            </tr>
                                                            <tr>
                                                                <th className="p-1 text-gray-400">Status:</th>
                                                                <td className="p-1">
                                                                    {transaction.status === 'inactive' ? (
                                                                        <span className="text-red-500">
                                                                            <XCircle className="mr-1 inline h-4 w-4" />
                                                                            Inactive
                                                                        </span>
                                                                    ) : (
                                                                        <span className="text-green-500">
                                                                            <CheckCircle className="mr-1 inline h-4 w-4" />
                                                                            Active
                                                                        </span>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold">Transaction History</h3>
                                                {transaction.histories?.length > 0 ? (
                                                    <div className="w-full border-collapse text-sm">
                                                        {transaction.histories.map((history) => (
                                                            <div
                                                                key={history.id}
                                                                className={`rounded-lg bg-gray-800 p-1 ${typeColors[history.type]}`}
                                                            >
                                                                <div className="flex items-center justify-between rounded-sm bg-gray-600 px-2 py-2">
                                                                    <div className="flex w-[90px] items-center">
                                                                        <span className="font-bold">
                                                                            {history.type.charAt(0).toUpperCase() + history.type.slice(1)}
                                                                        </span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[90px] items-center">
                                                                        <span className={history.date ? '' : 'text-gray-400'}>
                                                                            {history.date
                                                                                ? new Date(history.date).toLocaleDateString('en-US', {
                                                                                      year: 'numeric',
                                                                                      month: 'short',
                                                                                      day: 'numeric',
                                                                                  })
                                                                                : 'No date'}
                                                                        </span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[80px] items-center">
                                                                        <span className="ml-2">{history.time || 'N/A'}</span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[80px] items-center">
                                                                        <span className="ml-2">
                                                                            {history.payment_method.charAt(0).toUpperCase() +
                                                                                history.payment_method.slice(1)}
                                                                        </span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[80px] items-center">
                                                                        <span className="ml-2">
                                                                            <DollarSign className="inline h-4 w-4" />
                                                                            {Number(history.amount).toLocaleString()}
                                                                        </span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[80px] items-center">
                                                                        <span className="ml-2">
                                                                            {history.charge ? (
                                                                                <>
                                                                                    <DollarSign className="inline h-4 w-4" />
                                                                                    {Number(history.charge).toLocaleString()}
                                                                                </>
                                                                            ) : (
                                                                                'N/A'
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[80px] items-center">
                                                                        <span className="ml-2">
                                                                            {history.status.charAt(0).toUpperCase() + history.status.slice(1)}
                                                                        </span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex w-[100px] items-center">
                                                                        <span className="ml-2">{history.transaction_ref}</span>
                                                                    </div>
                                                                    <hr className="h-5 w-0.5 rounded-sm border-0 bg-gray-400 dark:bg-gray-500" />
                                                                    <div className="flex items-center">
                                                                        <span className="ml-2">
                                                                            {history.attachment ? (
                                                                                <a
                                                                                    href={history.attachment}
                                                                                    target="_blank"
                                                                                    rel="noopener noreferrer"
                                                                                    className="text-blue-400 hover:underline"
                                                                                >
                                                                                    View Attachment
                                                                                </a>
                                                                            ) : (
                                                                                <span className="text-gray-400">N/A</span>
                                                                            )}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        ))}
                                                        <div className="flex items-center justify-between p-2 text-gray-400">
                                                            <span>Total Histories: {transaction.histories.length}</span>
                                                            <span>
                                                                Total Amount: <DollarSign className="inline h-4 w-4" />
                                                                {transaction.histories
                                                                    .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                                    .toLocaleString()}
                                                            </span>
                                                            <span>
                                                                Total Charges: <DollarSign className="inline h-4 w-4" />
                                                                {transaction.histories
                                                                    .reduce((total, history) => total + (Number(history.charge) || 0), 0)
                                                                    .toLocaleString()}
                                                            </span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <p className="text-gray-400">No transaction history available.</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })()
                            ) : (
                                <p className="text-gray-400">Please select a transaction to view details.</p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button
                                variant="outline"
                                onClick={() => {
                                    setHistoryOpen(false);
                                    setSelectedTransactionId(null);
                                    setSelectedTransaction(null);
                                    setEditingHistory(null);
                                    historyReset();
                                }}
                                className="border-gray-600 text-gray-300 hover:bg-gray-700"
                            >
                                Close
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {transactions.data.map((transaction) => (
                        <div
                            key={transaction.id}
                            className="flex flex-col justify-between rounded-lg bg-gray-800 p-4 shadow transition-shadow hover:shadow-lg"
                        >
                            <div className="space-y-2">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-lg font-bold text-white">{transaction.name}</h3>
                                    <span
                                        className="rounded-full px-2 py-1 text-xs"
                                        style={{ backgroundColor: transaction.color?.color_code || '#3b82f6' }}
                                    >
                                        {transaction.color?.color_name || transaction.color?.color_code || 'No color'}
                                    </span>
                                </div>
                                <div className="flex items-center gap-2">
                                    {/* target amount - saved amount = actual amount */}
                                    <span className="text-gray-400">Actual Amount:</span>
                                    <span className="flex items-center">
                                        <DollarSign className="h-4 w-4" />
                                        {transaction.target_amount && transaction.saved_amount
                                            ? Number(transaction.target_amount - transaction.saved_amount).toLocaleString()
                                            : 'N/A'}
                                    </span>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400">Target Amount:</span>
                                        <span className="flex items-center">
                                            <DollarSign className="h-4 w-4" />
                                            {transaction.target_amount ? Number(transaction.target_amount).toLocaleString() : 'N/A'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400">Saved Amount:</span>
                                        <span className="flex items-center">
                                            <DollarSign className="h-4 w-4" />
                                            {transaction.saved_amount ? Number(transaction.saved_amount).toLocaleString() : 'N/A'}
                                        </span>
                                    </div>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400">Target Date:</span>
                                        <span>
                                            {transaction.target_date
                                                ? new Date(transaction.target_date).toLocaleDateString('en-US', {
                                                      year: 'numeric',
                                                      month: 'short',
                                                      day: 'numeric',
                                                  })
                                                : 'No date'}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-400">Status:</span>
                                        {transaction.status === 'inactive' ? (
                                            <span className="flex items-center text-red-500">
                                                <XCircle className="mr-1 h-4 w-4" />
                                                Inactive
                                            </span>
                                        ) : (
                                            <span className="flex items-center text-green-500">
                                                <CheckCircle className="mr-1 h-4 w-4" />
                                                Active
                                            </span>
                                        )}
                                    </div>
                                </div>
                                <div className="mt-2 w-full rounded-full bg-gray-700">
                                    {(() => {
                                        const saved = parseFloat(transaction.saved_amount || '0');
                                        const target = parseFloat(transaction.target_amount || '0');
                                        const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                        return (
                                            <div
                                                className="rounded-full p-0.5 text-center text-xs font-medium text-white"
                                                style={{
                                                    width: `${percent}%`,
                                                    backgroundColor: transaction.color?.color_code || '#3b82f6',
                                                }}
                                            >
                                                {percent}%
                                            </div>
                                        );
                                    })()}
                                </div>
                            </div>
                            <div className="mt-4 flex justify-end gap-2">
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleShow(transaction)}
                                    className="hover:bg-blue-100/50 hover:text-blue-600"
                                    title="View"
                                >
                                    <EyeIcon className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleEdit(transaction)}
                                    className="hover:bg-blue-100/50 hover:text-blue-600"
                                    title="Edit"
                                >
                                    <Pencil className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleDelete(transaction)}
                                    className="hover:bg-red-100/50 hover:text-red-600"
                                    title="Delete"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => handleHistory(transaction.id.toString())}
                                    className="hover:bg-gray-100/50 hover:text-gray-600"
                                    title="History"
                                >
                                    <History className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    ))}
                    {transactions.data.length === 0 && <p className="col-span-full p-4 text-center text-gray-400">No transactions found.</p>}
                </div>
                <div className="mt-4 flex items-center justify-between">
                    <Button
                        variant="outline"
                        disabled={transactions.current_page === 1}
                        onClick={() => handlePageChange(transactions.current_page! - 1)}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                    </Button>
                    <span className="text-gray-400">
                        Page {transactions.current_page ?? 1} of {transactions.last_page ?? 1}
                    </span>
                    <Button
                        variant="outline"
                        disabled={transactions.current_page === transactions.last_page}
                        onClick={() => handlePageChange(transactions.current_page! + 1)}
                        className="border-gray-600 text-gray-300 hover:bg-gray-700"
                    >
                        Next
                        <ChevronRight className="h-4 w-4" />
                    </Button>
                </div>
            </div>
        </AppLayout>
    );
}
