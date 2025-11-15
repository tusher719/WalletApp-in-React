// resources/js/pages/wallets/transactions/TransactionShowModal.tsx
// VERSION: FINAL - All Issues Fixed
// FILE: TransactionShowModal.tsx

import { useState, useMemo } from 'react';
import { useForm, router } from '@inertiajs/react';
import { X, CheckCircle, XCircle, Pencil } from 'lucide-react';
import Swal from 'sweetalert2';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { VisuallyHidden } from '@radix-ui/react-visually-hidden';
import StatsCards from './components/StatsCards';
import ProgressCircle from './components/ProgressCircle';
import TransactionBreakdown from './components/TransactionBreakdown';
import TargetDateCard from './components/TargetDateCard';
import HistoryForm from './components/HistoryForm';
import HistoryList from './components/HistoryList';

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
    color_id: string | null;
    status: 'active' | 'inactive';
    target_amount: string | null;
    saved_amount: string | null;
    target_date: string | null;
    current_date: string | null; // ✅ ADDED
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
    const bgColor = transaction.color_id || '#6366f1';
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
        const balance = totalSaved - target;
        const percent = target > 0 ? Math.min(100, Math.round((totalSaved / target) * 100)) : 0;

        const total = income + expense + gift || 1;
        const incomePercent = (income / total) * 100;
        const expensePercent = (expense / total) * 100;
        const giftPercent = (gift / total) * 100;

        const incomeCount = transaction.histories.filter((h) => h.type === 'income').length;
        const expenseCount = transaction.histories.filter((h) => h.type === 'expense').length;
        const giftCount = transaction.histories.filter((h) => h.type === 'gift').length;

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
            incomeCount,
            expenseCount,
            giftCount,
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
            transaction_ref: ['bkash', 'nagad', 'rocket'].includes(data.payment_method)
                ? data.transaction_ref || null
                : null,
            status: data.status,
            date: data.date || null,
            time: data.time ? `${data.time}:00` : null,
            note: data.note || null,
        };

        if (editingHistory) {
            put(route('transactions.history.update', editingHistory.id), formData, {
                preserveScroll: true,
                preserveState: true,
                only: ['transaction'],
                onSuccess: () => {
                    reset();
                    setEditingHistory(null);
                    toastMixin.fire({ icon: 'success', title: 'History updated' });
                },
            });
        } else {
            post(route('transactions.history.store'), formData, {
                preserveScroll: true,
                preserveState: true,
                only: ['transaction'],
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
                    preserveState: true,
                    only: ['transaction'],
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
                {/* Hidden Accessibility Elements */}
                <VisuallyHidden>
                    <DialogTitle>{transaction.name}</DialogTitle>
                    <DialogDescription>Transaction details and history</DialogDescription>
                </VisuallyHidden>

                {/* Header */}
                <div
                    className="relative overflow-hidden p-4"
                    style={{
                        background: `linear-gradient(135deg, rgba(${rgbColor}, 0.2) 0%, rgba(${rgbColor}, 0.05) 100%)`,
                    }}
                >
                    <div className="relative z-10 flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold">{transaction.name}</h2>
                            <p className="text-xs text-neutral-400">{transaction.note || 'No description'}</p>
                        </div>
                        <div className="flex items-center gap-2">
                            {transaction.status === 'active' ? (
                                <span className="flex items-center gap-1 rounded-full bg-green-500/20 px-2 py-1 text-xs font-semibold text-green-400">
                                    <CheckCircle className="h-3 w-3" />
                                    Active
                                </span>
                            ) : (
                                <span className="flex items-center gap-1 rounded-full bg-red-500/20 px-2 py-1 text-xs font-semibold text-red-400">
                                    <XCircle className="h-3 w-3" />
                                    Inactive
                                </span>
                            )}
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => onEdit(transaction)}
                                className="h-8 w-8 p-0 text-neutral-400 hover:bg-white/10 hover:text-white"
                            >
                                <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={onClose}
                                className="h-8 w-8 p-0 text-neutral-400 hover:bg-white/10 hover:text-white"
                            >
                                <X className="h-4 w-4" />
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div
                    className="grid grid-cols-1 gap-4 overflow-y-auto p-4 lg:grid-cols-12"
                    style={{ maxHeight: 'calc(95vh - 100px)' }}
                >
                    {/* Left Column */}
                    <div className="space-y-3 lg:col-span-4">
                        <StatsCards
                            target={stats.target}
                            totalSaved={stats.totalSaved}
                            gift={stats.gift}
                            balance={stats.balance}
                        />
                        <ProgressCircle percent={stats.percent} bgColor={bgColor} />
                        <TransactionBreakdown
                            income={stats.income}
                            expense={stats.expense}
                            gift={stats.gift}
                            incomePercent={stats.incomePercent}
                            expensePercent={stats.expensePercent}
                            giftPercent={stats.giftPercent}
                            incomeCount={stats.incomeCount}
                            expenseCount={stats.expenseCount}
                            giftCount={stats.giftCount}
                        />
                        {/* ✅ FIXED: Added currentDate prop */}
                        <TargetDateCard 
                            targetDate={transaction.target_date} 
                            currentDate={transaction.current_date}
                        />
                    </div>

                    {/* Middle Column */}
                    <div className="lg:col-span-3">
                        <HistoryForm
                            data={data}
                            setData={setData}
                            processing={processing}
                            errors={errors}
                            bgColor={bgColor}
                            editingHistory={editingHistory}
                            onSubmit={handleSubmit}
                            onCancel={() => {
                                setEditingHistory(null);
                                reset();
                            }}
                        />
                    </div>

                    {/* Right Column */}
                    <div className="lg:col-span-5">
                        <HistoryList
                            histories={transaction.histories}
                            totalCount={transaction.histories.length}
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                        />
                    </div>
                </div>
            </DialogContent>
        </Dialog>
    );
}