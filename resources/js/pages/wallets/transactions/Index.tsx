import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router, useForm } from '@inertiajs/react';
import { Calendar, CheckCircle, ChevronLeft, ChevronRight, EyeIcon, OctagonX, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { useEffect, useState } from 'react';
import Swal from 'sweetalert2';

// Configure SweetAlert2 toast mixin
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

interface Transaction {
    id: number;
    name: string;
    icon: string | null;
    color_id: string | null; // Align with schema (string)
    status: 'active' | 'inactive';
    target_amount: string | null;
    saved_amount: string | null;
    target_date: string | null;
    current_date: string | null;
    note: string | null;
    user_id: number;
    color: Color | null;
}

interface Props {
    transactions: {
        data: Transaction[];
        current_page: number;
        last_page: number;
        per_page: number;
        total: number;
        from: number;
        to: number;
    };
    colors: Color[];
    filters: {
        search: string;
        filter: 'all' | 'active' | 'inactive';
    };
    flash?: {
        success?: string | null;
        error?: string | null;
    };
}

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Transactions',
        href: '/transactions',
    },
];

export default function TransactionIndex({ transactions, colors, filters, flash }: Props) {
    const [isOpen, setIsOpen] = useState(false);
    const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);
    const [searchTerm, setSearchTerm] = useState(filters.search);
    const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>(filters.filter);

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

    const {
        data,
        setData,
        post,
        put,
        processing,
        reset,
        delete: destroy,
        errors,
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

    const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        if (editingTransaction) {
            put(route('transactions.update', editingTransaction.id), {
                onSuccess: () => {
                    setIsOpen(false);
                    reset();
                    setEditingTransaction(null);
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction updated successfully',
                        animation: false,
                    });
                },
            });
        } else {
            post(route('transactions.store'), {
                onSuccess: () => {
                    setIsOpen(false);
                    reset();
                    toastMixin.fire({
                        icon: 'success',
                        title: 'Transaction created successfully',
                        animation: false,
                    });
                },
            });
        }
    };

    const handleEdit = (transaction: Transaction) => {
        setEditingTransaction(transaction);
        setData({
            name: transaction.name,
            icon: transaction.icon || '',
            color_id: transaction.color_id || '',
            status: transaction.status,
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
            title: `Are you sure?<br><span style="font-size: 20px; font-weight: bold">Delete</span> <span style="font-size: 18px; color: red">"${transaction.name}"?</span>`,
            text: transaction.note || 'No note provided',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!',
        }).then((result) => {
            if (result.isConfirmed) {
                destroy(route('transactions.destroy', transaction.id));
            }
        });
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

    function handleShow(transaction: Transaction): void {
        Swal.fire({
            title: `<span style="font-size: 1.2em; font-weight: bold;">${transaction.name}</span>`,
            html: (() => {
                const saved = parseFloat(transaction.saved_amount || '0');
                const target = parseFloat(transaction.target_amount || '0');
                const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                const colorCode = transaction.color?.color_code || '#3b82f6';
                return `

<div class="relative size-40 flex justify-center items-center">
  <svg class="size-full -rotate-90" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
    <!-- Background Circle -->
    <circle cx="18" cy="18" r="16" fill="none" class="stroke-current text-gray-200 dark:text-neutral-700" stroke-width="2"></circle>
    <!-- Progress Circle -->
    <circle cx="18" cy="18" r="16" fill="none" stroke="${colorCode}" stroke-width="2" stroke-dasharray="100" stroke-dashoffset="${100 - percent}" stroke-linecap="round"></circle>
  </svg>

  <!-- Percentage Text -->
  <div class="absolute top-1/2 start-1/2 transform -translate-y-1/2 -translate-x-1/2">
    <span class="text-center text-2xl font-bold text-gray-700">${percent}%</span>
  </div>
</div>
<!-- End Circular Progress -->
                    <div style="text-align: left;">
                        <p><strong>Note:</strong> ${transaction.note || 'No note'}</p>
                        <p><strong>Color:</strong> ${(transaction.color && (transaction.color.color_name || transaction.color.color_code)) || 'No color'}</p>
                        <p><strong>Target Amount:</strong> ${transaction.target_amount || 'N/A'}</p>
                        <p><strong>Saved Amount:</strong> ${transaction.saved_amount || 'N/A'}</p>
                        <p><strong>Target Date:</strong> ${transaction.target_date ? new Date(transaction.target_date as string).toLocaleDateString() : 'No date'}</p>
                        <p><strong>Status:</strong> <span style="color:${transaction.status === 'active' ? 'green' : 'red'}">${transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}</span></p>
                    </div>
                `;
            })(),
            // icon: 'info',
            confirmButtonText: 'Close',
        });
    }
    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Transactions" />
            <div className="from-background to-muted/20 flex h-full flex-1 flex-col gap-6 rounded-xl bg-gradient-to-br p-6">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">Transactions</h1>
                        <h3 className="text-muted-foreground">
                            Total Transactions: <span className="text-blue-400">{transactions.total ?? 0}</span>
                        </h3>
                        <p className="text-muted-foreground mt-1">Manage your transactions</p>
                    </div>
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
                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div className="group relative z-0 mb-5 w-full">
                                    <input
                                        id="name"
                                        name="name"
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                        placeholder=" "
                                    />
                                    <label
                                        htmlFor="name"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Name
                                    </label>
                                    {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <input
                                        id="icon"
                                        name="icon"
                                        value={data.icon}
                                        onChange={(e) => setData('icon', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                        placeholder=" "
                                    />
                                    <label
                                        htmlFor="icon"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Icon
                                    </label>
                                    {errors.icon && <p className="text-sm text-red-500">{errors.icon}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <Label htmlFor="color_id">Color</Label>
                                    <Select
                                        value={data.color_id ? data.color_id.toString() : ''}
                                        onValueChange={(value) => setData('color_id', value)}
                                    >
                                        <SelectTrigger
                                            className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                            style={{
                                                backgroundColor: colors.find((c) => c.id.toString() === data.color_id)?.color_code || undefined,
                                            }}
                                        >
                                            <SelectValue placeholder="Select a color" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {colors.map((color) => (
                                                <SelectItem key={color.id} value={color.id.toString()} style={{ backgroundColor: color.color_code }}>
                                                    {color.color_code}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    {errors.color_id && <p className="text-sm text-red-500">{errors.color_id}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <input
                                        id="target_amount"
                                        type="number"
                                        name="target_amount"
                                        value={data.target_amount}
                                        onChange={(e) => setData('target_amount', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                        placeholder=" "
                                    />
                                    <label
                                        htmlFor="target_amount"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Target Amount
                                    </label>
                                    {errors.target_amount && <p className="text-sm text-red-500">{errors.target_amount}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <input
                                        id="saved_amount"
                                        type="number"
                                        name="saved_amount"
                                        value={data.saved_amount}
                                        onChange={(e) => setData('saved_amount', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                        placeholder=" "
                                    />
                                    <label
                                        htmlFor="saved_amount"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Saved Amount
                                    </label>
                                    {errors.saved_amount && <p className="text-sm text-red-500">{errors.saved_amount}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <input
                                        id="target_date"
                                        type="date"
                                        name="target_date"
                                        value={data.target_date}
                                        onChange={(e) => setData('target_date', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                        placeholder=" "
                                    />
                                    <label
                                        htmlFor="target_date"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Target Date
                                    </label>
                                    {errors.target_date && <p className="text-sm text-red-500">{errors.target_date}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <input
                                        id="current_date"
                                        type="date"
                                        name="current_date"
                                        value={data.current_date}
                                        onChange={(e) => setData('current_date', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500"
                                        placeholder=" "
                                    />
                                    <label
                                        htmlFor="current_date"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Current Date
                                    </label>
                                    {errors.current_date && <p className="text-sm text-red-500">{errors.current_date}</p>}
                                </div>

                                <div className="group relative z-0 mb-5 w-full">
                                    <Textarea
                                        id="note"
                                        value={data.note}
                                        onChange={(e) => setData('note', e.target.value)}
                                        className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 dark:border-gray-600 dark:text-white"
                                        placeholder=" "
                                    />
                                    <Label
                                        htmlFor="note"
                                        className="absolute top-3 -z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-gray-500 duration-300 peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:start-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:font-medium peer-focus:text-blue-600 rtl:peer-focus:left-auto rtl:peer-focus:translate-x-1/4 dark:text-gray-400 peer-focus:dark:text-blue-500"
                                    >
                                        Note
                                    </Label>
                                </div>
                                <div className="group relative z-0 mb-5 w-full">
                                    <Label htmlFor="status">Status</Label>
                                    <Select value={data.status} onValueChange={(value) => setData('status', value as 'active' | 'inactive')}>
                                        <SelectTrigger className="peer block w-full appearance-none border-0 border-b-2 border-gray-300 bg-transparent px-0 py-2.5 text-sm text-gray-900 focus:border-blue-600 focus:ring-0 focus:outline-none dark:border-gray-600 dark:text-white dark:focus:border-blue-500">
                                            <SelectValue placeholder="Select status" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>
                                <DialogFooter>
                                    <DialogClose asChild>
                                        <Button variant="outline" type="button">Cancel</Button>
                                    </DialogClose>
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        className="bg-primary hover:bg-primary/90 text-white shadow-lg dark:text-black"
                                    >
                                        {/* name == true then submit button shows loading text */}
                                        {processing
                                            ? (editingTransaction ? 'Updating...' : 'Creating...')
                                            : (editingTransaction ? 'Update' : 'Create')}
                                    </Button>
                                </DialogFooter>
                            </form>
                        </DialogContent>
                    </Dialog>
                </div>
                <div className="mb-4 flex gap-4">
                    <form onSubmit={handleSearch} className="relative flex-1">
                        <Search className="text-muted-foreground absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 transform" />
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
                            className="w-full max-w-sm rounded-lg border border-gray-200 bg-white shadow-sm dark:border-gray-700 dark:bg-gray-800"
                        >
                            <div className="flex items-center justify-between px-4 pt-4">
                                <div>
                                    <span
                                        className={`flex items-center rounded-sm p-1 text-sm ${transaction.status === 'active' ? 'bg-green-500/40' : 'bg-red-500/40'}`}
                                    >
                                        {transaction.status === 'active' ? (
                                            <CheckCircle className="mr-1 h-4 w-4" />
                                        ) : (
                                            <OctagonX className="mr-1 h-4 w-4" />
                                        )}
                                        {transaction.status.charAt(0).toUpperCase() + transaction.status.slice(1)}
                                    </span>
                                </div>
                                <div className="flex gap-2 rounded-sm px-1 py-1 hover:bg-gray-100/10">
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleShow(transaction)}
                                        className="hover:bg-green-500/10 hover:text-green-500"
                                    >
                                        <EyeIcon className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleEdit(transaction)}
                                        className="hover:bg-orange-600/10 hover:text-orange-600"
                                    >
                                        <Pencil className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDelete(transaction)}
                                        className="hover:bg-destructive/10 hover:text-destructive"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                            <div className="flex flex-col items-start px-4 pb-10">
                                <h5 className="mb-1 text-xl font-medium text-gray-900 dark:text-white">{transaction.name}</h5>
                                <div className="flex w-full items-center justify-between">
                                    <span className="text-sm text-gray-500 dark:text-gray-400">{transaction.note || 'No note'}</span>
                                    <div
                                        className="flex items-center gap-2"
                                        style={{
                                            backgroundColor: transaction.color?.color_code ? `${transaction.color.color_code}20` : undefined,
                                            borderRadius: '0.375rem', // optional: to match Tailwind rounded-md
                                            padding: '0.25rem 0.5rem', // optional: to add some padding
                                        }}
                                    >
                                        <Calendar className="text-muted-foreground h-4 w-4" />
                                        <span
                                            className="text-muted-foreground text-[12px] font-bold"
                                            style={{
                                                backgroundColor: transaction.color?.color_code ? `${transaction.color.color_code}20` : undefined,
                                                borderRadius: '0.375rem', // optional: to match Tailwind rounded-md
                                                padding: '0.25rem 0.5rem', // optional: to add some padding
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

                                {/* Progress Bar */}
                                <div className="mt-4 w-full rounded-full bg-gray-200 dark:bg-gray-700">
                                    {(() => {
                                        const saved = parseFloat(transaction.saved_amount || '0');
                                        const target = parseFloat(transaction.target_amount || '0');
                                        const percent = target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
                                        return (
                                            <div
                                                className="rounded-full p-0.5 text-center text-xs leading-none font-medium text-blue-100"
                                                style={{
                                                    width: `${percent}%`,
                                                    backgroundColor: '#3b82f6', // fallback to blue if no color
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
                                        <span className="text-center text-sm text-gray-400">
                                            {transaction.saved_amount && !isNaN(Number(transaction.saved_amount))
                                                ? Number(transaction.saved_amount).toLocaleString()
                                                : 'N/A'}
                                        </span>
                                    </p>
                                    <p className="text-sm text-gray-600">
                                        Target Amount:{' '}
                                        <span className="text-center text-sm text-gray-400">
                                            {transaction.target_amount && !isNaN(Number(transaction.target_amount))
                                                ? Number(transaction.target_amount).toLocaleString()
                                                : 'N/A'}
                                        </span>
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                    {transactions.data.length === 0 && <div className="text-muted-foreground w-full p-4 text-center">No transactions found</div>}
                </div>

                <div className="rounded-md border">
                    <div className="relative w-full overflow-auto">
                        <table className="w-full caption-bottom text-sm">
                            <thead className="[&_tr]:border-b">
                                <tr className="hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors">
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Name</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Note</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Color</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Target Amount</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Saved Amount</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Target Date</th>
                                    <th className="text-muted-foreground h-12 px-4 text-left align-middle font-medium">Status</th>
                                    <th className="text-muted-foreground h-12 px-4 text-right align-middle font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="[&_tr:last-child]:border-0">
                                {transactions.data.map((transaction) => (
                                    <tr key={transaction.id} className="hover:bg-muted/50 data-[state=selected]:bg-muted border-b transition-colors">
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
                                        <td className="p-4 align-middle">{transaction.target_amount || 'N/A'}</td>
                                        <td className="p-4 align-middle">{transaction.saved_amount || 'N/A'}</td>
                                        <td className="p-4 align-middle">
                                            {transaction.target_date ? (
                                                <div className="flex items-center gap-2">
                                                    <Calendar className="text-muted-foreground h-4 w-4" />
                                                    <span className="text-muted-foreground">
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
                                                    className="hover:bg-primary/10 hover:text-green"
                                                >
                                                    {/* Add an icon or text here, e.g. */}
                                                    <EyeIcon className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleEdit(transaction)}
                                                    className="hover:bg-primary/10 hover:text-primary"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => handleDelete(transaction)}
                                                    className="hover:bg-destructive/10 hover:text-destructive"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                                {transactions.data.length === 0 && (
                                    <tr>
                                        <td colSpan={8} className="text-muted-foreground p-4 text-center">
                                            No transactions found
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
                <div className="flex items-center justify-between px-2">
                    <div className="text-muted-foreground text-sm">
                        Showing {transactions.from} to {transactions.to} of {transactions.total} results
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button
                            variant="outline"
                            size="icon"
                            onClick={() => handlePageChange(transactions.current_page - 1)}
                            disabled={transactions.current_page === 1}
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <div className="flex items-center space-x-1">
                            {Array.from({ length: transactions.last_page }, (_, i) => i + 1).map((page) => (
                                <Button
                                    key={page}
                                    variant={page === transactions.current_page ? 'default' : 'outline'}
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
                            onClick={() => handlePageChange(transactions.current_page + 1)}
                            disabled={transactions.current_page === transactions.last_page}
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </AppLayout>
    );
}
