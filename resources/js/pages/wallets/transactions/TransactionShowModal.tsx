// resources/js/pages/wallets/transactions/TransactionShowModal.tsx
// VERSION: 4.0 - COMPLETELY REDESIGNED
// LAST UPDATED: 2025-01-13
import { useState, useMemo } from 'react';
import { useForm, router } from '@inertiajs/react';
import {
DollarSign,
Pencil,
Trash2,
X,
TrendingUp,
TrendingDown,
Calendar,
CheckCircle,
XCircle,
Target,
PiggyBank,
Gift as GiftIcon,
Scale,
} from 'lucide-react';
import clsx from 'clsx';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InputError from '@/components/input-error';
interface Color {
id: number;
color_name: string;
color_code: string;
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
note: string | null;
created_at: string;
}
interface Transaction {
id: number;
name: string;
color: Color | null;
status: 'active' | 'inactive';
target_amount: string | null;
saved_amount: string | null;
target_date: string | null;
note: string | null;
histories: TransactionHistory[];
}
interface TransactionShowModalProps {
transaction: Transaction;
onClose: () => void;
onEdit: (transaction: Transaction) => void;
}
const toastMixin = Swal.mixin({
toast: true,
position: 'top-right',
showConfirmButton: false,
timer: 3000,
timerProgressBar: true,
});
const parseHexToRgb = (hex: string): string => {
const cleanHex = hex.replace('#', '');
const r = parseInt(cleanHex.substring(0, 2), 16);
const g = parseInt(cleanHex.substring(2, 4), 16);
const b = parseInt(cleanHex.substring(4, 6), 16);
return `${r}, ${g}, ${b}`;

};
export default function TransactionShowModal({ transaction, onClose, onEdit }: TransactionShowModalProps) {
const [editingHistory, setEditingHistory] = useState<TransactionHistory | null>(null);
const bgColor = transaction.color?.color_code || '#6366f1';
const rgbColor = parseHexToRgb(bgColor);

const { data, setData, post, put, processing, reset, errors } = useForm({
    transaction_id: transaction.id,
    type: '' as 'income' | 'expense' | 'gift' | '',
    amount: '',
    payment_method: 'cash',
    charge: '',
    transaction_ref: '',
    status: 'completed' as 'pending' | 'completed' | 'failed' | '',
    date: new Date().toISOString().split('T')[0],
    time: '',
    note: '',
});

// Calculate all stats
const stats = useMemo(() => {
    const saved = parseFloat(transaction.saved_amount || '0');
    const target = parseFloat(transaction.target_amount || '0');

    const income = transaction.histories
        .filter((h) => h.type === 'income')
        .reduce((s, h) => s + parseFloat(h.amount || '0'), 0);
    const expense = transaction.histories
        .filter((h) => h.type === 'expense')
        .reduce((s, h) => s + parseFloat(h.amount || '0'), 0);
    const gift = transaction.histories
        .filter((h) => h.type === 'gift')
        .reduce((s, h) => s + parseFloat(h.amount || '0'), 0);

    const totalSaved = saved + gift;
    const balance = saved - target;
    const percent = target > 0 ? Math.min(100, Math.round((totalSaved / target) * 100)) : 0;

    const total = income + expense + gift || 1;
    const incomePercent = (income / total) * 100;
    const expensePercent = (expense / total) * 100;
    const giftPercent = (gift / total) * 100;

    return {
        saved,
        target,
        income,
        expense,
        gift,
        totalSaved,
        balance,
        percent,
        incomePercent,
        expensePercent,
        giftPercent,
    };
}, [transaction]);

const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!data.type || !data.amount || !data.payment_method || !data.status) {
        toastMixin.fire({ icon: 'error', title: 'Please fill all required fields' });
        return;
    }

    const formData = {
        transaction_id: transaction.id,
        type: data.type,
        amount: data.amount,
        payment_method: data.payment_method,
        charge: ['bkash', 'nagad', 'rocket'].includes(data.payment_method) ? data.charge || null : null,
        transaction_ref: ['bkash', 'nagad', 'rocket'].includes(data.payment_method) ? data.transaction_ref || null : null,
        status: data.status,
        date: data.date || null,
        time: data.time ? `${data.time}:00` : null,
        note: data.note || null,
    };

    if (editingHistory) {
        put(route('transactions.history.update', editingHistory.id), {
            data: formData,
            onSuccess: () => {
                reset();
                setEditingHistory(null);
                toastMixin.fire({ icon: 'success', title: 'History updated' });
            },
        });
    } else {
        post(route('transactions.history.store'), {
            data: formData,
            onSuccess: () => {
                reset();
                setData('type', '');
                toastMixin.fire({ icon: 'success', title: 'History added' });
            },
        });
    }
};

