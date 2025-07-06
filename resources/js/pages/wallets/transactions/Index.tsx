import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogDescription, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { Head, router, useForm } from '@inertiajs/react';
import { Calendar, CheckCircle, ChevronLeft, ChevronRight, EyeIcon, OctagonX, Pencil, Plus, Search, Trash2, TreePine } from 'lucide-react';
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
        // put: historyPut, // Remove unused variable
        delete: historyDelete,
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
        console.log('Selected Transaction ID:', selectedTransactionId);
        if (selectedTransactionId) {
            const transaction = transactions.data?.find(t => t.id.toString() === selectedTransactionId);
            console.log('Selected Transaction:', transaction);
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
            target_date: transaction.target_date || '',
            current_date: transaction.current_date || '',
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
                historyDelete(route('transactions.destroy', transaction.id), {
                    onSuccess: () => {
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
                });
            }
        });
    };

    const handleHistoryDelete = (history: TransactionHistory) => {
        Swal.fire({
            icon: 'warning',
            title: `Are you sure?`,
            html: `<span style="font-size: 20px; font-weight: bold">Delete</span> <span style="font-size: 18px; color: red">History Entry (ID: ${history.id})?</span><br>Amount: ${history.amount}, Payment Method: ${history.payment_method}`,
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                historyDelete(route('transactions.history.destroy', history.id), {
                    onSuccess: () => {
                        router.reload({ only: ['transactions'] });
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
                });
            }
        });
    };

    const handleHistorySubmit = (e: React.FormEvent<HTMLFormElement>, transactionId: number) => {
        e.preventDefault();
        setHistoryData('transaction_id', transactionId);
        historyPost(route('transactions.history.store'), {
            onSuccess: () => {
                historyReset();
                router.reload({ only: ['transactions'] });
                toastMixin.fire({
                    icon: 'success',
                    title: 'Transaction history created successfully',
                    animation: false,
                });
            },
            onError: (errors) => {
                toastMixin.fire({
                    icon: 'error',
                    title: 'Failed to create transaction history',
                    animation: false,
                    text: Object.values(errors).join(', '),
                });
                console.error('Create error:', errors);
            },
        });
    };

    const handleHistoryEdit = (history: TransactionHistory) => {
        setEditingHistory(history);
        setHistoryData('transaction_id', history.transaction_id);
        setHistoryData('amount', history.amount || '');
        setHistoryData('payment_method', history.payment_method || 'cash');
        setHistoryData('date', history.date || '');
        setHistoryData('attachment', '');
    };

    const handleHistoryUpdate = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (!editingHistory) return;

        // If attachment is a File, use FormData
        let dataToSend: any = historyData;
        let options: any = {
            onSuccess: () => {
                setEditingHistory(null);
                historyReset();
                router.reload({ only: ['transactions'] });
                toastMixin.fire({
                    icon: 'success',
                    title: 'Transaction history updated successfully',
                    animation: false,
                });
            },
            onError: (errors: any) => {
                toastMixin.fire({
                    icon: 'error',
                    title: 'Failed to update transaction history',
                    animation: false,
                    text: Object.values(errors).join(', '),
                });
                console.error('Update error:', errors);
            },
        };

        if (historyData.attachment instanceof File) {
            dataToSend = new FormData();
            dataToSend.append('transaction_id', historyData.transaction_id.toString());
            dataToSend.append('amount', historyData.amount);
            dataToSend.append('payment_method', historyData.payment_method);
            dataToSend.append('date', historyData.date);
            dataToSend.append('attachment', historyData.attachment);
            options = { ...options, forceFormData: true };
        }

        router.post(
            route('transactions.history.update', editingHistory.id),
            dataToSend,
            {
                ...options,
                _method: 'put', // Laravel expects _method for PUT with FormData
            }
        );
    };

    const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        router.get(
            route('transactions.index'),
            {
                search: searchTerm,
                filter: statusFilter,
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
            },
            {
                preserveState: true,
                preserveScroll: true,
            },
        );
    };

    const handleShow = (transaction: Transaction) => {
        setSelectedTransaction(transaction);
        setHistoryData('transaction_id', transaction.id);
        setShowOpen(true);
    };

    const handleHistory = () => {
        setHistoryOpen(true);
        setSelectedTransactionId(null);
    };

    // Fallback for missing transactions data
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
            <div className="flex flex-col gap-6 p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
                        <h3 className="text-gray-500">
                            Total Transactions: <span className="text-blue-400">{transactions.total ?? 0}</span>
                        </h3>
                        <p className="text-gray-500 mt-1">Manage your transactions</p>
                    </div>
                    <div className="flex gap-2">
                        <Dialog open={isOpen} onOpenChange={setIsOpen}>
                            <DialogTrigger asChild>
                                <Button>
                                    <Plus className="mr-2 h-4 w-4" />
                                    New Transaction
                                </Button>
                            </DialogTrigger>
                            <DialogContent className="sm:max-w-[425px]">
                                <DialogHeader>
                                    <DialogTitle className="text-xl">{editingTransaction ? 'Edit Transaction' : 'Create New Transaction'}</DialogTitle>
                                </DialogHeader>
                                <form onSubmit={handleSubmitTransaction} className="space-y-4">
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Input
                                            id="name"
                                            name="name"
                                            value={transactionData.name}
                                            onChange={(e) => setTransactionData('name', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="name">Name</Label>
                                        {transactionErrors.name && <p className="text-sm text-red-500">{transactionErrors.name}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Input
                                            id="icon"
                                            name="icon"
                                            value={transactionData.icon}
                                            onChange={(e) => setTransactionData('icon', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="icon">Icon</Label>
                                        {transactionErrors.icon && <p className="text-sm text-red-500">{transactionErrors.icon}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Label htmlFor="color_id">Color</Label>
                                        <Select
                                            value={transactionData.color_id ? transactionData.color_id.toString() : ''}
                                            onValueChange={(value) => setTransactionData('color_id', value)}
                                        >
                                            <SelectTrigger
                                                className="peer"
                                                style={{
                                                    backgroundColor: colors.find((c) => c.id.toString() === transactionData.color_id)?.color_code || undefined,
                                                }}
                                            >
                                                <SelectValue placeholder="Select a color" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                {colors.map((color) => (
                                                    <SelectItem key={color.id} value={color.id.toString()} style={{ backgroundColor: color.color_code }}>
                                                        {color.color_name || color.color_code}
                                                    </SelectItem>
                                                ))}
                                            </SelectContent>
                                        </Select>
                                        {transactionErrors.color_id && <p className="text-sm text-red-500">{transactionErrors.color_id}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Input
                                            id="target_amount"
                                            type="number"
                                            name="target_amount"
                                            value={transactionData.target_amount}
                                            onChange={(e) => setTransactionData('target_amount', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="target_amount">Target Amount</Label>
                                        {transactionErrors.target_amount && <p className="text-sm text-red-500">{transactionErrors.target_amount}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Input
                                            id="saved_amount"
                                            type="number"
                                            name="saved_amount"
                                            value={transactionData.saved_amount}
                                            onChange={(e) => setTransactionData('saved_amount', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="saved_amount">Saved Amount</Label>
                                        {transactionErrors.saved_amount && <p className="text-sm text-red-500">{transactionErrors.saved_amount}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Input
                                            id="target_date"
                                            type="date"
                                            name="target_date"
                                            value={transactionData.target_date}
                                            onChange={(e) => setTransactionData('target_date', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="target_date">Target Date</Label>
                                        {transactionErrors.target_date && <p className="text-sm text-red-500">{transactionErrors.target_date}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Input
                                            id="current_date"
                                            type="date"
                                            name="current_date"
                                            value={transactionData.current_date}
                                            onChange={(e) => setTransactionData('current_date', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="current_date">Current Date</Label>
                                        {transactionErrors.current_date && <p className="text-sm text-red-500">{transactionErrors.current_date}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Textarea
                                            id="note"
                                            value={transactionData.note}
                                            onChange={(e) => setTransactionData('note', e.target.value)}
                                            placeholder=" "
                                            className="peer"
                                        />
                                        <Label htmlFor="note">Note</Label>
                                        {transactionErrors.note && <p className="text-sm text-red-500">{transactionErrors.note}</p>}
                                    </div>
                                    <div className="group relative z-0 mb-5 w-full">
                                        <Label htmlFor="status">Status</Label>
                                        <Select
                                            value={transactionData.status}
                                            onValueChange={(value) => setTransactionData('status', value as 'active' | 'inactive')}
                                        >
                                            <SelectTrigger className="peer">
                                                <SelectValue placeholder="Select status" />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="active">Active</SelectItem>
                                                <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                        </Select>
                                        {transactionErrors.status && <p className="text-sm text-red-500">{transactionErrors.status}</p>}
                                    </div>
                                    <DialogFooter>
                                        <DialogClose asChild>
                                            <Button variant="outline" type="button">Cancel</Button>
                                        </DialogClose>
                                        <Button
                                            type="submit"
                                            disabled={transactionProcessing}
                                            className="bg-blue-600 hover:bg-blue-700 text-white"
                                        >
                                            {transactionProcessing
                                                ? (editingTransaction ? 'Updating...' : 'Creating...')
                                                : (editingTransaction ? 'Update' : 'Create')}
                                        </Button>
                                    </DialogFooter>
                                </form>
                            </DialogContent>
                        </Dialog>
                        <Button onClick={handleHistory}>
                            <TreePine className="mr-2 h-4 w-4" />
                            View Transaction History
                        </Button>
                    </div>
                </div>
                <Dialog open={showOpen} onOpenChange={(open) => {
                    setShowOpen(open);
                    if (!open) {
                        setSelectedTransaction(null);
                        setEditingHistory(null);
                        historyReset();
                    }
                }}>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle>{selectedTransaction?.name || 'Transaction'}</DialogTitle>
                            <DialogDescription>View and manage transaction history</DialogDescription>
                        </DialogHeader>
                        {selectedTransaction ? (
                            <div className="space-y-4">
                                {(() => {
                                        const saved = parseFloat(selectedTransaction?.saved_amount || '0');
                                        const target = parseFloat(selectedTransaction?.target_amount || '0');
                                        const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                        return (
                                            <div
                                                className="rounded-full p-0.5 text-center text-xs font-medium text-blue-100"
                                                style={{
                                                    width: `${percent}%`,
                                                    backgroundColor: selectedTransaction?.color?.color_code ? `${selectedTransaction.color.color_code}` : '#f3f4f6',
                                                }}
                                            >
                                                {percent}%
                                            </div>
                                        );
                                    })()}
                                <div className="space-y-2">
                                    <p><strong>Name:</strong> {selectedTransaction.name}</p>
                                    <p><strong>Note:</strong> {selectedTransaction.note || 'No note'}</p>
                                    <p><strong>Color:</strong> {(selectedTransaction.color && (selectedTransaction.color.color_name || selectedTransaction.color.color_code)) || 'No color'}</p>
                                    <p><strong>Target Amount:</strong> {selectedTransaction.target_amount ? Number(selectedTransaction.target_amount).toLocaleString() : 'N/A'}</p>
                                    <p><strong>Saved Amount:</strong> {selectedTransaction.saved_amount ? Number(selectedTransaction.saved_amount).toLocaleString() : 'N/A'}</p>
                                    <p><strong>Target Date:</strong> {selectedTransaction.target_date ? new Date(selectedTransaction.target_date).toLocaleDateString() : 'No date'}</p>
                                    <p><strong>Status:</strong> <span className={selectedTransaction.status === 'active' ? 'text-green-500' : 'text-red-500'}>{selectedTransaction.status.charAt(0).toUpperCase() + selectedTransaction.status.slice(1)}</span></p>
                                </div>
                                <div>
                                    <h3 className="text-lg font-bold">Add Transaction History</h3>
                                    <form onSubmit={(e) => handleHistorySubmit(e, selectedTransaction.id)} className="space-y-4">
                                        <div className='grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-2'>
                                            <div>
                                            <Label htmlFor="amount">Amount</Label>
                                            <Input
                                                id="amount"
                                                type="number"
                                                value={historyData.amount}
                                                onChange={(e) => setHistoryData('amount', e.target.value)}
                                            />
                                            {historyErrors.amount && <p className="text-sm text-red-500">{historyErrors.amount}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="payment_method">Payment Method</Label>
                                            <Select
                                                value={historyData.payment_method}
                                                onValueChange={(value) => setHistoryData('payment_method', value)}
                                            >
                                                <SelectTrigger>
                                                    <SelectValue placeholder="Select payment method" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="cash">Cash</SelectItem>
                                                    <SelectItem value="bkash">bKash</SelectItem>
                                                    <SelectItem value="Nagad">Nagad</SelectItem>
                                                    <SelectItem value="Rocket">Rocket</SelectItem>
                                                    <SelectItem value="Bank">Bank</SelectItem>
                                                    <SelectItem value="other">Other</SelectItem>
                                                </SelectContent>
                                            </Select>
                                            {historyErrors.payment_method && <p className="text-sm text-red-500">{historyErrors.payment_method}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="date">Date</Label>
                                            <Input
                                                id="date"
                                                type="date"
                                                value={historyData.date}
                                                onChange={(e) => setHistoryData('date', e.target.value)}
                                            />
                                            {historyErrors.date && <p className="text-sm text-red-500">{historyErrors.date}</p>}
                                        </div>
                                        <div>
                                            <Label htmlFor="attachment">Attachment</Label>
                                            <Input
                                                id="attachment"
                                                type="file"
                                                onChange={(e) => setHistoryData('attachment', e.target.files ? e.target.files[0] : '')}
                                            />
                                            {historyErrors.attachment && <p className="text-sm text-red-500">{historyErrors.attachment}</p>}
                                        </div>
                                        </div>
                                        <Button type="submit" disabled={historyProcessing}>Add History</Button>
                                    </form>
                                </div>
                                {editingHistory && (
                                    <div>
                                        <h3 className="text-lg font-bold">Edit Transaction History</h3>
                                        <form onSubmit={handleHistoryUpdate} className="space-y-4">
                                            <div>
                                                <Label htmlFor="amount">Amount</Label>
                                                <Input
                                                    id="amount"
                                                    type="number"
                                                    value={historyData.amount}
                                                    onChange={(e) => setHistoryData('amount', e.target.value)}
                                                />
                                                {historyErrors.amount && <p className="text-sm text-red-500">{historyErrors.amount}</p>}
                                            </div>
                                            <div>
                                                <Label htmlFor="payment_method">Payment Method</Label>
                                                <Select
                                                    value={historyData.payment_method}
                                                    onValueChange={(value) => setHistoryData('payment_method', value)}
                                                >
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select payment method" />
                                                    </SelectTrigger>
                                                    <SelectContent>
                                                        <SelectItem value="cash">Cash</SelectItem>
                                                        <SelectItem value="bkash">bKash</SelectItem>
                                                        <SelectItem value="Nagad">Nagad</SelectItem>
                                                        <SelectItem value="Rocket">Rocket</SelectItem>
                                                        <SelectItem value="Bank">Bank</SelectItem>
                                                        <SelectItem value="other">Other</SelectItem>
                                                    </SelectContent>
                                                </Select>
                                                {historyErrors.payment_method && <p className="text-sm text-red-500">{historyErrors.payment_method}</p>}
                                            </div>
                                            <div>
                                                <Label htmlFor="date">Date</Label>
                                                <Input
                                                    id="date"
                                                    type="date"
                                                    value={historyData.date}
                                                    onChange={(e) => setHistoryData('date', e.target.value)}
                                                />
                                                {historyErrors.date && <p className="text-sm text-red-500">{historyErrors.date}</p>}
                                            </div>
                                            <div>
                                                <Label htmlFor="attachment">Attachment</Label>
                                                <Input
                                                    id="attachment"
                                                    type="file"
                                                    onChange={(e) => setHistoryData('attachment', e.target.files ? e.target.files[0] : '')}
                                                />
                                                {historyErrors.attachment && <p className="text-sm text-red-500">{historyErrors.attachment}</p>}
                                            </div>
                                            <Button type="submit" disabled={historyProcessing}>Update History</Button>
                                            <Button variant="outline" onClick={() => setEditingHistory(null)}>Cancel</Button>
                                        </form>
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-lg font-bold">Transaction History</h3>
                                    {selectedTransaction.histories?.length > 0 ? (
                                        <table className="w-full border-collapse text-sm">
                                            <thead>
                                                <tr className="border-b">
                                                    <th className="text-gray-500 text-left p-2">Amount</th>
                                                    <th className="text-gray-500 text-left p-2">Payment Method</th>
                                                    <th className="text-gray-500 text-left p-2">Date</th>
                                                    <th className="text-gray-500 text-left p-2">Attachment</th>
                                                    <th className="text-gray-500 text-right p-2">Actions</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {selectedTransaction.histories.map((history) => (
                                                    <tr key={history.id} className="border-b">
                                                        <td className="p-2">{Number(history.amount).toLocaleString()}</td>
                                                        <td className="p-2">{history.payment_method.charAt(0).toUpperCase() + history.payment_method.slice(1)}</td>
                                                        <td className="p-2">{history.date ? new Date(history.date).toLocaleDateString() : 'No date'}</td>
                                                        <td className="p-2">{history.attachment || 'No attachment'}</td>
                                                        <td className="p-2 text-right">
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryEdit(history)}
                                                                className="hover:bg-blue-100 hover:text-blue-600"
                                                            >
                                                                <Pencil className="h-4 w-4" />
                                                            </Button>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="icon"
                                                                onClick={() => handleHistoryDelete(history)}
                                                                className="hover:bg-red-100 hover:text-red-600"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </Button>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    ) : (
                                        <p className="text-gray-500">No transaction history available.</p>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <p className="text-gray-500">No transaction selected.</p>
                        )}
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setShowOpen(false)}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <Dialog open={historyOpen} onOpenChange={(open) => {
                    setHistoryOpen(open);
                    if (!open) {
                        setSelectedTransactionId(null);
                        setEditingHistory(null);
                        historyReset();
                    }
                }}>
                    <DialogContent className="sm:max-w-[600px]">
                        <DialogHeader>
                            <DialogTitle className="text-xl">Transaction and History Details</DialogTitle>
                            <DialogDescription>Select a transaction to view details and history</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4">
                            <div>
                                <Label htmlFor="transaction_select">Select Transaction</Label>
                                <Select
                                    value={selectedTransactionId || ''}
                                    onValueChange={(value) => setSelectedTransactionId(value)}
                                >
                                    <SelectTrigger className="w-full">
                                        <SelectValue placeholder="Select a transaction" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {transactions.data.map((transaction) => (
                                            <SelectItem key={transaction.id} value={transaction.id.toString()}>
                                                {transaction.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                            {selectedTransactionId ? (
                                (() => {
                                    const transaction = transactions.data.find(t => t.id.toString() === selectedTransactionId);
                                    if (!transaction) {
                                        return <p className="text-gray-500">Selected transaction not found.</p>;
                                    }
                                    return (
                                        <div className="space-y-4">
                                            <div>
                                                <h3 className="text-lg font-bold">Transaction Details</h3>
                                                <div className="mt-4 w-full rounded-full bg-gray-200">
                                    {(() => {
                                        const saved = parseFloat(transaction.saved_amount || '0');
                                        const target = parseFloat(transaction.target_amount || '0');
                                        const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                        return (
                                            <div
                                                className="rounded-full p-0.5 text-center text-xs font-medium text-blue-100"
                                                style={{
                                                    width: `${percent}%`,
                                                    backgroundColor: transaction.color?.color_code ? `${transaction.color.color_code}` : '#f3f4f6',
                                                }}
                                            >
                                                {percent}%
                                            </div>
                                        );
                                    })()}
                                </div>
                                                <div className="mt-2 space-y-2">
                                                    <p><strong>Name:</strong> {transaction.name}</p>
                                                    <p><strong>Note:</strong> {transaction.note || 'No note'}</p>
                                                    <p><strong>Color:</strong> {(transaction.color && (transaction.color.color_name || transaction.color.color_code)) || 'No color'}</p>
                                                    <p><strong>Target Amount:</strong> {transaction.target_amount ? Number(transaction.target_amount).toLocaleString() : 'N/A'}</p>
                                                    <p><strong>Saved Amount:</strong> {transaction.saved_amount ? Number(transaction.saved_amount).toLocaleString() : 'N/A'}</p>
                                                    <p><strong>Target Date:</strong> {transaction.target_date ? new Date(transaction.target_date).toLocaleDateString() : 'No date'}</p>
                                                    <p><strong>Status:</strong> <span className={transaction.status === 'active' ? 'text-green-500' : 'text-red-500'}>{transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}</span></p>
                                                </div>
                                            </div>
                                            <div>
                                                <h3 className="text-lg font-bold">Transaction History</h3>
                                                {transaction.histories?.length > 0 ? (
                                                    <table className="w-full border-collapse text-sm">
                                                        <thead>
                                                            <tr className="border-b">
                                                                <th className="text-gray-500 text-left p-2">Amount</th>
                                                                <th className="text-gray-500 text-left p-2">Payment Method</th>
                                                                <th className="text-gray-500 text-left p-2">Date</th>
                                                                <th className="text-gray-500 text-left p-2">Attachment</th>
                                                                <th className="text-gray-500 text-right p-2">Actions</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {transaction.histories.map((history) => (
                                                                <tr key={history.id} className="border-b">
                                                                    <td className="p-2">{Number(history.amount).toLocaleString()}</td>
                                                                    <td className="p-2">{history.payment_method.charAt(0).toUpperCase() + history.payment_method.slice(1)}</td>
                                                                    <td className="p-2">{history.date ? new Date(history.date).toLocaleDateString() : 'No date'}</td>
                                                                    <td className="p-2">{history.attachment || 'No attachment'}</td>
                                                                    <td className="p-2 text-right">
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleHistoryEdit(history)}
                                                                            className="hover:bg-blue-100 hover:text-blue-600"
                                                                        >
                                                                            <Pencil className="h-4 w-4" />
                                                                        </Button>
                                                                        <Button
                                                                            variant="ghost"
                                                                            size="icon"
                                                                            onClick={() => handleHistoryDelete(history)}
                                                                            className="hover:bg-red-100 hover:text-red-600"
                                                                        >
                                                                            <Trash2 className="h-4 w-4" />
                                                                        </Button>
                                                                    </td>
                                                                </tr>
                                                            ))}
                                                        </tbody>
                                                    </table>
                                                ) : (
                                                    <p className="text-gray-500">No transaction history available.</p>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })()
                            ) : (
                                <p className="text-gray-500">Please select a transaction to view details.</p>
                            )}
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setHistoryOpen(false)}>Close</Button>
                        </DialogFooter>
                    </DialogContent>
                </Dialog>
                <div className="mb-4 flex gap-4">
                    <form onSubmit={handleSearch} className="relative flex-1">
                        <Search className="text-gray-500 absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
                        <Input
                            placeholder="Search transactions..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-10"
                        />
                    </form>
                    <Select value={statusFilter} onValueChange={handleFilterChange}>
                        <SelectTrigger className="w-[180px]">
                            <SelectValue placeholder="Filter by status" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="all">All Transactions</SelectItem>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
                    {transactions.data.map((transaction) => (
                        <div
                            key={transaction.id}
                            className="w-full max-w-sm rounded-lg border border-gray-100 bg-gray-700 shadow-sm"
                        >
                            <div className="flex items-center justify-between px-4 pt-4">
                                <div>
                                    <span
                                        className={`flex items-center rounded-sm p-1 text-sm ${transaction.status === 'active' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}
                                    >
                                        {transaction.status === 'active' ? (
                                            <CheckCircle className="mr-1 h-4 w-4" />
                                        ) : (
                                            <OctagonX className="mr-1 h-4 w-4" />
                                        )}
                                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                                    </span>
                                </div>
                                <div className="flex gap-2 rounded-sm px-1 py-1 hover:bg-gray-100/20">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleShow(transaction)}
                                        className="hover:bg-green-100/50 hover:text-green-600"
                                    >
                                        <EyeIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEdit(transaction)}
                                        className="hover:bg-blue-100/50 hover:text-blue-600"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(transaction)}
                                        className="hover:bg-red-100/50 hover:text-red-600"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                            setSelectedTransactionId(transaction.id.toString());
                                            handleHistory();
                                        }}
                                        className="hover:bg-yellow-100/50 hover:text-yellow-600"
                                    >
                                        <TreePine className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="flex flex-col items-start px-4 pb-10">
                                <h5 className="mb-1 text-xl font-medium text-gray-900">{transaction.name}</h5>
                                <div className="flex w-full items-center justify-between">
                                    <span className="text-sm text-gray-500">{transaction.note || 'No note'}</span>
                                    <div
                                        className="flex items-center gap-2 rounded-md px-2 py-1"
                                        style={{
                                            backgroundColor: transaction.color?.color_code ? `${transaction.color.color_code}20` : '#f3f4f6',
                                        }}
                                    >
                                        <Calendar className="text-gray-500 h-4 w-4" />
                                        <span className="text-gray-500 text-[12px] font-bold">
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
                                <div className="mt-4 w-full rounded-full bg-gray-200">
                                    {(() => {
                                        const saved = parseFloat(transaction.saved_amount || '0');
                                        const target = parseFloat(transaction.target_amount || '0');
                                        const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                        return (
                                            <div
                                                className="rounded-full p-0.5 text-center text-xs font-medium text-blue-100"
                                                style={{
                                                    width: `${percent}%`,
                                                    backgroundColor: '#3b82f6',
                                                }}
                                            >
                                                {percent}%
                                            </div>
                                        );
                                    })()}
                                </div>
                                <div className="mt-2 flex w-full justify-between">
                                    <p className="text-sm text-green-600">
                                        Saved Amount:{' '}
                                        <span className="text-sm text-gray-500">
                                            {transaction.saved_amount && !isNaN(Number(transaction.saved_amount))
                                                ? Number(transaction.saved_amount).toLocaleString()
                                                : 'N/A'}
                                        </span>
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        Target Amount:{' '}
                                        <span className="text-sm text-gray-500">
                                            {transaction.target_amount && !isNaN(Number(transaction.target_amount))
                                                ? Number(transaction.target_amount).toLocaleString()
                                                : 'N/A'}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {transactions.data.length === 0 && <div className="text-gray-500 w-full p-4 text-center">No transactions found</div>}
                </div>
                <div className="rounded-md border">
                    <div className="relative w-full overflow-auto">
                        <table className="w-full caption-bottom text-sm">
                            <thead className="[&_tr]:border-b">
                                <tr className="border-b">
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Name</th>
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Note</th>
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Color</th>
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Target Amount</th>
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Saved Amount</th>
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Target Date</th>
                                    <th className="text-gray-500 h-12 px-4 text-left align-middle font-medium">Status</th>
                                    <th className="text-gray-500 h-12 px-4 text-right align-middle font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="[&_tr:last-child]:border-0">
                                {transactions.data.map((transaction) => (
                                    <tr key={transaction.id} className="border-b">
                                        <td className="p-4 align-middle font-medium">{transaction.name}</td>
                                        <td className="max-w-[200px] truncate p-4 align-middle">{transaction.note || 'No note'}</td>
                                        <td className="p-4 align-middle">
                                            {transaction.color ? (
                                                <div className="flex items-center gap-2">
                                                    <div
                                                        className="h-4 w-4 rounded-full"
                                                        style={{ backgroundColor: transaction.color.color_code }}
                                                    ></div>
                                                    {transaction.color.color_name || transaction.color.color_code}
                                                </div>
                                            ) : (
                                                'No color'
                                            )}
                                        </td>
                                        <td className="p-4 align-middle">{transaction.target_amount ? Number(transaction.target_amount).toLocaleString() : 'N/A'}</td>
                                        <td className="p-4 align-middle">{transaction.saved_amount ? Number(transaction.saved_amount).toLocaleString() : 'N/A'}</td>
                                        <td className="p-4 align-middle">
                                            {transaction.target_date ? (
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="text-gray-500 h-4 w-4" />
                                                    <span className="text-gray-500">
                                                        {new Date(transaction.target_date).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric',
                                                        })}
                                                    </span>
                                                </div>
                                            ) : (
                                                'No date'
                                            )}
                                        </td>
                                        <td className="p-4 align-middle">
                                            <span className={transaction.status === 'active' ? 'text-green-500' : 'text-red-500'}>
                                                {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                                            </span>
                                        </td>
                                        <td className="p-4 text-right align-middle">
                                            <div className="flex justify-end gap-2">
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleShow(transaction)}
                                                    className="hover:bg-green-100 hover:text-green-600"
                                                >
                                                    <EyeIcon className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEdit(transaction)}
                                                    className="hover:bg-blue-100 hover:text-blue-600"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(transaction)}
                                                    className="hover:bg-red-100 hover:text-red-600"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => {
                                                        setSelectedTransactionId(transaction.id.toString());
                                                        handleHistory();
                                                    }}
                                                    className="hover:bg-yellow-100 hover:text-yellow-600"
                                                >
                                                    <TreePine className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {transactions.data.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="text-gray-500 p-4 text-center">
                                            No transactions found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="flex items-center justify-between px-2">
                    <div className="text-gray-500 text-sm">
                        Showing {transactions.from ?? 0} to {transactions.to ?? 0} of {transactions.total ?? 0} results
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handlePageChange((transactions.current_page ?? 1) - 1)}
                            disabled={(transactions.current_page ?? 1) === 1}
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
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
