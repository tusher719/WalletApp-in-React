
// resources/js/pages/wallets/transactions/HistoryModal.tsx
// VERSION: 1.0 - Modern History View
// LAST UPDATED: 2025-01-14
import { useState } from 'react';
import { X, TrendingUp, TrendingDown, Gift, Calendar, DollarSign, Filter } from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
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
date: string | null;
time: string | null;
}
interface Transaction {
id: number;
name: string;
color: Color | null;
histories: TransactionHistory[];
}
interface HistoryModalProps {
isOpen: boolean;
onClose: () => void;
transactions: Transaction[];
selectedTransactionId?: number | null;
}
export default function HistoryModal({ isOpen, onClose, transactions, selectedTransactionId }: HistoryModalProps) {
const [selectedId, setSelectedId] = useState<string>(
selectedTransactionId ? selectedTransactionId.toString() : ''
);
const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'gift'>('all');
const selectedTransaction = transactions.find((t) => t.id.toString() === selectedId);

// Filter histories by type
const filteredHistories = selectedTransaction?.histories.filter((h) => {
    if (typeFilter === 'all') return true;
    return h.type === typeFilter;
}) || [];

// Calculate totals
const totals = {
    income: filteredHistories
        .filter((h) => h.type === 'income')
        .reduce((sum, h) => sum + parseFloat(h.amount || '0'), 0),
    expense: filteredHistories
        .filter((h) => h.type === 'expense')
        .reduce((sum, h) => sum + parseFloat(h.amount || '0'), 0),
    gift: filteredHistories
        .filter((h) => h.type === 'gift')
        .reduce((sum, h) => sum + parseFloat(h.amount || '0'), 0),
};

return (
    <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-h-[90vh] overflow-hidden border-neutral-700/50 bg-neutral-900 p-0 text-white sm:max-w-[900px]">
            {/* Header */}
            <DialogHeader className="relative border-b border-neutral-700/50 px-4 py-3 sm:px-6">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-purple-600 shadow-lg">
                            <TrendingUp className="h-5 w-5 text-white" />
                        </div>
                        <div>
                            <DialogTitle className="text-lg font-bold leading-tight">Transaction History</DialogTitle>
                            <p className="text-xs text-neutral-400">View all your transaction entries</p>
                        </div>
                    </div>
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClose}
                        className="group h-9 w-9 rounded-xl p-0 transition-all duration-300 hover:rotate-90 hover:bg-red-500/20"
                    >
                        <X className="h-4 w-4 text-neutral-400 transition-colors group-hover:text-red-400" />
                    </Button>
                </div>
            </DialogHeader>

            {/* Content */}
            <div className="p-4 sm:p-6">
                {/* Filters */}
                <div className="mb-4 flex flex-col gap-3 sm:flex-row">
                    {/* Transaction Selector */}
                    <div className="flex-1">
                        <Select value={selectedId} onValueChange={setSelectedId}>
                            <SelectTrigger className="h-10 border-neutral-700 bg-neutral-800/50 text-white">
                                <SelectValue placeholder="Select a transaction" />
                            </SelectTrigger>
                            <SelectContent className="border-neutral-700 bg-neutral-800">
                                {transactions.map((t) => (
                                    <SelectItem key={t.id} value={t.id.toString()} className="text-white">
                                        <div className="flex items-center gap-2">
                                            <div
                                                className="h-3 w-3 rounded-full"
                                                style={{ backgroundColor: t.color?.color_code || '#6366f1' }}
                                            />
                                            <span>{t.name}</span>
                                            <span className="text-xs text-neutral-500">({t.histories.length})</span>
                                        </div>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>

                    {/* Type Filter */}
                    <div className="flex gap-2">
                        <Button
                            variant={typeFilter === 'all' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setTypeFilter('all')}
                            className={clsx(
                                'h-10',
                                typeFilter === 'all' ? 'bg-neutral-700' : 'border-neutral-700'
                            )}
                        >
                            <Filter className="mr-1 h-3 w-3" />
                            All
                        </Button>
                        <Button
                            variant={typeFilter === 'income' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setTypeFilter('income')}
                            className={clsx(
                                'h-10',
                                typeFilter === 'income'
                                    ? 'bg-green-500/20 text-green-400 hover:bg-green-500/30'
                                    : 'border-neutral-700'
                            )}
                        >
                            <TrendingUp className="mr-1 h-3 w-3" />
                            Income
                        </Button>
                        <Button
                            variant={typeFilter === 'expense' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setTypeFilter('expense')}
                            className={clsx(
                                'h-10',
                                typeFilter === 'expense'
                                    ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30'
                                    : 'border-neutral-700'
                            )}
                        >
                            <TrendingDown className="mr-1 h-3 w-3" />
                            Expense
                        </Button>
                        <Button
                            variant={typeFilter === 'gift' ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setTypeFilter('gift')}
                            className={clsx(
                                'h-10',
                                typeFilter === 'gift'
                                    ? 'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30'
                                    : 'border-neutral-700'
                            )}
                        >
                            <Gift className="mr-1 h-3 w-3" />
                            Gift
                        </Button>
                    </div>
                </div>

                {/* Stats Cards */}
                {selectedTransaction && (
                    <div className="mb-4 grid grid-cols-3 gap-2 sm:gap-3">
                        <div className="rounded-lg border border-green-500/30 bg-green-500/10 p-3">
                            <div className="flex items-center gap-2">
                                <TrendingUp className="h-4 w-4 text-green-400" />
                                <span className="text-xs text-green-400">Income</span>
                            </div>
                            <p className="mt-1 text-lg font-bold text-white">${totals.income.toLocaleString()}</p>
                        </div>
                        <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                            <div className="flex items-center gap-2">
                                <TrendingDown className="h-4 w-4 text-red-400" />
                                <span className="text-xs text-red-400">Expense</span>
                            </div>
                            <p className="mt-1 text-lg font-bold text-white">${totals.expense.toLocaleString()}</p>
                        </div>
                        <div className="rounded-lg border border-purple-500/30 bg-purple-500/10 p-3">
                            <div className="flex items-center gap-2">
                                <Gift className="h-4 w-4 text-purple-400" />
                                <span className="text-xs text-purple-400">Gift</span>
                            </div>
                            <p className="mt-1 text-lg font-bold text-white">${totals.gift.toLocaleString()}</p>
                        </div>
                    </div>
                )}

                {/* History List */}
                <div className="max-h-[500px] space-y-2 overflow-y-auto rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3">
                    {filteredHistories.length > 0 ? (
                        filteredHistories.map((history) => (
                            <div
                                key={history.id}
                                className="flex items-center justify-between rounded-lg border p-3 transition-all hover:bg-neutral-700/30"
                                style={{
                                    borderColor:
                                        history.type === 'income'
                                            ? 'rgba(34, 197, 94, 0.3)'
                                            : history.type === 'expense'
                                            ? 'rgba(239, 68, 68, 0.3)'
                                            : 'rgba(168, 85, 247, 0.3)',
                                    background:
                                        history.type === 'income'
                                            ? 'rgba(34, 197, 94, 0.05)'
                                            : history.type === 'expense'
                                            ? 'rgba(239, 68, 68, 0.05)'
                                            : 'rgba(168, 85, 247, 0.05)',
                                }}
                            >
                                <div className="flex-1">
                                    <div className="mb-1 flex items-center gap-2">
                                        <span
                                            className={clsx('text-sm font-bold uppercase', {
                                                'text-green-400': history.type === 'income',
                                                'text-red-400': history.type === 'expense',
                                                'text-purple-400': history.type === 'gift',
                                            })}
                                        >
                                            {history.type}
                                        </span>
                                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-xs text-neutral-400">
                                            {history.payment_method}
                                        </span>
                                        <span
                                            className={clsx('rounded-full px-2 py-0.5 text-xs font-semibold', {
                                                'bg-green-500/20 text-green-400': history.status === 'completed',
                                                'bg-yellow-500/20 text-yellow-400': history.status === 'pending',
                                                'bg-red-500/20 text-red-400': history.status === 'failed',
                                            })}
                                        >
                                            {history.status}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-neutral-500">
                                        <Calendar className="h-3 w-3" />
                                        {history.date && new Date(history.date).toLocaleDateString()}
                                        {history.time && <span>• {history.time.substring(0, 5)}</span>}
                                    </div>
                                </div>
                                <div className="flex items-center gap-1 text-xl font-bold">
                                    <DollarSign className="h-5 w-5" />
                                    {parseFloat(history.amount).toLocaleString()}
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="py-12 text-center">
                            <div className="mb-3 flex justify-center">
                                <div className="rounded-full bg-neutral-800 p-4">
                                    <TrendingUp className="h-8 w-8 text-neutral-600" />
                                </div>
                            </div>
                            <p className="text-sm font-semibold text-neutral-400">No history entries</p>
                            <p className="mt-1 text-xs text-neutral-600">
                                {selectedTransaction
                                    ? `No ${typeFilter === 'all' ? '' : typeFilter} entries found`
                                    : 'Select a transaction to view history'}
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </DialogContent>
    </Dialog>
);
}
