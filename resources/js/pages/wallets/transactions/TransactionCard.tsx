// resources/js/pages/wallets/transactions/TransactionCard.tsx
// VERSION: 4.0 - CRITICAL FIX: color_id now stores hex code directly
// LAST UPDATED: 2025-01-14
// CHANGES: Removed Color interface, color_id is now string (hex code)

import { Eye, Gift, History, Pencil, RefreshCw, Scale, Target, Trash2 } from 'lucide-react';
import clsx from 'clsx';

interface TransactionHistory {
    id: number;
    type: 'income' | 'expense' | 'gift';
    amount: string;
}

interface Transaction {
    id: number;
    name: string;
    icon: string | null;
    color_id: string | null; // ✅ Now stores hex code like #6366f1
    status: 'active' | 'inactive';
    target_amount: string | null;
    saved_amount: string | null;
    note: string | null;
    histories: TransactionHistory[];
}

interface TransactionCardProps {
    transaction: Transaction;
    onView: (transaction: Transaction) => void;
    onEdit: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction) => void;
    onHistory: (transaction: Transaction) => void;
    index: number;
}

const parseHexToRgb = (hex: string): string => {
    const cleanHex = hex.replace('#', '');
    const r = parseInt(cleanHex.substring(0, 2), 16);
    const g = parseInt(cleanHex.substring(2, 4), 16);
    const b = parseInt(cleanHex.substring(4, 6), 16);
    return `${r}, ${g}, ${b}`;
};

export default function TransactionCard({
    transaction,
    onView,
    onEdit,
    onDelete,
    onHistory,
    index,
}: TransactionCardProps) {
    const saved = parseFloat(transaction.saved_amount || '0');
    const target = parseFloat(transaction.target_amount || '0');
    const totalGift = transaction.histories
        ? transaction.histories
              .filter((h) => h.type === 'gift')
              .reduce((sum, h) => sum + parseFloat(h.amount || '0'), 0)
        : 0;
    const totalSaved = saved + totalGift;
    const remaining = saved - target;
    const percent = target > 0 ? Math.min(100, Math.round((totalSaved / target) * 100)) : 0;

    const percentChange = target > 0 ? ((saved - target) / target * 100).toFixed(2) : '0.00';
    const isPositive = saved >= target;

    // ✅ CRITICAL FIX: color_id is now hex code string
    const bgColor = transaction.color_id || '#6366f1';
    const rgbColor = parseHexToRgb(bgColor);

    return (
        <div
            className="animate-fadeIn group relative overflow-hidden rounded-xl border transition-all duration-300 hover:shadow-2xl"
            style={{
                animationDelay: `${index * 0.05}s`,
                backgroundColor: `rgba(${rgbColor}, 0.05)`,
                borderColor: `rgba(${rgbColor}, 0.2)`,
            }}
        >
            {/* Gradient overlay on hover */}
            <div
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                    background: `radial-gradient(circle at top right, rgba(${rgbColor}, 0.15), transparent 70%)`,
                }}
            />

            {/* Content */}
            <div className="relative z-10 p-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                        <div
                            className="flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold text-white shadow-lg"
                            style={{ backgroundColor: bgColor }}
                        >
                            {transaction.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h3 className="text-base font-bold text-white">{transaction.name}</h3>
                            <p className="text-xs text-neutral-400">{transaction.note || 'No note'}</p>
                        </div>
                    </div>

                    {/* Actions */}
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                        <button
                            onClick={() => onEdit(transaction)}
                            className="rounded-lg p-1.5 text-neutral-400 transition-all hover:bg-neutral-700/50 hover:text-white"
                        >
                            <Pencil className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onView(transaction)}
                            className="rounded-lg p-1.5 text-neutral-400 transition-all hover:bg-neutral-700/50 hover:text-white"
                        >
                            <Eye className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onDelete(transaction)}
                            className="rounded-lg p-1.5 text-neutral-400 transition-all hover:bg-red-500/20 hover:text-red-400"
                        >
                            <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                            onClick={() => onHistory(transaction)}
                            className="rounded-lg p-1.5 text-neutral-400 transition-all hover:bg-neutral-700/50 hover:text-white"
                        >
                            <RefreshCw className="h-4 w-4" />
                        </button>
                    </div>
                </div>

                {/* Stats */}
                <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2 rounded-lg bg-neutral-800/50 p-2 backdrop-blur-sm">
                        <Target className="h-4 w-4 text-red-400" />
                        <div className="flex-1">
                            <p className="text-[10px] text-neutral-500">Goal</p>
                            <p className="text-sm font-bold text-white">{target.toLocaleString()}</p>
                        </div>
                        <span className={clsx('text-[10px] font-semibold', isPositive ? 'text-green-400' : 'text-red-400')}>
                            {isPositive ? '+' : ''}{percentChange}%
                        </span>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg bg-neutral-800/50 p-2 backdrop-blur-sm">
                        <RefreshCw className="h-4 w-4 text-green-400" />
                        <div className="flex-1">
                            <p className="text-[10px] text-neutral-500">Savings</p>
                            <p className="text-sm font-bold text-white">{saved.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg bg-neutral-800/50 p-2 backdrop-blur-sm">
                        <Scale className="h-4 w-4 text-orange-400" />
                        <div className="flex-1">
                            <p className="text-[10px] text-neutral-500">Remaining</p>
                            <p className="text-sm font-bold text-white">{remaining.toLocaleString()}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-2 rounded-lg bg-neutral-800/50 p-2 backdrop-blur-sm">
                        <Gift className="h-4 w-4 text-purple-400" />
                        <div className="flex-1">
                            <p className="text-[10px] text-neutral-500">Gifts</p>
                            <p className="text-sm font-bold text-white">{totalGift.toLocaleString()}</p>
                        </div>
                    </div>
                </div>

                {/* Progress */}
                <div className="mt-4">
                    <div className="mb-1 flex items-center justify-between">
                        <span className="text-xs text-neutral-400">Progress</span>
                        <span className="text-xs font-bold" style={{ color: bgColor }}>{percent}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-neutral-800">
                        <div
                            className="h-full rounded-full transition-all duration-500"
                            style={{
                                width: `${percent}%`,
                                backgroundColor: bgColor,
                            }}
                        />
                    </div>
                </div>
            </div>
        </div>
    );
}