const handleEdit = (history: TransactionHistory) => {
    setEditingHistory(history);
    setData({
        transaction_id: history.transaction_id,
        type: history.type,
        amount: history.amount || '',
        payment_method: history.payment_method || 'cash',
        charge: history.charge || '',
        transaction_ref: history.transaction_ref || '',
        status: history.status || 'completed',
        date: history.date ? history.date.split('T')[0] : '',
        time: history.time && history.time.match(/^\d{2}:\d{2}/) ? history.time.substring(0, 5) : '',
        note: history.note || '',
    });
};

const handleDelete = (history: TransactionHistory) => {
    Swal.fire({
        icon: 'warning',
        title: 'Delete this entry?',
        showCancelButton: true,
        confirmButtonColor: '#dc2626',
        confirmButtonText: 'Delete',
        background: '#1f2937',
        color: '#fff',
    }).then((result) => {
        if (result.isConfirmed) {
            router.delete(route('transactions.history.destroy', history.id), {
                preserveScroll: true,
                onSuccess: () => {
                    toastMixin.fire({ icon: 'success', title: 'Deleted' });
                },
            });
        }
    });
};

return (
    <Dialog open={true} onOpenChange={onClose}>
        <DialogContent className="max-h-[95vh] max-w-[95vw] overflow-hidden border-neutral-700 bg-neutral-900 p-0 text-white md:max-w-[1400px]">
            {/* Header */}
            <div
                className="relative overflow-hidden p-6"
                style={{
                    background: `linear-gradient(135deg, rgba(${rgbColor}, 0.2) 0%, rgba(${rgbColor}, 0.05) 100%)`,
                }}
            >
                <div className="relative z-10 flex items-center justify-between">
                    <div>
                        <h2 className="text-3xl font-bold">{transaction.name}</h2>
                        <p className="mt-1 text-sm text-neutral-400">{transaction.note || 'No description'}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {transaction.status === 'active' ? (
                            <span className="flex items-center gap-1 rounded-full bg-green-500/20 px-3 py-1 text-sm font-semibold text-green-400">
                                <CheckCircle className="h-4 w-4" />
                                Active
                            </span>
                        ) : (
                            <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-3 py-1 text-sm font-semibold text-red-400">
                                <XCircle className="h-4 w-4" />
                                Inactive
                            </span>
                        )}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onEdit(transaction)}
                            className="text-neutral-400 hover:bg-white/10 hover:text-white"
                        >
                            <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClose}
                            className="text-neutral-400 hover:bg-white/10 hover:text-white"
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Animated background pattern */}
                <div className="pointer-events-none absolute inset-0 opacity-10">
                    <div
                        className="absolute inset-0"
                        style={{
                            backgroundImage: `radial-gradient(circle at 2px 2px, rgba(${rgbColor}, 0.3) 1px, transparent 0)`,
                            backgroundSize: '32px 32px',
                        }}
                    />
                </div>
            </div>

            {/* Content */}
            <div className="grid grid-cols-1 gap-6 overflow-y-auto p-6 lg:grid-cols-12" style={{ maxHeight: 'calc(95vh - 120px)' }}>
                {/* Left Column - Stats & Chart */}
                <div className="space-y-6 lg:col-span-4">
                    {/* Quick Stats Cards */}
                    <div className="grid grid-cols-2 gap-3">
                        <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 p-4 transition-all hover:from-blue-500/20">
                            <Target className="mb-2 h-8 w-8 text-blue-400 opacity-50" />
                            <p className="text-xs text-neutral-400">Goal</p>
                            <p className="text-xl font-bold">${stats.target.toLocaleString()}</p>
                        </div>

                        <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-green-500/10 to-green-600/5 p-4 transition-all hover:from-green-500/20">
                            <PiggyBank className="mb-2 h-8 w-8 text-green-400 opacity-50" />
                            <p className="text-xs text-neutral-400">Saved</p>
                            <p className="text-xl font-bold">${stats.saved.toLocaleString()}</p>
                        </div>

                        <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 p-4 transition-all hover:from-purple-500/20">
                            <GiftIcon className="mb-2 h-8 w-8 text-purple-400 opacity-50" />
                            <p className="text-xs text-neutral-400">Gifts</p>
                            <p className="text-xl font-bold">${stats.gift.toLocaleString()}</p>
                        </div>

                        <div className="group relative overflow-hidden rounded-xl bg-gradient-to-br from-orange-500/10 to-orange-600/5 p-4 transition-all hover:from-orange-500/20">
                            <Scale className="mb-2 h-8 w-8 text-orange-400 opacity-50" />
                            <p className="text-xs text-neutral-400">Balance</p>
                            <p className={clsx('text-xl font-bold', stats.balance >= 0 ? 'text-green-400' : 'text-red-400')}>
                                ${stats.balance.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    {/* Progress Circle */}
                    <div className="rounded-xl bg-neutral-800/50 p-6 backdrop-blur-sm">
                        <div className="flex items-center justify-center">
                            <div className="relative h-48 w-48">
                                {/* Background circle */}
                                <svg className="h-full w-full -rotate-90 transform">
                                    <circle
                                        cx="96"
                                        cy="96"
                                        r="88"
                                        stroke="currentColor"
                                        strokeWidth="12"
                                        fill="none"
                                        className="text-neutral-700"
                                    />
                                    {/* Progress circle */}
                                    <circle
                                        cx="96"
                                        cy="96"
                                        r="88"
                                        stroke={bgColor}
                                        strokeWidth="12"
                                        fill="none"
                                        strokeDasharray={`${(stats.percent / 100) * 553} 553`}
                                        strokeLinecap="round"
                                        className="transition-all duration-1000"
                                    />
                                </svg>
                                {/* Center text */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center">
                                    <span className="text-5xl font-bold" style={{ color: bgColor }}>
                                        {stats.percent}%
                                    </span>
                                    <span className="text-sm text-neutral-400">Complete</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Dynamic Bar Chart */}
                    <div className="rounded-xl bg-neutral-800/50 p-6 backdrop-blur-sm">
                        <h3 className="mb-4 text-lg font-semibold">Transaction Breakdown</h3>
                        <div className="space-y-4">
                            {/* Income Bar */}
                            <div>
                                <div className="mb-2 flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-green-400">
                                        <TrendingUp className="h-4 w-4" />
                                        Income
                                    </span>
                                    <span className="font-bold">${stats.income.toLocaleString()}</span>
                                </div>
                                <div className="relative h-3 overflow-hidden rounded-full bg-neutral-700">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-green-500 to-green-400 transition-all duration-1000"
                                        style={{ width: `${stats.incomePercent}%` }}
                                    />
                                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                                        {stats.incomePercent.toFixed(0)}%
                                    </span>
                                </div>
                            </div>

                            {/* Expense Bar */}
                            <div>
                                <div className="mb-2 flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-red-400">
                                        <TrendingDown className="h-4 w-4" />
                                        Expense
                                    </span>
                                    <span className="font-bold">${stats.expense.toLocaleString()}</span>
                                </div>
                                <div className="relative h-3 overflow-hidden rounded-full bg-neutral-700">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-red-500 to-red-400 transition-all duration-1000"
                                        style={{ width: `${stats.expensePercent}%` }}
                                    />
                                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                                        {stats.expensePercent.toFixed(0)}%
                                    </span>
                                </div>
                            </div>

                            {/* Gift Bar */}
                            <div>
                                <div className="mb-2 flex items-center justify-between text-sm">
                                    <span className="flex items-center gap-2 text-purple-400">
                                        <DollarSign className="h-4 w-4" />
                                        Gift
                                    </span>
                                    <span className="font-bold">${stats.gift.toLocaleString()}</span>
                                </div>
                                <div className="relative h-3 overflow-hidden rounded-full bg-neutral-700">
                                    <div
                                        className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400 transition-all duration-1000"
                                        style={{ width: `${stats.giftPercent}%` }}
                                    />
                                    <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white">
                                        {stats.giftPercent.toFixed(0)}%
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Target Date */}
                    {transaction.target_date && (
                        <div className="rounded-xl bg-neutral-800/50 p-4 backdrop-blur-sm">
                            <div className="flex items-center gap-3">
                                <Calendar className="h-8 w-8 text-neutral-400" />
                                <div>
                                    <p className="text-xs text-neutral-400">Target Date</p>
                                    <p className="text-lg font-semibold">
                                        {new Date(transaction.target_date).toLocaleDateString('en-US', {
                                            year: 'numeric',
                                            month: 'long',
                                            day: 'numeric',
                                        })}
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Middle Column - Add History Form */}
                <div className="lg:col-span-3">
                    <div className="sticky top-0 rounded-xl bg-neutral-800/50 p-6 backdrop-blur-sm">
                        <h3 className="mb-4 text-lg font-semibold">
                            {editingHistory ? 'Edit History' : 'Add History'}
                        </h3>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <Tabs value={data.type} onValueChange={(value) => setData('type', value as any)}>
                                <TabsList className="grid w-full grid-cols-3 bg-neutral-900">
                                    <TabsTrigger
                                        value="income"
                                        className="data-[state=active]:bg-green-500 data-[state=active]:text-white"
                                    >
                                        Income
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="expense"
                                        className="data-[state=active]:bg-red-500 data-[state=active]:text-white"
                                    >
                                        Expense
                                    </TabsTrigger>
                                    <TabsTrigger
                                        value="gift"
                                        className="data-[state=active]:bg-purple-500 data-[state=active]:text-white"
                                    >
                                        Gift
                                    </TabsTrigger>
                                </TabsList>
                            </Tabs>

                            <div>
                                <Label className="text-xs text-neutral-400">Amount *</Label>
                                <Input
                                    type="number"
                                    step="0.01"
                                    value={data.amount}
                                    onChange={(e) => setData('amount', e.target.value)}
                                    className="mt-1 border-neutral-700 bg-neutral-900 text-white"
                                    placeholder="0.00"
                                />
                                <InputError message={errors.amount} />
                            </div>

                            <div>
                                <Label className="text-xs text-neutral-400">Payment Method *</Label>
                                <Select value={data.payment_method} onValueChange={(value) => setData('payment_method', value)}>
                                    <SelectTrigger className="mt-1 border-neutral-700 bg-neutral-900">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-neutral-700 bg-neutral-900">
                                        <SelectItem value="cash">Cash</SelectItem>
                                        <SelectItem value="bkash">bKash</SelectItem>
                                        <SelectItem value="nagad">Nagad</SelectItem>
                                        <SelectItem value="rocket">Rocket</SelectItem>
                                        <SelectItem value="bank">Bank</SelectItem>
                                        <SelectItem value="other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            {['bkash', 'nagad', 'rocket'].includes(data.payment_method) && (
                                <>
                                    <div>
                                        <Label className="text-xs text-neutral-400">Charge</Label>
                                        <Input
                                            type="number"
                                            step="0.01"
                                            value={data.charge}
                                            onChange={(e) => setData('charge', e.target.value)}
                                            className="mt-1 border-neutral-700 bg-neutral-900 text-white"
                                            placeholder="0.00"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs text-neutral-400">Transaction Ref</Label>
                                        <Input
                                            value={data.transaction_ref}
                                            onChange={(e) => setData('transaction_ref', e.target.value)}
                                            className="mt-1 border-neutral-700 bg-neutral-900 text-white"
                                            placeholder="TXN-XXXXXXXX"
                                        />
                                    </div>
                                </>
                            )}

                            <div>
                                <Label className="text-xs text-neutral-400">Status *</Label>
                                <Select value={data.status} onValueChange={(value) => setData('status', value as any)}>
                                    <SelectTrigger className="mt-1 border-neutral-700 bg-neutral-900">
                                        <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent className="border-neutral-700 bg-neutral-900">
                                        <SelectItem value="pending">Pending</SelectItem>
                                        <SelectItem value="completed">Completed</SelectItem>
                                        <SelectItem value="failed">Failed</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div>
                                <Label className="text-xs text-neutral-400">Date</Label>
                                <Input
                                    type="date"
                                    value={data.date}
                                    onChange={(e) => setData('date', e.target.value)}
                                    className="mt-1 border-neutral-700 bg-neutral-900 text-white"
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={processing}
                                className="w-full"
                                style={{ backgroundColor: bgColor }}
                            >
                                {processing ? 'Saving...' : editingHistory ? 'Update' : 'Add History'}
                            </Button>

                            {editingHistory && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setEditingHistory(null);
                                        reset();
                                    }}
                                    className="w-full border-neutral-700"
                                >
                                    Cancel
                                </Button>
                            )}
                        </form>
                    </div>
                </div>

                {/* Right Column - History List */}
                <div className="lg:col-span-5">
                    <div className="rounded-xl bg-neutral-800/50 p-6 backdrop-blur-sm">
                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-lg font-semibold">History</h3>
                            <span className="rounded-full bg-neutral-700 px-3 py-1 text-xs font-semibold">
                                {transaction.histories.length} entries
                            </span>
                        </div>

                        <div className="space-y-3" style={{ maxHeight: '600px', overflowY: 'auto' }}>
                            {transaction.histories.length > 0 ? (
                                transaction.histories.map((history) => (
                                    <div
                                        key={history.id}
                                        className={clsx(
                                            'group relative overflow-hidden rounded-xl border-l-4 p-4 transition-all hover:shadow-lg',
                                            {
                                                'border-green-500 bg-green-500/10': history.type === 'income',
                                                'border-red-500 bg-red-500/10': history.type === 'expense',
                                                'border-purple-500 bg-purple-500/10': history.type === 'gift',
                                            }
                                        )}
                                    >
                                        <div className="flex items-center justify-between">
                                            <div className="flex-1">
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={clsx('text-sm font-bold uppercase', {
                                                            'text-green-400': history.type === 'income',
                                                            'text-red-400': history.type === 'expense',
                                                            'text-purple-400': history.type === 'gift',
                                                        })}
                                                    >
                                                        {history.type}
                                                    </span>
                                                    <span className="text-xs text-neutral-500">
                                                        • {history.payment_method}
                                                    </span>
                                                </div>
                                                <p className="mt-1 text-xs text-neutral-400">
                                                    {history.date &&
                                                        new Date(history.date).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric',
                                                            year: 'numeric',
                                                        })}
                                                </p>
                                                {history.note && (
                                                    <p className="mt-1 text-xs text-neutral-500">{history.note}</p>
                                                )}
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <div className="text-right">
                                                    <p className="text-2xl font-bold">
                                                        ${parseFloat(history.amount).toLocaleString()}
                                                    </p>
                                                    {history.charge && parseFloat(history.charge) > 0 && (
                                                        <p className="text-xs text-neutral-500">
                                                            Charge: ${parseFloat(history.charge).toLocaleString()}
                                                        </p>
                                                    )}
                                                </div>

                                                <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleEdit(history)}
                                                        className="h-8 w-8 p-0"
                                                    >
                                                        <Pencil className="h-3 w-3" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDelete(history)}
                                                        className="h-8 w-8 p-0 text-red-400 hover:bg-red-500/20"
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 text-center">
                                    <DollarSign className="h-16 w-16 text-neutral-700" />
                                    <p className="mt-4 text-neutral-500">No history entries yet</p>
                                    <p className="mt-1 text-sm text-neutral-600">Add your first transaction to get started</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </DialogContent>
    </Dialog>
);
}
