// resources/js/pages/wallets/transactions/components/HistoryList.tsx
// VERSION: 1.1 - Added Income/Expense/Gift Counts
// FILE: HistoryList.tsx

import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Calendar, Hash, DollarSign, TrendingUp, TrendingDown, Gift } from 'lucide-react';
import clsx from 'clsx';

interface TransactionHistory {
    id: number;
    type: 'income' | 'expense' | 'gift';
    amount: string;
    payment_method: string;
    charge?: string | null;
    status: 'pending' | 'completed' | 'failed';
    transaction_ref?: string | null;
    date?: string | null;
    time?: string | null;
    note?: string | null;
    [key: string]: any;
}

interface HistoryListProps {
    histories: any[];
    totalCount: number;
    onEdit: (history: any) => void;
    onDelete: (history: any) => void;
}

export default function HistoryList({ histories, totalCount, onEdit, onDelete }: HistoryListProps) {
    // Calculate counts by type
    const incomeCount = histories.filter((h) => h.type === 'income').length;
    const expenseCount = histories.filter((h) => h.type === 'expense').length;
    const giftCount = histories.filter((h) => h.type === 'gift').length;

    return (
        <div className="rounded-lg border border-neutral-200/80 bg-neutral-50/70 p-3 dark:border-neutral-800 dark:bg-neutral-800/50">
            {/* Header with Counts */}
            <div className="mb-3 space-y-2">
                <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold text-neutral-900 dark:text-white">Transaction History</h3>
                    <span className="rounded-full bg-neutral-200 px-2.5 py-1 text-xs font-bold text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
                        {totalCount} Total
                    </span>
                </div>

                {/* Type Count Badges */}
                <div className="flex flex-wrap gap-1.5">
                    <span className="flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <TrendingUp className="h-3 w-3" />
                        Income: {incomeCount}
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-rose-500/10 px-2 py-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
                        <TrendingDown className="h-3 w-3" />
                        Expense: {expenseCount}
                    </span>
                    <span className="flex items-center gap-1 rounded-full bg-purple-500/10 px-2 py-1 text-xs font-semibold text-purple-600 dark:text-purple-400">
                        <Gift className="h-3 w-3" />
                        Gift: {giftCount}
                    </span>
                </div>
            </div>

            {/* Scrollable History List */}
            <div className="scroll-container-600 space-y-2">
                {histories.length > 0 ? (
                    histories.map((history, index) => (
                        <div
                            key={history.id}
                            className={clsx(
                                'group relative overflow-hidden rounded-lg border-l-4 p-2.5 transition-all hover:shadow-md',
                                {
                                    'border-emerald-500 bg-emerald-50/80 dark:bg-emerald-950/20': history.type === 'income',
                                    'border-rose-500 bg-rose-50/80 dark:bg-rose-950/20': history.type === 'expense',
                                    'border-purple-500 bg-purple-50/80 dark:bg-purple-950/20': history.type === 'gift',
                                }
                            )}
                        >
                            {/* Entry Number Badge */}
                            <div className="absolute right-2 top-2">
                                <span className="rounded-full bg-neutral-200/80 px-1.5 py-0.5 text-[9px] font-bold text-neutral-600 dark:bg-white/10 dark:text-neutral-400">
                                    #{histories.length - index}
                                </span>
                            </div>

                            <div className="flex items-start justify-between">
                                <div className="flex-1 pr-8">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                        <span
                                            className={clsx('text-xs font-bold uppercase', {
                                                'text-emerald-600 dark:text-emerald-400': history.type === 'income',
                                                'text-rose-600 dark:text-rose-400': history.type === 'expense',
                                                'text-purple-600 dark:text-purple-400': history.type === 'gift',
                                            })}
                                        >
                                            {history.type}
                                        </span>
                                        <span className="rounded-full bg-neutral-200/60 px-1.5 py-0.5 text-[10px] text-neutral-700 dark:bg-white/10 dark:text-neutral-400">
                                            {history.payment_method}
                                        </span>
                                        <span
                                            className={clsx('rounded-full px-1.5 py-0.5 text-[10px] font-semibold', {
                                                'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400': history.status === 'completed',
                                                'bg-amber-500/20 text-amber-600 dark:text-amber-400': history.status === 'pending',
                                                'bg-rose-500/20 text-rose-600 dark:text-rose-400': history.status === 'failed',
                                            })}
                                        >
                                            {history.status}
                                        </span>
                                    </div>
                                    <div className="mt-1 flex items-center gap-2 text-[10px] text-neutral-500">
                                        <Calendar className="h-3 w-3" />
                                        {history.date &&
                                            new Date(history.date).toLocaleDateString('en-US', {
                                                month: 'short',
                                                day: 'numeric',
                                                year: 'numeric',
                                            })}
                                        {history.transaction_ref && (
                                            <>
                                                <span>•</span>
                                                <Hash className="h-3 w-3" />
                                                <span className="font-mono">{history.transaction_ref}</span>
                                            </>
                                        )}
                                    </div>
                                    {history.note && (
                                        <p className="mt-1 text-[10px] italic text-neutral-500">"{history.note}"</p>
                                    )}
                                </div>

                                <div className="flex items-center gap-2">
                                    <div className="text-right">
                                        <p className="text-base font-bold text-neutral-900 dark:text-white">&#x09f3;{parseFloat(history.amount).toLocaleString()}</p>
                                        {history.charge && parseFloat(history.charge) > 0 && (
                                            <p className="text-[10px] text-rose-500">
                                                Fee: ${parseFloat(history.charge).toLocaleString()}
                                            </p>
                                        )}
                                    </div>

                                    <div className="flex gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onEdit(history)}
                                            className="h-7 w-7 p-0 text-blue-400 hover:bg-blue-500/20"
                                        >
                                            <Pencil className="h-3 w-3" />
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => onDelete(history)}
                                            className="h-7 w-7 p-0 text-red-400 hover:bg-red-500/20"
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
                        <p className="mt-3 text-sm font-semibold text-neutral-500">No history entries yet</p>
                        <p className="mt-1 text-xs text-neutral-600">Add your first transaction to get started</p>
                    </div>
                )}
            </div>
        </div>
    );
}