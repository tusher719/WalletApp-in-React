import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Calendar,
    CheckCircle,
    ChevronLeft,
    ChevronRight,
    DollarSign,
    EditIcon,
    EyeIcon,
    History,
    OctagonX,
    Pencil,
    Plus,
    Search,
    Trash2,
    TreePine,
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
    amount: string;
    payment_method: string;
    date: string | null;
    attachment: string | null;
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

export default function TransactionIndex({ transactions = {}, colors = [], filters = { search: '', filter: 'all' }, flash }: Props) {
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
        amount: string;
        payment_method: string;
        date: string;
        attachment: File | string;
    }>({
        transaction_id: 0,
        amount: '',
        payment_method: 'cash',
        date: '',
        attachment: '',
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
                        { only: ['transactions'], preserveScroll: true, preserveState: true }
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
                        { only: ['transactions'], preserveScroll: true, preserveState: true }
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
                            { only: ['transactions'], preserveScroll: true, preserveState: true }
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
                            }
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
            amount: history.amount || '',
            payment_method: history.payment_method || 'cash',
            date: history.date ? history.date.substring(0, 10) : '',
            attachment: '',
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
        if (editingHistory) {
            historyPut(route('transactions.history.update', editingHistory.id), {
                data: { ...historyData, transaction_id: transactionId },
                onSuccess: () => {
                    historyReset();
                    setEditingHistory(null);
                    setHistoryData({
                        transaction_id: transactionId,
                        amount: '',
                        payment_method: 'cash',
                        date: '',
                        attachment: '',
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
                                setHistoryData('transaction_id', updatedTransaction?.id || '');
                            },
                        }
                    );
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction history updated successfully',
                        animation: false,
                    });
                },
                // ... other options unchanged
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
                data: { ...historyData, transaction_id: transactionId },
                onSuccess: () => {
                    historyReset();
                    setEditingHistory(null);
                    setHistoryData({
                        transaction_id: transactionId,
                        amount: '',
                        payment_method: 'cash',
                        date: '',
                        attachment: '',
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
                                setHistoryData('transaction_id', updatedTransaction?.id || '');
                            },
                        }
                    );
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction history added successfully',
                        animation: false,
                    });
                },
                // ... other options unchanged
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-center">
                    <div className='p-4 rounded-sm'>
                        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
                        <h3 className="text-gray-400">
                            Total Transactions: <span className="text-blue-400">{transactions.total ?? 0}</span>
                        </h3>
                        <p className="text-gray-400">
                            Showing {transactions.from ?? 0} to {transactions.to ?? 0} of {transactions.total ?? 0} transactions
                        </p>
                        <p className="text-gray-400">
                            Page {transactions.current_page ?? 1} of {transactions.last_page ?? 1}
                        </p>
                        <p className="mt-1 text-gray-400">Manage your transactions</p>
                    </div>
                    <div className="grid grid-cols-1 items-center gap-4 p-4">
                        <div>
                            <form onSubmit={handleSearch} className="relative flex-1">
                            <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform text-gray-400" />
                            <Input
                                placeholder="Search transactions..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="border-gray-600 bg-gray-700 pl-10 text-white"
                            />
                        </form>
                        </div>
                        <div className="flex justify-between gap-4">
                            <div>
                                <Select value={statusFilter} onValueChange={handleFilterChange}>
                                <SelectTrigger className="w-[180px] border-gray-600 bg-gray-700 text-white">
                                    <SelectValue placeholder="Filter by status" />
                                </SelectTrigger>
                                <SelectContent className="border-gray-600 text-white">
                                    <SelectItem value="all">All Transactions</SelectItem>
                                    <SelectItem value="active">Active</SelectItem>
                                    <SelectItem value="inactive">Inactive</SelectItem>
                                </SelectContent>
                            </Select>
                            </div>
                            <div>
                                <Select value={dateFilter} onValueChange={handleDateFilterChange}>
                                <SelectTrigger className="w-[180px] border-gray-600 bg-gray-700 text-white">
                                    <SelectValue placeholder="Filter by date" />
                                </SelectTrigger>
                                <SelectContent className="border-gray-600 text-white">
                                    <SelectItem value="all">All Time</SelectItem>
                                    <SelectItem value="today">Today</SelectItem>
                                    <SelectItem value="yesterday">Yesterday</SelectItem>
                                    <SelectItem value="tomorrow">Tomorrow</SelectItem>
                                    <SelectItem value="this_week">This Week</SelectItem>
                                    <SelectItem value="last_week">Last Week</SelectItem>
                                    <SelectItem value="this_month">This Month</SelectItem>
                                    <SelectItem value="last_month">Last Month</SelectItem>
                                    <SelectItem value="this_year">This Year</SelectItem>
                                    <SelectItem value="last_year">Last Year</SelectItem>
                                </SelectContent>
                            </Select>
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col items-center p-4 rounded-sm gap-2">
                        <div>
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
                                                <Label htmlFor="name" className="text-gray-300">Name</Label>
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
                                                <Label htmlFor="icon" className="text-gray-300">Icon</Label>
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
                                                <Label htmlFor="color_id" className="text-gray-300">Color</Label>
                                                <Select
                                                    value={transactionData.color_id ? transactionData.color_id.toString() : ''}
                                                    onValueChange={(value) => setTransactionData('color_id', value)}
                                                >
                                                    <SelectTrigger
                                                        className="border-gray-600 bg-gray-700 text-white"
                                                        style={{
                                                            backgroundColor:
                                                                colors.find((c) => c.id.toString() === transactionData.color_id)?.color_code || undefined,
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
                                                <Label htmlFor="target_amount" className="text-gray-300">Target Amount</Label>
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
                                                <Label htmlFor="saved_amount" className="text-gray-300">Saved Amount</Label>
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
                                                <Label htmlFor="target_date" className="text-gray-300">Target Date</Label>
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
                                                <Label htmlFor="current_date" className="text-gray-300">Current Date</Label>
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
                                                <Label htmlFor="note" className="text-gray-300">Note</Label>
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
                                                <Label htmlFor="status" className="text-gray-300">Status</Label>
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
                        <div>
                            <Button onClick={() => handleHistory()} className="bg-gray-600 text-white hover:bg-gray-700">
                                <History className="h-4 w-4" />
                                Transaction History
                            </Button>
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
                    <DialogContent className="bg-gray-800 text-white sm:max-w-[600px]">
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
                            <DialogDescription className="text-gray-300">Manage transaction history for the selected transaction</DialogDescription>
                        </DialogHeader>
                        {selectedTransaction ? (
                            <div className="space-y-4">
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
                                    <form onSubmit={(e) => handleHistorySubmit(e, selectedTransaction.id)} className="space-y-4">
                                        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                                            <div>
                                                <Label htmlFor="amount" className="text-gray-300">Amount</Label>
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
                                                <Label htmlFor="payment_method" className="text-gray-300">Payment Method</Label>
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
                                                        <SelectItem value="Nagad">Nagad</SelectItem>
                                                        <SelectItem value="Rocket">Rocket</SelectItem>
                                                        <SelectItem value="Bank">Bank</SelectItem>
                                                        <SelectItem value="other">Other</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                <InputError message={historyErrors.payment_method} />
                                            </div>
                                            <div>
                                                <Label htmlFor="date" className="text-gray-300">Date</Label>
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
                                                <Label htmlFor="attachment" className="text-gray-300">Attachment</Label>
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
                                                            transaction_id: selectedTransaction?.id || '',
                                                            amount: '',
                                                            payment_method: 'cash',
                                                            date: '',
                                                            attachment: '',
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
                                <div>
                                    <h3 className="text-lg font-bold">Transaction History</h3>
                                    {selectedTransaction.histories?.length > 0 ? (
                                        <table className="w-full border-collapse text-sm">
                                            <thead>
                                                <tr className="border-b border-gray-600">
                                                    <th className="p-2 text-left text-gray-300">Date</th>
                                                    <th className="p-2 text-left text-gray-300">Payment Method</th>
                                                    <th className="p-2 text-left text-gray-300">Amount</th>
                                                    <th className="p-2 text-left text-gray-300">Attachment</th>
                                                    <th className="p-2 text-right text-gray-300">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedTransaction.histories.map((history) => (
                                                    <tr key={history.id} className="border-b border-gray-600">
                                                        <td className="p-2">
                                                            <span className="font-bold">
                                                                {history.date
                                                                    ? new Date(history.date).toLocaleDateString('en-US', {
                                                                          year: 'numeric',
                                                                          month: 'short',
                                                                          day: 'numeric',
                                                                      })
                                                                    : 'No date'}
                                                            </span>
                                                        </td>
                                                        <td className="p-2">
                                                            {history.payment_method.charAt(0).toUpperCase() + history.payment_method.slice(1)}
                                                        </td>
                                                        <td className="p-2">
                                                            <DollarSign className="inline h-4 w-4" />
                                                            {Number(history.amount).toLocaleString()}
                                                        </td>
                                                        <td className="p-2">{history.attachment || 'N/A'}</td>
                                                        <td className="p-2 text-right">
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryEdit(history)}
                                                                disabled={editingHistory?.id === history.id}
                                                                className={`${
                                                                    editingHistory?.id === history.id
                                                                        ? 'cursor-not-allowed bg-blue-100/50 opacity-50'
                                                                        : 'hover:bg-blue-100/50 hover:text-blue-600'
                                                                }`}
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryDelete(history)}
                                                                disabled={!!editingHistory}
                                                                className={`${
                                                                    editingHistory
                                                                        ? 'cursor-not-allowed opacity-50'
                                                                        : 'hover:bg-red-100/50 hover:text-red-600'
                                                                }`}
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                            <tfoot>
                                                <tr>
                                                    <td colSpan={2} className="p-2 text-gray-400"></td>
                                                    <td className="p-2 text-gray-400">
                                                        <DollarSign className="inline h-4 w-4" />
                                                        {selectedTransaction.histories
                                                            .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                            .toLocaleString()}
                                                    </td>
                                                    <td colSpan={2} className="p-2 text-right text-gray-400">
                                                        Total Histories: {selectedTransaction.histories.length}
                                                    </td>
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
                                <Label htmlFor="transaction_select" className="text-gray-300">Select Transaction</Label>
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
                                                {/* <span className="text-gray-400">
                                                    <span className="font-bold text-green-500">
                                                        {transaction.target_amount ? Number(transaction.target_amount).toLocaleString() : 'N/A'}
                                                    </span>
                                                    <span className="text-yellow-500">
                                                        {transaction.saved_amount ? ' - ' + Number(transaction.saved_amount).toLocaleString() : ''}
                                                    </span>
                                                    {transaction.target_amount && transaction.saved_amount ? ' = ' : ''}
                                                    <span className="font-bold text-red-500">
                                                        {transaction.target_amount
                                                            ? (
                                                                  parseFloat(transaction.target_amount || '0') -
                                                                  parseFloat(transaction.saved_amount || '0')
                                                              ).toLocaleString()
                                                            : 'N/A'}
                                                    </span>
                                                </span> */}
                                                {/* <span className="text-gray-400">
                                                    {transaction.target_date
                                                        ? new Date(transaction.target_date).toLocaleDateString('en-US', {
                                                              year: 'numeric',
                                                              month: 'short',
                                                              day: 'numeric',
                                                          })
                                                        : 'No date'}
                                                </span> */}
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
                                                                <div key={history.id} className="bg-gray-800 p-1 rounded-lg">
                                                                    <div className="flex items-center justify-between px-2 py-2 bg-gray-600 rounded-sm">
                                                                        <div className="w-[90px] flex items-center">
                                                                            <span className={`font-bold ${history.date? '' : 'text-gray-400'}`}>

                                                                                {history.date
                                                                                    ? new Date(history.date).toLocaleDateString('en-US', {
                                                                                            year: 'numeric',
                                                                                            month: 'short',
                                                                                            day: 'numeric',
                                                                                    })
                                                                                    : 'No date'}
                                                                            </span>
                                                                        </div>
                                                                        <hr className="w-0.5 h-5 bg-gray-400 border-0 rounded-sm dark:bg-gray-500"></hr>
                                                                        <div className="w-[80px] flex items-center2">
                                                                            <span className="ml-2">
                                                                                {history.payment_method.charAt(0).toUpperCase() + history.payment_method.slice(1)}
                                                                            </span>
                                                                        </div>
                                                                        <hr className="w-0.5 h-5 bg-gray-400 border-0 rounded-sm dark:bg-gray-500"></hr>
                                                                        <div className="w-[80px] flex items-center">
                                                                            <span className="ml-2">
                                                                                <DollarSign className="inline h-4 w-4" />
                                                                                {Number(history.amount).toLocaleString()}
                                                                            </span>
                                                                        </div>
                                                                        <hr className="w-0.5 h-5 bg-gray-400 border-0 rounded-sm dark:bg-gray-500"></hr>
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
                                                            <div className="flex justify-between items-center p-2 text-gray-400">
                                                                {/* <td colSpan={2} className="p-2 text-gray-400"></td>
                                                                <td className="p-2 text-gray-400">
                                                                    <DollarSign className="inline h-4 w-4" />
                                                                    {transaction.histories
                                                                        .reduce((total, history) => total + (Number(history.amount) || 0), 0)
                                                                        .toLocaleString()}
                                                                </td>
                                                                <td colSpan={2} className="p-2 text-right text-gray-400">
                                                                    Total Histories: {transaction.histories.length}
                                                                </td> */}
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

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {transactions.data.map((transaction) => (
                        <div key={transaction.id} className="w-full max-w-sm rounded-lg border border-gray-600 bg-gray-800 shadow-sm">
                            <div className="flex items-center justify-between px-4 pt-4">
                                <div>
                                    <span
                                        className={`flex items-center rounded-sm p-1 text-sm ${transaction.status === 'active' ? 'bg-green-100/20 text-green-400' : 'bg-red-100/20 text-red-400'}`}
                                    >
                                        {transaction.status === 'active' ? (
                                            <CheckCircle className="mr-1 h-4 w-4" />
                                        ) : (
                                            <OctagonX className="mr-1 h-4 w-4" />
                                        )}
                                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                                    </span>
                                </div>
                                <div className="flex gap-2 rounded-sm px-1 py-1 hover:bg-gray-700">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleShow(transaction)}
                                        className="hover:bg-green-100/20 hover:text-green-400"
                                    >
                                        <EyeIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEdit(transaction)}
                                        className="hover:bg-blue-100/20 hover:text-blue-400"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(transaction)}
                                        className="hover:bg-red-100/20 hover:text-red-400"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleHistory(transaction.id.toString())}
                                        className="hover:bg-yellow-100/20 hover:text-yellow-400"
                                    >
                                        <History className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="flex flex-col items-start px-4 pb-10">
                                <h5 className="mb-1 text-xl font-medium text-white">{transaction.name}</h5>
                                <div className="flex w-full items-center justify-between">
                                    <span className="text-sm text-gray-400">{transaction.note || 'No note'}</span>
                                    <div className="flex items-center gap-0 rounded-md px-2 py-1">
                                        <span
                                            className="rounded-l-sm px-1.5 py-[5px] text-[12px] font-bold text-gray-300"
                                            style={{
                                                backgroundColor: transaction.color?.color_code ? `${transaction.color.color_code}70` : '#374151',
                                            }}
                                        >
                                            <Calendar className="h-4 w-4" />
                                        </span>
                                        <span
                                            className="rounded-r-sm px-1.5 py-[4px] text-[12px] font-bold text-gray-300"
                                            style={{
                                                backgroundColor: transaction.color?.color_code ? `${transaction.color.color_code}40` : '#374151',
                                            }}
                                        >
                                            {transaction.target_date
                                                ? new Date(transaction.target_date).toLocaleDateString('en-US', {
                                                      year: 'numeric',
                                                      month: 'short',
                                                      day: 'numeric',
                                                  })
                                                : 'No date'}
                                        </span>
                                    </div>
                                </div>
                                <div className="mt-4 w-full rounded-full bg-gray-700">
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
                                <div className="mt-2 flex w-full justify-between">
                                    <p className="text-sm text-green-400">
                                        Saved Amount:{' '}
                                        <span className="text-sm text-gray-400">
                                            <DollarSign className="inline h-4 w-4" />
                                            {transaction.saved_amount && !isNaN(Number(transaction.saved_amount))
                                                ? Number(transaction.saved_amount).toLocaleString()
                                                : 'N/A'}
                                        </span>
                                    </p>
                                    <p className="text-sm text-gray-400">
                                        Target Amount: <DollarSign className="inline h-4 w-4" />
                                        <span className="text-sm text-gray-400">
                                            {transaction.target_amount && !isNaN(Number(transaction.target_amount))
                                                ? Number(transaction.target_amount).toLocaleString()
                                                : 'N/A'}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {transactions.data.length === 0 && <div className="w-full p-4 text-center text-gray-400">No transactions found</div>}
                </div>
                <div className="flex items-center justify-between px-2">
                    <div className="text-sm text-gray-400">
                        Showing {transactions.from ?? 0} to {transactions.to ?? 0} of {transactions.total ?? 0} results
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handlePageChange((transactions.current_page ?? 1) - 1)}
                            disabled={(transactions.current_page ?? 1) === 1}
                            className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center space-x-1">
                            {Array.from({ length: transactions.last_page ?? 1 }, (_, i) => i + 1).map((page) => (
                                <Button
                                    key={page}
                                    variant={page === (transactions.current_page ?? 1) ? 'default' : 'outline'}
                                    size="icon"
                                    onClick={() => handlePageChange(page)}
                                    className={
                                        page === (transactions.current_page ?? 1)
                                            ? 'bg-blue-600 text-white'
                                            : 'border-gray-600 text-gray-300 hover:bg-gray-700'
                                    }
                                >
                                    {page}
                                </Button>
                            ))}
                        </div>
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handlePageChange((transactions.current_page ?? 1) + 1)}
                            disabled={(transactions.current_page ?? 1) === (transactions.last_page ?? 1)}
                            className="border-gray-600 text-gray-300 hover:bg-gray-700"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
