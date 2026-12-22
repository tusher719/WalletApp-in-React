// resources/js/pages/wallets/transactions/TransactionCard.tsx
// VERSION: 5.1 - Responsive Actions & Enhanced Null-Safety

import { Eye, Gift, Pencil, RefreshCw, Scale, Target, Trash2 } from 'lucide-react';
import clsx from 'clsx';
import { Transaction } from './types';

interface TransactionCardProps {
    transaction: Transaction;
    onView: (transaction: any) => void;
    onEdit: (transaction: any) => void;
    onDelete: (transaction: any) => void;
    onHistory: (transaction: any) => void;
    index: number;
}

export default function TransactionCard({
    transaction,
    onView,
    onEdit,
    onDelete,
    onHistory,
}: TransactionCardProps) {
    const saved = parseFloat(transaction?.saved_amount || '0');
    const target = parseFloat(transaction?.target_amount || '0');
    const totalGift = transaction?.histories
        ? transaction.histories
              .filter((h: any) => h.type === 'gift')
              .reduce((sum: number, h: any) => sum + parseFloat(h.amount || '0'), 0)
        : 0;
    const totalSaved = saved + totalGift;
    const remaining = Math.max(0, target - totalSaved);
    const percent = target > 0 ? Math.min(100, Math.round((totalSaved / target) * 100)) : 0;
    const isGoalReached = target > 0 && totalSaved >= target;
    const initial = ((transaction?.name || 'G').trim().charAt(0) || 'G').toUpperCase();
    const colorHex = (transaction as any)?.color?.code || (transaction as any)?.color_code || '#10b981';

    return (
        <div className="group relative overflow-hidden rounded-xl border border-neutral-200/80 bg-white p-4 shadow-xs transition-all duration-200 hover:border-emerald-500/40 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900">
            {/* Header */}
            <div className="flex items-start justify-between">
                <div className="flex items-center gap-3 min-w-0">
                    <div
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-lg font-bold shadow-xs text-white"
                        style={{ backgroundColor: colorHex }}
                    >
                        {initial}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white truncate">
                            {transaction?.name || 'Unnamed Goal'}
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400 truncate">
                            {transaction?.note || 'Savings Goal'}
                        </p>
                    </div>
                </div>

                {/* Actions: Always visible on mobile, reveal on hover for desktop */}
                <div className="flex items-center gap-0.5 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                    <button
                        type="button"
                        onClick={() => onEdit(transaction)}
                        className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
                        title="Edit"
                    >
                        <Pencil className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onView(transaction)}
                        className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
                        title="View"
                    >
                        <Eye className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onHistory(transaction)}
                        className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white cursor-pointer"
                        title="History"
                    >
                        <RefreshCw className="h-4 w-4" />
                    </button>
                    <button
                        type="button"
                        onClick={() => onDelete(transaction)}
                        className="rounded-lg p-1.5 text-neutral-500 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:text-neutral-400 dark:hover:bg-rose-950/30 dark:hover:text-rose-400 cursor-pointer"
                        title="Delete"
                    >
                        <Trash2 className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Stats Grid */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
                <div className="flex items-center gap-2 rounded-lg border border-neutral-100 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-800/50">
                    <Target className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Target Goal</p>
                        <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">৳{target.toLocaleString()}</p>
                    </div>
                    <span className={clsx('text-[10px] font-bold rounded-full px-1.5 py-0.5', isGoalReached ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400' : 'bg-neutral-200/70 text-neutral-700 dark:bg-neutral-800 dark:text-neutral-300')}>
                        {percent}%
                    </span>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-neutral-100 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-800/50">
                    <RefreshCw className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Total Saved</p>
                        <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">৳{totalSaved.toLocaleString()}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-neutral-100 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-800/50">
                    <Scale className="h-4 w-4 text-neutral-500 dark:text-neutral-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Remaining</p>
                        <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">৳{remaining.toLocaleString()}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 rounded-lg border border-neutral-100 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-800/50">
                    <Gift className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <div className="min-w-0 flex-1">
                        <p className="text-[10px] text-neutral-500 dark:text-neutral-400">Gifts / Bonus</p>
                        <p className="truncate text-sm font-bold text-neutral-900 dark:text-white">৳{totalGift.toLocaleString()}</p>
                    </div>
                </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
                <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs text-neutral-500 dark:text-neutral-400">
                        {isGoalReached ? '🎉 Goal Achieved!' : 'Progress to Goal'}
                    </span>
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">{percent}%</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
                    <div
                        className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                        style={{ width: `${percent}%`, backgroundColor: colorHex }}
                    />
                </div>
            </div>
        </div>
    );
}