import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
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
    Gift,
    History,
    Pencil,
    PiggyBank,
    Plus,
    Scale,
    Search,
    Target,
    Trash2,
    TrendingDown,
    TrendingUp,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

// Helper function to convert hex color to RGB for rgba
const parseHexToRgb = (hex: string): string => {
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
};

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

const typesColors = {
    income: 'bg-green-500/50',
    expense: 'bg-red-500/50',
    gift: 'bg-purple-500/50',
    default: 'text-gray-500/70', // Fallback for unknown statuses
};
const statusColors = {
    completed: 'text-green-500/50',
    failed: 'text-red-500/50',
    pending: 'text-yellow-500/50',
    default: 'text-gray-500/50', // Fallback for unknown statuses
};

interface Color {
    id: number;
    color_name: string;
    color_code: string;
    color_slug?: string;
}

interface TransactionHistory {
    id: number;
    transaction_id: number;
    type: 'income' | 'expense' | 'gift';
    amount: string;
    payment_method: string;
    charge: string | null;
    status: 'pending' | 'completed' | 'failed';
    transaction_ref: string | null;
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
    gift: 'bg-purple-100/20 text-purple-400',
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
        type: 'income' | 'expense' | 'gift' | '';
        amount: string;
        payment_method: string;
        charge: string;
        transaction_ref: string;
        status: 'pending' | 'completed' | 'failed' | '';
        date: string;
        time: string;
        attachment: File | string;
        note: string;
    }>({
        transaction_id: 0,
        type: '',
        amount: '',
        payment_method: '',
        charge: '',
        transaction_ref: '',
        status: '',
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

    // Reset focus when dialogs close to fix unresponsiveness
    useEffect(() => {
        if (!isOpen && !historyOpen && !showOpen) {
            document.body.focus();
        }
    }, [isOpen, historyOpen, showOpen]);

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
                    },
                    preserveState: true,
                    preserveScroll: true,
                });
            }
        });
    };

    const handleHistoryEdit = (history: TransactionHistory) => {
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
            time: history.time && history.time.match(/^\d{2}:\d{2}:\d{2}$/) ? history.time.substring(0, 5) : '',
            attachment: '',
            note: history.note || '',
        });
        setShowOpen(true);
    };

    const handleHistorySubmit = (e: React.FormEvent<HTMLFormElement>, transactionId: number) => {
        e.preventDefault();
        if (!historyData.type) {
            toastMixin.fire({
                icon: 'error',
                title: 'Type is required',
                text: 'Please select a transaction type (income, expense, or gift).',
                animation: false,
            });
            return;
        }
        if (!historyData.amount || parseFloat(historyData.amount) <= 0) {
            toastMixin.fire({
                icon: 'error',
                title: 'Invalid amount',
                text: 'Amount must be a positive number.',
                animation: false,
            });
            return;
        }
        if (!historyData.payment_method) {
            toastMixin.fire({
                icon: 'error',
                title: 'Payment method is required',
                text: 'Please select a payment method.',
                animation: false,
            });
            return;
        }
        if (!historyData.status) {
            toastMixin.fire({
                icon: 'error',
                title: 'Status is required',
                text: 'Please select a status.',
                animation: false,
            });
            return;
        }
        const formattedData = {
            transaction_id: transactionId,
            type: historyData.type,
            amount: historyData.amount,
            payment_method: historyData.payment_method,
            charge: historyData.charge || null,
            transaction_ref: ['bkash', 'nagad', 'rocket', 'bank'].includes(historyData.payment_method) ? historyData.transaction_ref || null : null,
            status: historyData.status,
            date: historyData.date || null,
            time: historyData.time ? `${historyData.time}:00` : null,
            attachment: historyData.attachment instanceof File ? historyData.attachment : null,
            note: historyData.note || null,
        };
        if (editingHistory) {
            historyPut(route('transactions.history.update', editingHistory.id), {
                data: formattedData,
                onSuccess: () => {
                    historyReset();
                    setEditingHistory(null);
                    setHistoryData({
                        transaction_id: transactionId,
                        type: '',
                        amount: '',
                        payment_method: '',
                        charge: '',
                        transaction_ref: '',
                        status: '',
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
                },
                forceFormData: historyData.attachment instanceof File,
            });
        } else {
            historyPost(route('transactions.history.store'), {
                data: formattedData,
                onSuccess: () => {
                    historyReset();
                    setEditingHistory(null);
                    setHistoryData({
                        transaction_id: transactionId,
                        type: '',
                        amount: '',
                        payment_method: '',
                        charge: '',
                        transaction_ref: '',
                        status: '',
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

    const handleHistory = (transaction: Transaction) => {
        setSelectedTransactionId(transaction.id.toString());
        setSelectedTransaction(transaction);
        setHistoryData('transaction_id', transaction.id);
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
                            <Button
                                variant={statusFilter === 'all' ? 'default' : 'outline'}
                                onClick={() => handleFilterChange('all')}
                                className={clsx(
                                    'border-gray-600 text-white',
                                    statusFilter === 'all' ? 'bg-gray-600 hover:bg-gray-700' : 'hover:bg-gray-700',
                                )}
                            >
                                All
                            </Button>
                            <Button
                                variant={statusFilter === 'active' ? 'default' : 'outline'}
                                onClick={() => handleFilterChange('active')}
                                className={clsx(
                                    'border-gray-600 text-white',
                                    statusFilter === 'active' ? 'bg-green-600 hover:bg-green-700' : 'hover:bg-gray-700',
                                )}
                            >
                                Active
                            </Button>
                            <Button
                                variant={statusFilter === 'inactive' ? 'default' : 'outline'}
                                onClick={() => handleFilterChange('inactive')}
                                className={clsx(
                                    'border-gray-600 text-white',
                                    statusFilter === 'inactive' ? 'bg-yellow-600 hover:bg-yellow-700' : 'hover:bg-gray-700',
                                )}
                            >
                                InActive
                            </Button>
                            <Button
                                            onClick={() => {
                                                setHistoryOpen(true);
                                                setSelectedTransactionId(null);
                                                setSelectedTransaction(null);
                                                historyReset();
                                            }}
                                            className="bg-gray-600 text-white hover:bg-gray-700"
                                        >
                                            <History className="h-4 w-4" />
                                            History
                                        </Button>
                            <Dialog open={isOpen} onOpenChange={setIsOpen} onInteractOutside={() => setIsOpen(false)}>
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
                        <div className="flex w-full items-end pt-4">
                            <div className="flex w-full items-center gap-2">
                                <form onSubmit={handleSearch} className="relative flex-1">
                                    <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                                    <Input
                                        placeholder="Search transactions..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="border-gray-600 bg-gray-700 pl-10 text-white"
                                    />
                                </form>
                                <Select value={dateFilter} onValueChange={handleDateFilterChange}>
                                    <SelectTrigger className="w-[180px] border-gray-600 bg-gray-700 text-white">
                                        <SelectValue placeholder="Select date filter" />
                                    </SelectTrigger>
                                    <SelectContent className="border-gray-600 bg-gray-800 text-white">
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
                                            <SelectItem key={option.value} value={option.value}>
                                                {option.label}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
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
                    onInteractOutside={() => setShowOpen(false)}
                >
                    <DialogContent className="bg-gray-800 text-white sm:max-w-[1000px]">
                        <DialogHeader className=' bg-gray-900 rounded-lg p-2 shadow-lg'>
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
                                                    const gift = selectedTransaction.histories
                                                        ? selectedTransaction.histories
                                                              .filter((history) => history.type === 'gift')
                                                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                        : 0;
                                                    const totalForProgress = saved + gift; // Combine saved and gift amounts
                                                    const percent = target > 0 ? Math.min(100, Math.round((totalForProgress / target) * 100)) : 0;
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
                                <div className="flex-1">
                                    <div className="space-y-2 bg-gray-900 rounded-lg p-4 shadow-lg">
                                        <table className="w-full border-collapse text-left text-sm">
                                            <tbody>
                                                <tr>
                                                    <th className="p-1 text-gray-400">Name:</th>
                                                    <td className="p-1">{selectedTransaction.name}</td>
                                                    <th className="p-1 text-gray-400">Goal Date:</th>
                                                    <td className="p-1">
                                                            {/* Current date to Target Date count */}
                                                            <span>
                                                        <span className="text-gray-400">Current Date:</span>
                                                        <span className="font-bold">
                                                            {selectedTransaction.current_date
                                                                ? new Date(selectedTransaction.current_date).toLocaleDateString('en-US', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                })
                                                                : 'No date'}
                                                            </span>
                                                        </span>
                                                        <br />
                                                        <span className="text-gray-400">Target Date:</span>
                                                        {/* Target Date */}
                                                        <span className="font-bold">
                                                            {selectedTransaction.target_date
                                                                ? new Date(selectedTransaction.target_date).toLocaleDateString('en-US', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                })
                                                                : 'No date'}
                                                        </span>

                                                        <br />
                                                        {/* current date to target date how manys days due, if days gone and due ture then red, or days due but amount paid then green and show a message, show hou many month date and year */}
                                                        {selectedTransaction.current_date && selectedTransaction.target_date && (
                                                            (() => {
                                                                const currentDate = new Date(selectedTransaction.current_date);
                                                                const targetDate = new Date(selectedTransaction.target_date);
                                                                const timeDiff = targetDate.getTime() - currentDate.getTime();
                                                                const dayDiff = Math.ceil(timeDiff / (1000 * 3600 * 24));
                                                                const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                                const target = parseFloat(selectedTransaction.target_amount || '0');
                                                                if (dayDiff > 0) {
                                                                    return (
                                                                        <span className="text-green-500">
                                                                            {dayDiff} day{dayDiff !== 1 ? 's' : ''} left
                                                                        </span>
                                                                    );
                                                                } else if (dayDiff < 0) {
                                                                    if (saved >= target && target !== 0) {
                                                                        return (
                                                                            <span className="text-green-500">
                                                                                Goal met {Math.abs(dayDiff)} day{Math.abs(dayDiff) !== 1 ? 's' : ''} ago
                                                                            </span>
                                                                        );
                                                                    } else {
                                                                        return (
                                                                            <span className="text-red-500">
                                                                                Overdue by {Math.abs(dayDiff)} day{Math.abs(dayDiff) !== 1 ? 's' : ''}!
                                                                            </span>
                                                                        );
                                                                    }
                                                                } else {
                                                                    if (saved >= target && target !== 0) {
                                                                        return <span className="text-green-500">Goal met today!</span>;
                                                                    } else {
                                                                        return <span className="text-red-500">Due today!</span>;
                                                                    }
                                                                }
                                                            })()
                                                        )}


                                                    </td>
                                                </tr>
                                                <tr>
                                                    <th className="p-1 text-gray-400">
                                                        <Target
                                                            className={clsx('inline h-4 w-4 mr-1', {
                                                                'text-green-500': (() => {
                                                                    const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                                    const totalGift = selectedTransaction.histories
                                                                        ? selectedTransaction.histories
                                                                            .filter((history) => history.type === 'gift')
                                                                            .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                        : 0;
                                                                    const totalSaved = saved + totalGift;
                                                                    const target = parseFloat(selectedTransaction.target_amount || '0');
                                                                    return target !== 0 && !isNaN(target) && !isNaN(saved) && (totalSaved / target) * 100 >= 100;
                                                                })(),
                                                                'text-red-500': (() => {
                                                                    const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                                    const totalGift = selectedTransaction.histories
                                                                        ? selectedTransaction.histories
                                                                            .filter((history) => history.type === 'gift')
                                                                            .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                        : 0;
                                                                    const totalSaved = saved + totalGift;
                                                                    const target = parseFloat(selectedTransaction.target_amount || '0');
                                                                    return target !== 0 && !isNaN(target) && !isNaN(saved) && (totalSaved / target) * 100 < 100;
                                                                })(),
                                                                'text-gray-400': (() => {
                                                                    const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                                    const target = parseFloat(selectedTransaction.target_amount || '0');
                                                                    return target === 0 || isNaN(target) || isNaN(saved);
                                                                })(),
                                                            })}
                                                        />Goal:
                                                    </th>
                                                    <td className="p-1">

                                                        {selectedTransaction.target_amount
                                                            ? Number(selectedTransaction.target_amount).toLocaleString()
                                                            : 'N/A'}
                                                        <span className="ml-2">
                                                            {(() => {
                                                                const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                                const totalGift = selectedTransaction.histories
                                                                    ? selectedTransaction.histories
                                                                        .filter((history) => history.type === 'gift')
                                                                        .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                    : 0;
                                                                const totalSaved = saved + totalGift;
                                                                const target = parseFloat(selectedTransaction.target_amount || '0');
                                                                if (target === 0 || isNaN(target) || isNaN(saved)) {
                                                                    return 'N/A';
                                                                }
                                                                const percent = (totalSaved / target) * 100;
                                                                const isAboveTarget = percent >= 100;
                                                                return (
                                                                    <span
                                                                        className={clsx('inline-flex items-center', {
                                                                            'text-green-500': isAboveTarget,
                                                                            'text-red-500': !isAboveTarget,
                                                                        })}
                                                                    >
                                                                        {isAboveTarget ? '+' : '-'}{Math.abs(percent - 100).toFixed(2)}%
                                                                    </span>
                                                                );
                                                            })()}
                                                        </span>
                                                    </td>
                                                    <th className="p-1 text-gray-400">
                                                        <PiggyBank
                                                                            className={clsx('inline h-4 w-4 mr-1', {
                                                                                'text-red-500':
                                                                                    parseFloat(selectedTransaction.saved_amount || '0') +
                                                                                        (selectedTransaction.histories
                                                                                            ? selectedTransaction.histories
                                                                                                .filter((history) => history.type === 'gift')
                                                                                                .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                            : 0) <
                                                                                    parseFloat(selectedTransaction.target_amount || '0'),
                                                                                'text-green-500':
                                                                                    parseFloat(selectedTransaction.saved_amount || '0') +
                                                                                        (selectedTransaction.histories
                                                                                            ? selectedTransaction.histories
                                                                                                .filter((history) => history.type === 'gift')
                                                                                                .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                            : 0) >
                                                                                    parseFloat(selectedTransaction.target_amount || '0'),
                                                                                'text-gray-400':
                                                                                    parseFloat(selectedTransaction.saved_amount || '0') +
                                                                                        (selectedTransaction.histories
                                                                                            ? selectedTransaction.histories
                                                                                                .filter((history) => history.type === 'gift')
                                                                                                .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                            : 0) ===
                                                                                        parseFloat(selectedTransaction.target_amount || '0') ||
                                                                                    isNaN(parseFloat(selectedTransaction.saved_amount || '0')) ||
                                                                                    isNaN(parseFloat(selectedTransaction.target_amount || '0')),
                                                                            })}
                                                                        />
                                                        Savings:
                                                    </th>
                                                    <td className="p-1">
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <span
                                                                        className={clsx({
                                                                            'text-red-500':
                                                                                parseFloat(selectedTransaction.saved_amount || '0') +
                                                                                    (selectedTransaction.histories
                                                                                        ? selectedTransaction.histories
                                                                                            .filter((history) => history.type === 'gift')
                                                                                            .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                        : 0) <
                                                                                parseFloat(selectedTransaction.target_amount || '0'),
                                                                            'text-green-500':
                                                                                parseFloat(selectedTransaction.saved_amount || '0') +
                                                                                    (selectedTransaction.histories
                                                                                        ? selectedTransaction.histories
                                                                                            .filter((history) => history.type === 'gift')
                                                                                            .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                        : 0) >
                                                                                parseFloat(selectedTransaction.target_amount || '0'),
                                                                            'text-gray-400':
                                                                                parseFloat(selectedTransaction.saved_amount || '0') +
                                                                                    (selectedTransaction.histories
                                                                                        ? selectedTransaction.histories
                                                                                            .filter((history) => history.type === 'gift')
                                                                                            .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                        : 0) ===
                                                                                    parseFloat(selectedTransaction.target_amount || '0') ||
                                                                                isNaN(parseFloat(selectedTransaction.saved_amount || '0')) ||
                                                                                isNaN(parseFloat(selectedTransaction.target_amount || '0')),
                                                                        })}
                                                                    >
                                                                        {(() => {
                                                                            const saved = parseFloat(selectedTransaction.saved_amount || '0');
                                                                            const totalGift = selectedTransaction.histories
                                                                                ? selectedTransaction.histories
                                                                                    .filter((history) => history.type === 'gift')
                                                                                    .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                                                                : 0;
                                                                            return Number(saved + totalGift).toLocaleString();
                                                                        })()}
                                                                    </span>
                                                                </TooltipTrigger>
                                                                <TooltipContent className="bg-gray-700 text-white">
                                                                    <p>Savings = Original Saved Amount + Total Gift</p>
                                                                    <p>Shows total savings including gift contributions.</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
                                                    </td>
                                                </tr>
                                                <tr>
                                                    <th className="p-1 text-gray-400">
                                                        <Gift className="inline h-4 w-4 mr-1 text-gray-400" />
                                                        Gifts:
                                                    </th>
                                                    <td className="p-1">
                                                        {selectedTransaction.histories
                                                            ? selectedTransaction.histories
                                                                .filter((history) => history.type === 'gift')
                                                                .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                                .toLocaleString()
                                                            : 'N/A'}
                                                    </td>
                                                    <th className="p-1 text-gray-400">
                                                        <Scale
                                                        className={clsx('inline h-4 w-4 mr-1', {
                                                            'text-red-500':
                                                            selectedTransaction.saved_amount &&
                                                            selectedTransaction.target_amount &&
                                                            parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount) < 0,
                                                            'text-green-500':
                                                            selectedTransaction.saved_amount &&
                                                            selectedTransaction.target_amount &&
                                                            parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount) > 0,
                                                            'text-gray-400':
                                                            !selectedTransaction.saved_amount ||
                                                            !selectedTransaction.target_amount ||
                                                            (selectedTransaction.saved_amount &&
                                                                selectedTransaction.target_amount &&
                                                                parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount) === 0),
                                                            })}
                                                        />
                                                        Remaining:
                                                    </th>
                                                    <td className="p-1">
                                                        <TooltipProvider>
                                                            <Tooltip>
                                                                <TooltipTrigger asChild>
                                                                    <span
                                                                        className={clsx({
                                                                            'text-red-500':
                                                                                selectedTransaction.saved_amount &&
                                                                                selectedTransaction.target_amount &&
                                                                                parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount) < 0,
                                                                            'text-green-500':
                                                                                selectedTransaction.saved_amount &&
                                                                                selectedTransaction.target_amount &&
                                                                                parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount) > 0,
                                                                            'text-gray-400':
                                                                                !selectedTransaction.saved_amount ||
                                                                                !selectedTransaction.target_amount ||
                                                                                (selectedTransaction.saved_amount &&
                                                                                    selectedTransaction.target_amount &&
                                                                                    parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount) === 0),
                                                                        })}
                                                                    >
                                                                        {selectedTransaction.target_amount && selectedTransaction.saved_amount
                                                                            ? Number(
                                                                                parseFloat(selectedTransaction.saved_amount) - parseFloat(selectedTransaction.target_amount),
                                                                            ).toLocaleString()
                                                                            : 'N/A'}
                                                                    </span>
                                                                </TooltipTrigger>
                                                                <TooltipContent className="bg-gray-700 text-white">
                                                                    <p>Remaining = Saved Amount - Goal Amount</p>
                                                                    <p>Positive if savings exceed goal, negative if below goal.</p>
                                                                </TooltipContent>
                                                            </Tooltip>
                                                        </TooltipProvider>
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
                                                    <td className="p-1"></td>
                                                    <td className="p-1"></td>
                                                </tr>
                                            </tbody>
                                        </table>
                                    </div>
                                    <div className="mt-4 space-y-4 bg-gray-900 rounded-lg shadow-lg p-4">
                                        <h3 className="text-lg font-bold">{editingHistory ? 'Edit' : 'Add'} Transaction History</h3>
                                        <form className="rounded-sm text-sm" onSubmit={(e) => handleHistorySubmit(e, selectedTransaction.id)}>
                                            <Tabs
                                                value={historyData.type}
                                                onValueChange={(value) => setHistoryData('type', value as 'income' | 'expense' | 'gift')}
                                                className="w-full"
                                            >
                                                <TabsList className="grid w-full grid-cols-3 gap-2 bg-gray-700">
                                                    {['income', 'expense', 'gift'].map((type) => (
                                                        <TabsTrigger
                                                            key={type}
                                                            value={type}
                                                            className={clsx('rounded-sm text-gray-300 data-[state=active]:font-bold', {
                                                                'data-[state=active]:bg-green-500/50 data-[state=active]:text-white':
                                                                    type === 'income',
                                                                'data-[state=active]:bg-red-500/50 data-[state=active]:text-white':
                                                                    type === 'expense',
                                                                'data-[state=active]:bg-purple-500/50 data-[state=active]:text-white':
                                                                    type === 'gift',
                                                            })}
                                                        >
                                                            {type.charAt(0).toUpperCase() + type.slice(1)}
                                                        </TabsTrigger>
                                                    ))}
                                                </TabsList>
                                            </Tabs>
                                            <div
                                                className={clsx('mt-2 grid grid-cols-1 gap-4 rounded p-3 text-white md:grid-cols-2', {
                                                    'bg-green-500/50': historyData.type === 'income',
                                                    'bg-red-500/50': historyData.type === 'expense',
                                                    'bg-purple-500/50': historyData.type === 'gift',
                                                })}
                                            >
                                                <div>
                                                    <Label htmlFor="amount" className="text-gray-300">
                                                        Amount
                                                    </Label>
                                                    <Input
                                                        id="amount"
                                                        type="number"
                                                        step="0.01"
                                                        min="0.01"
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
                                            <div className="flex gap-2 justify-end mt-2">
                                                <Button type="submit" disabled={historyProcessing} className="bg-blue-600 hover:bg-blue-700 text-white">
                                                    {historyProcessing
                                                        ? editingHistory
                                                            ? 'Updating...'
                                                            : 'Adding...'
                                                        : editingHistory
                                                          ? 'Update History'
                                                          : 'Add History'}
                                                </Button>
                                                <Button
                                                    variant="outline"
                                                    onClick={() => {
                                                        historyReset();
                                                        setEditingHistory(null);
                                                        setHistoryData({
                                                            transaction_id: selectedTransaction?.id || 0,
                                                            type: '',
                                                            amount: '',
                                                            payment_method: '',
                                                            charge: '',
                                                            transaction_ref: '',
                                                            status: '',
                                                            date: '',
                                                            time: '',
                                                            attachment: '',
                                                            note: '',
                                                        });
                                                    }}
                                                    className="border-none text-gray-300 hover:bg-gray-700"
                                                >
                                                    Cancel
                                                </Button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                                <div className="mt-4 overflow-x-auto max-h-[630px] rounded-lg shadow-lg bg-gray-900 p-4 [&::-webkit-scrollbar]:w-1 [&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-500 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:rounded-full dark:[&::-webkit-scrollbar-track]:bg-neutral-800 dark:[&::-webkit-scrollbar-thumb]:bg-neutral-500">
                                    <h3 className=" justify-between text-sm font-bold text-gray-300 mb-3">
                                        Transaction History
                                        <span className="text-xs text-gray-400">
                                            {' '}-{' '}
                                            <span>Total Histories: {selectedTransaction.histories.length}</span> :{' '}
                                            <span className="text-yellow-500/70">
                                                <DollarSign className="inline h-3 w-3" />
                                                {selectedTransaction.histories
                                                    .filter((history) => history.type === 'expense')
                                                    .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                    .toLocaleString()}
                                            </span>
                                            {' '} : {' '}
                                            <span className="text-green-500/70">
                                                <DollarSign className="inline h-3 w-3" />
                                                    {selectedTransaction.histories
                                                    .filter((history) => history.type === 'income')
                                                    .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                    .toLocaleString()}
                                            </span>
                                        </span>
                                    </h3>
                                    {selectedTransaction.histories?.length > 0 ? (
                                        <table className="w-full border-collapse">
                                            <tbody>
                                                {selectedTransaction.histories.map((history) => (
                                                    <div
                                                        key={history.id}
                                                        className={clsx(
                                                            'mb-2 flex items-center justify-between rounded-lg border-l-4 bg-gray-800 text-white',
                                                            {
                                                                'border-green-500/50 text-green-500': history.type === 'income',
                                                                'border-red-500/50 text-red-500': history.type === 'expense',
                                                                'border-purple-500/50 text-purple-500': history.type === 'gift',
                                                            },
                                                            // typeColors[history.type],
                                                        )}
                                                    >
                                                        <div className="flex w-full items-center space-x-4">

                                                            <div className="flex items-center justify-between w-full">

                                                                <span className="flex flex-col pl-4">
                                                                    <span className="flex items-center justify-between text-[14px] font-bold">
                                                                        {history.date
                                                                            ? new Date(history.date).toLocaleDateString('en-US', {
                                                                                  year: 'numeric',
                                                                                  month: 'short',
                                                                                  day: 'numeric',
                                                                              })
                                                                            : 'N/A'}
                                                                    </span>
                                                                    <span
                                                                        className={clsx(
                                                                            'inline-flex items-center rounded-full text-[14px] font-medium capitalize text-gray-500',
                                                                        )}
                                                                    >
                                                                        {history.type}
                                                                    </span>
                                                                    <span className="text-sm text-gray-400">
                                                                        {history.payment_method.charAt(0).toUpperCase() +
                                                                        history.payment_method.slice(1)}
                                                                    </span>

                                                                    {/* last transaction to latest transaction how many how many amount percentage up or down  */}

                                                                </span>
                                                                <span className="flex flex-col text-sm text-white/70">

                                                                    <span className='text-white/70'>
                                                                        <span className="text-[10px]">trxID: {history.transaction_ref || 'N/A'}</span>
                                                                    </span>
                                                                    <span
                                                                        className={clsx('flex items-center justify-end text-[20px] font-bold', {
                                                                            'text-green-500/70': history.type === 'income',
                                                                            'text-red-500/70': history.type === 'expense',
                                                                            'text-purple-500/70': history.type === 'gift',
                                                                        })}
                                                                    >
                                                                        <DollarSign className="inline h-4 w-4" />
                                                                        {Number(history.amount).toLocaleString()}
                                                                    </span>

                                                                    <span className="text-sm text-gray-400">
                                                                        {(() => {
                                                                            const currentIndex = selectedTransaction.histories.findIndex(
                                                                                (h) => h.id === history.id,
                                                                            );
                                                                            if (
                                                                                currentIndex === 0 ||
                                                                                !selectedTransaction.histories[currentIndex - 1]
                                                                            ) {
                                                                                return '--';
                                                                            }
                                                                            const currentAmount = parseFloat(history.amount) || 0;
                                                                            const previousAmount =
                                                                                parseFloat(selectedTransaction.histories[currentIndex - 1].amount) ||
                                                                                0;
                                                                            if (previousAmount === 0) {
                                                                                return '--';
                                                                            }
                                                                            const percentChange =
                                                                                ((currentAmount - previousAmount) / previousAmount) * 100;
                                                                            const isIncrease = percentChange > 0;
                                                                            return (
                                                                                <span
                                                                                    className={clsx('inline-flex items-center', {
                                                                                        'text-green-500/80': isIncrease,
                                                                                        'text-red-500/80': !isIncrease && percentChange !== 0,
                                                                                    })}
                                                                                >
                                                                                    {isIncrease ? (
                                                                                        <TrendingUp className="mr-1 h-3 w-3" />
                                                                                    ) : percentChange < 0 ? (
                                                                                        <TrendingDown className="mr-1 h-3 w-3" />
                                                                                    ) : null}
                                                                                    {isIncrease ? '+' : percentChange < 0 ? '-' : ''}
                                                                                    {Math.abs(percentChange).toFixed(2)}%
                                                                                </span>
                                                                            );
                                                                        })()}
                                                                    </span>
                                                                </span>
                                                                {/* <span>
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
                                                                </span> */}
                                                            </div>
                                                        </div>
                                                        <div>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryEdit(history)}
                                                                disabled={editingHistory?.id === history.id}
                                                                className={clsx({
                                                                    'cursor-not-allowed bg-blue-100/50 opacity-50': editingHistory?.id === history.id,
                                                                    'hover:bg-blue-100/50 hover:text-blue-600': editingHistory?.id !== history.id,
                                                                })}
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryDelete(history)}
                                                                disabled={!!editingHistory}
                                                                className={clsx({
                                                                    'cursor-not-allowed opacity-50': !!editingHistory,
                                                                    'hover:bg-red-100/50 hover:text-red-600': !editingHistory,
                                                                })}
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
                    onInteractOutside={() => setHistoryOpen(false)}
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
                                                                <th className="p-1 text-gray-400">Total Amount:</th>
                                                                <td className="p-1">
                                                                    <DollarSign className="inline h-4 w-4" />
                                                                    {transaction.histories
                                                                        ? transaction.histories
                                                                              .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                                              .toLocaleString()
                                                                        : 'N/A'}
                                                                </td>
                                                                <th className="p-1 text-gray-400">Balance:</th>
                                                                <td className="p-1">
                                                                    <TooltipProvider>
                                                                        <Tooltip>
                                                                            <TooltipTrigger asChild>
                                                                                <span>
                                                                                    <DollarSign className="inline h-4 w-4" />
                                                                                    {transaction.target_amount && transaction.saved_amount
                                                                                        ? Number(
                                                                                              transaction.saved_amount - transaction.target_amount,
                                                                                          ).toLocaleString()
                                                                                        : 'N/A'}
                                                                                </span>
                                                                            </TooltipTrigger>
                                                                            <TooltipContent className="bg-gray-700 text-white">
                                                                                <p>Balance = Saved Amount - Target Amount</p>
                                                                                <p>
                                                                                    Positive if savings exceed expenses, negative if expenses exceed
                                                                                    savings.
                                                                                </p>
                                                                            </TooltipContent>
                                                                        </Tooltip>
                                                                    </TooltipProvider>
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
                                                                <td className="p-1"></td>
                                                                <td className="p-1"></td>
                                                            </tr>
                                                        </tbody>
                                                    </table>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })()
                            ) : (
                                <p className="text-gray-400">No transaction selected.</p>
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
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {transactions.data.map((transaction) => (
                        <div key={transaction.id} className="relative flex flex-col rounded-lg border border-gray-700 bg-gray-800 p-4 shadow-sm">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    {transaction.icon ? (
                                        <img src={transaction.icon} alt="icon" className="h-8 w-8 rounded-full" />
                                    ) : (
                                        <div
                                            className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-600"
                                            style={{
                                                backgroundColor: transaction.color?.color_code
                                                    ? `rgba(${parseHexToRgb(transaction.color.color_code)}, 0.3)`
                                                    : 'rgba(59, 130, 246, 0.4)', // #3b82f6 with 40% opacity
                                            }}
                                        >
                                            <span className="text-sm font-bold">{transaction.name.charAt(0).toUpperCase()}</span>
                                        </div>
                                    )}
                                    <div>
                                        <h3 className="text-base font-bold">{transaction.name}</h3>
                                        <p className="text-sm text-gray-400">{transaction.note || 'No note'}</p>
                                    </div>
                                </div>
                                <div className="ml-auto flex gap-1 rounded-sm p-1 hover:bg-gray-400/20">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEdit(transaction)}
                                        className="h-6 w-6 hover:bg-blue-100/20 hover:text-blue-400"
                                        title="Edit"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleShow(transaction)}
                                        className="hover:text-blue-4=00 h-6 w-6 hover:bg-blue-100/20"
                                        title="Show"
                                    >
                                        <EyeIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(transaction)}
                                        className="h-6 w-6 hover:bg-red-100/20 hover:text-red-400"
                                        title="Delete"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleHistory(transaction)}
                                        className="h-6 w-6 hover:bg-gray-100/20 hover:text-gray-400"
                                        title="History"
                                    >
                                        <History className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                           <div className="mt-2 flex items-center justify-between">
    <div className="flex items-center gap-2">
        <Target
            className={clsx('h-4 w-4', {
                'text-green-500': (() => {
                    const saved = parseFloat(transaction.saved_amount || '0');
                    const totalGift = transaction.histories
                        ? transaction.histories
                              .filter((history) => history.type === 'gift')
                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                        : 0;
                    const totalSaved = saved + totalGift;
                    const target = parseFloat(transaction.target_amount || '0');
                    return target !== 0 && !isNaN(target) && !isNaN(saved) && (totalSaved / target) * 100 >= 100;
                })(),
                'text-red-500': (() => {
                    const saved = parseFloat(transaction.saved_amount || '0');
                    const totalGift = transaction.histories
                        ? transaction.histories
                              .filter((history) => history.type === 'gift')
                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                        : 0;
                    const totalSaved = saved + totalGift;
                    const target = parseFloat(transaction.target_amount || '0');
                    return target !== 0 && !isNaN(target) && !isNaN(saved) && (totalSaved / target) * 100 < 100;
                })(),
                'text-gray-400': (() => {
                    const saved = parseFloat(transaction.saved_amount || '0');
                    const target = parseFloat(transaction.target_amount || '0');
                    return target === 0 || isNaN(target) || isNaN(saved);
                })(),
            })}
        />
        <div className="flex flex-col">
            <span className="text-sm text-gray-400">
                Goal: {transaction.target_amount ? Number(transaction.target_amount).toLocaleString() : 'N/A'}
            </span>
            <span className="text-[12px] ml-2">
                {(() => {
                    const saved = parseFloat(transaction.saved_amount || '0');
                    const totalGift = transaction.histories
                        ? transaction.histories
                              .filter((history) => history.type === 'gift')
                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                        : 0;
                    const totalSaved = saved + totalGift;
                    const target = parseFloat(transaction.target_amount || '0');
                    if (target === 0 || isNaN(target) || isNaN(saved)) {
                        return 'N/A';
                    }
                    const percent = (totalSaved / target) * 100;
                    const isAboveTarget = percent >= 100;
                    return (
                        <span
                            className={clsx('inline-flex items-center', {
                                'text-green-500': isAboveTarget,
                                'text-red-500': !isAboveTarget,
                            })}
                        >
                            {isAboveTarget ? '+' : '-'}{Math.abs(percent - 100).toFixed(2)}%
                        </span>
                    );
                })()}
            </span>
        </div>
    </div>
    <div className="flex items-center gap-2">
        <PiggyBank
            className={clsx('h-4 w-4', {
                'text-red-500':
                    parseFloat(transaction.saved_amount || '0') +
                        (transaction.histories
                            ? transaction.histories
                                  .filter((history) => history.type === 'gift')
                                  .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                            : 0) <
                    parseFloat(transaction.target_amount || '0'),
                'text-green-500':
                    parseFloat(transaction.saved_amount || '0') +
                        (transaction.histories
                            ? transaction.histories
                                  .filter((history) => history.type === 'gift')
                                  .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                            : 0) >
                    parseFloat(transaction.target_amount || '0'),
                'text-gray-400':
                    parseFloat(transaction.saved_amount || '0') +
                        (transaction.histories
                            ? transaction.histories
                                  .filter((history) => history.type === 'gift')
                                  .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                            : 0) ===
                        parseFloat(transaction.target_amount || '0') ||
                    isNaN(parseFloat(transaction.saved_amount || '0')) ||
                    isNaN(parseFloat(transaction.target_amount || '0')),
            })}
        />
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span
                        className={clsx('text-sm', {
                            'text-red-500':
                                parseFloat(transaction.saved_amount || '0') +
                                    (transaction.histories
                                        ? transaction.histories
                                              .filter((history) => history.type === 'gift')
                                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                        : 0) <
                                parseFloat(transaction.target_amount || '0'),
                            'text-green-500':
                                parseFloat(transaction.saved_amount || '0') +
                                    (transaction.histories
                                        ? transaction.histories
                                              .filter((history) => history.type === 'gift')
                                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                        : 0) >
                                parseFloat(transaction.target_amount || '0'),
                            'text-gray-400':
                                parseFloat(transaction.saved_amount || '0') +
                                    (transaction.histories
                                        ? transaction.histories
                                              .filter((history) => history.type === 'gift')
                                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                        : 0) ===
                                    parseFloat(transaction.target_amount || '0') ||
                                isNaN(parseFloat(transaction.saved_amount || '0')) ||
                                isNaN(parseFloat(transaction.target_amount || '0')),
                        })}
                    >
                        Savings:{' '}
                        {(() => {
                            const saved = parseFloat(transaction.saved_amount || '0');
                            const totalGift = transaction.histories
                                ? transaction.histories
                                      .filter((history) => history.type === 'gift')
                                      .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                : 0;
                            return Number(saved + totalGift).toLocaleString();
                        })()}
                    </span>
                </TooltipTrigger>
                <TooltipContent className="bg-gray-700 text-white">
                    <p>Savings = Original Saved Amount + Total Gift</p>
                    <p>Shows total savings including gift contributions.</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    </div>
</div>
<div className="mt-2 flex items-center justify-between">
    <div className="flex items-center gap-2">
        <Scale
            className={clsx('h-4 w-4', {
                'text-red-500':
                    transaction.saved_amount &&
                    transaction.target_amount &&
                    parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount) < 0,
                'text-green-500':
                    transaction.saved_amount &&
                    transaction.target_amount &&
                    parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount) > 0,
                'text-gray-400':
                    !transaction.saved_amount ||
                    !transaction.target_amount ||
                    (transaction.saved_amount &&
                        transaction.target_amount &&
                        parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount) === 0),
            })}
        />
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <span
                        className={clsx('text-sm', {
                            'text-red-500':
                                transaction.saved_amount &&
                                transaction.target_amount &&
                                parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount) < 0,
                            'text-green-500':
                                transaction.saved_amount &&
                                transaction.target_amount &&
                                parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount) > 0,
                            'text-gray-400':
                                !transaction.saved_amount ||
                                !transaction.target_amount ||
                                (transaction.saved_amount &&
                                    transaction.target_amount &&
                                    parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount) === 0),
                        })}
                    >
                        Remaining:{' '}
                        {transaction.target_amount && transaction.saved_amount
                            ? Number(
                                  parseFloat(transaction.saved_amount) - parseFloat(transaction.target_amount),
                              ).toLocaleString()
                            : 'N/A'}
                    </span>
                </TooltipTrigger>
                <TooltipContent className="bg-gray-700 text-white">
                    <p>Remaining = Saved Amount - Goal Amount</p>
                    <p>Positive if savings exceed goal, negative if below goal.</p>
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    </div>
    <div className="flex items-center gap-2">
        <Gift className="h-4 w-4 text-gray-400" />
        <span className="text-sm text-gray-400">
            Gifts:{' '}
            {transaction.histories
                ? transaction.histories
                      .filter((history) => history.type === 'gift')
                      .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                      .toLocaleString()
                : 'N/A'}
        </span>
    </div>
</div>
                            <div className="mt-2 w-full rounded-full bg-gray-700">
                                {(() => {
                                    const saved = parseFloat(transaction.saved_amount || '0');
                                    const target = parseFloat(transaction.target_amount || '0');
                                    const gift = transaction.histories
                                        ? transaction.histories
                                              .filter((history) => history.type === 'gift')
                                              .reduce((total, history) => total + (parseFloat(history.amount) || 0), 0)
                                        : 0;
                                    const totalForProgress = saved + gift; // Combine saved and gift amounts
                                    const percent = target > 0 ? Math.min(100, Math.round((totalForProgress / target) * 100)) : 0;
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
                        </div>
                    ))}
                </div>
                {transactions.last_page && transactions.last_page > 1 && (
                    <div className="mt-6 flex items-center justify-between">
                        <Button
                            variant="outline"
                            onClick={() => handlePageChange((transactions.current_page ?? 1) - 1)}
                            disabled={(transactions.current_page ?? 1) === 1}
                            className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                            <ChevronLeft className="h-4 w-4" />
                            Previous
                        </Button>
                        <span className="text-gray-400">
                            Page {transactions.current_page ?? 1} of {transactions.last_page}
                        </span>
                        <Button
                            variant="outline"
                            onClick={() => handlePageChange((transactions.current_page ?? 1) + 1)}
                            disabled={(transactions.current_page ?? 1) === transactions.last_page}
                            className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                            Next
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                )}
            </div>
        </AppLayout>
    );
}
