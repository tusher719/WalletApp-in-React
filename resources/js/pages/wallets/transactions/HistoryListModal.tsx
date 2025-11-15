// resources/js/pages/wallets/transactions/HistoryListModal.tsx
// VERSION: 2.2 - Dynamic Icon Timeline + Improved Typography
// LAST UPDATED: 2025-01-15
// FILE: HistoryListModal.tsx
// CHANGES:
// - Timeline icons instead of dots (dynamic based on type)
// - Timeline width reduced to medium
// - Left sidebar fonts increased
// - Better visual hierarchy

import { useState, useEffect, useMemo } from 'react';
import { X, TrendingUp, TrendingDown, Gift, Calendar, DollarSign, Filter, Clock, Target, CheckCircle2, Hash, Zap, ArrowUpCircle, ArrowDownCircle, GiftIcon } from 'lucide-react';
import clsx from 'clsx';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface TransactionHistory {
    id: number;
    type: 'income' | 'expense' | 'gift';
    amount: string;
    payment_method: string;
    charge: string | null;
    status: 'pending' | 'completed' | 'failed';
    date: string | null;
    time: string | null;
    transaction_ref: string | null;
    note: string | null;
}

interface Transaction {
    id: number;
    name: string;
    target_amount: string | null;
    saved_amount: string | null;
    target_date: string | null;
    current_date: string | null;
    color_id: string | null;
    histories: TransactionHistory[];
}

interface HistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    transactions: Transaction[];
    selectedTransactionId?: number | null;
}

// Animated Number Component
const AnimatedNumber = ({ value, duration = 1000 }: { value: number; duration?: number }) => {
    const [count, setCount] = useState(0);

    useEffect(() => {
        let startTime: number;
        const animate = (currentTime: number) => {
            if (!startTime) startTime = currentTime;
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            const easeOutQuart = 1 - Math.pow(1 - progress, 4);
            setCount(Math.floor(value * easeOutQuart));
            if (progress < 1) requestAnimationFrame(animate);
            else setCount(value);
        };
        requestAnimationFrame(animate);
    }, [value, duration]);

    return <>{count}</>;
};

// Get icon based on transaction type
const getTimelineIcon = (type: 'income' | 'expense' | 'gift') => {
    switch (type) {
        case 'income':
            return ArrowUpCircle;
        case 'expense':
            return ArrowDownCircle;
        case 'gift':
            return GiftIcon;
        default:
            return DollarSign;
    }
};

export default function HistoryListModal({ isOpen, onClose, transactions, selectedTransactionId }: HistoryModalProps) {
    const [selectedId, setSelectedId] = useState<string>(
        selectedTransactionId ? selectedTransactionId.toString() : ''
    );
    const [typeFilter, setTypeFilter] = useState<'all' | 'income' | 'expense' | 'gift'>('all');
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    const selectedTransaction = transactions.find((t) => t.id.toString() === selectedId);

    // Filter histories
    const filteredHistories = useMemo(() => {
        if (!selectedTransaction) return [];
        return selectedTransaction.histories
            .filter((h) => typeFilter === 'all' || h.type === typeFilter)
            .sort((a, b) => {
                const dateA = a.date ? new Date(a.date).getTime() : 0;
                const dateB = b.date ? new Date(b.date).getTime() : 0;
                return dateB - dateA;
            });
    }, [selectedTransaction, typeFilter]);

    // Calculate totals
    const totals = useMemo(() => {
        if (!filteredHistories) return { income: 0, expense: 0, gift: 0, total: 0, balance: 0 };
        const income = filteredHistories.filter((h) => h.type === 'income').reduce((s, h) => s + parseFloat(h.amount || '0'), 0);
        const expense = filteredHistories.filter((h) => h.type === 'expense').reduce((s, h) => s + parseFloat(h.amount || '0'), 0);
        const gift = filteredHistories.filter((h) => h.type === 'gift').reduce((s, h) => s + parseFloat(h.amount || '0'), 0);
        const balance = income - expense;
        return { income, expense, gift, total: income + expense + gift, balance };
    }, [filteredHistories]);

    // Calculate date info
    const dateInfo = useMemo(() => {
        if (!selectedTransaction?.target_date) return null;
        const target = new Date(selectedTransaction.target_date);
        const current = selectedTransaction.current_date ? new Date(selectedTransaction.current_date) : null;
        const today = new Date();
        const daysRemaining = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        
        let totalDays = 0;
        let daysPassed = 0;
        if (current) {
            totalDays = Math.ceil((target.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
            daysPassed = Math.ceil((today.getTime() - current.getTime()) / (1000 * 60 * 60 * 24));
        }
        
        return { target, current, daysRemaining, totalDays, daysPassed };
    }, [selectedTransaction]);

    // Calculate progress
    const progress = useMemo(() => {
        if (!selectedTransaction) return 0;
        const saved = parseFloat(selectedTransaction.saved_amount || '0');
        const target = parseFloat(selectedTransaction.target_amount || '0');
        return target > 0 ? Math.min(100, Math.round((saved / target) * 100)) : 0;
    }, [selectedTransaction]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-h-[95vh] overflow-hidden border-neutral-700/50 bg-neutral-900 p-0 text-white sm:max-w-[1100px]">
                {/* Header */}
                <DialogHeader className="border-b border-neutral-700/50 px-4 py-2">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-purple-500 to-purple-600">
                                <Calendar className="h-4 w-4 text-white" />
                            </div>
                            <div>
                                <DialogTitle className="text-base font-bold leading-tight">Transaction History</DialogTitle>
                                <p className="text-[10px] text-neutral-400">Timeline view with insights</p>
                            </div>
                        </div>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={onClose}
                            className="h-7 w-7 rounded-lg p-0 transition-all hover:rotate-90 hover:bg-red-500/20"
                        >
                            <X className="h-4 w-4 text-neutral-400" />
                        </Button>
                    </div>
                </DialogHeader>

                {/* Content */}
                <div className="overflow-y-auto p-4" style={{ maxHeight: 'calc(95vh - 60px)' }}>
                    {/* Filters Row */}
                    <div className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-center">
                        <Select value={selectedId} onValueChange={setSelectedId}>
                            <SelectTrigger className="h-8 flex-1 border-neutral-700 bg-neutral-800/50 text-xs text-white">
                                <SelectValue placeholder="Select transaction" />
                            </SelectTrigger>
                            <SelectContent className="border-neutral-700 bg-neutral-800">
                                {transactions.map((t) => (
                                    <SelectItem key={t.id} value={t.id.toString()} className="text-xs text-white">
                                        {t.name} <span className="text-neutral-500">({t.histories.length})</span>
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>

                        <div className="flex gap-1">
                            {[
                                { value: 'all', label: 'All', icon: Filter },
                                { value: 'income', label: 'Income', icon: TrendingUp, color: 'green' },
                                { value: 'expense', label: 'Expense', icon: TrendingDown, color: 'red' },
                                { value: 'gift', label: 'Gift', icon: Gift, color: 'purple' },
                            ].map((filter) => (
                                <Button
                                    key={filter.value}
                                    variant={typeFilter === filter.value ? 'default' : 'outline'}
                                    size="sm"
                                    onClick={() => setTypeFilter(filter.value as any)}
                                    className={clsx('h-8 gap-1 px-2 text-[10px]', {
                                        'bg-neutral-700': typeFilter === filter.value && filter.value === 'all',
                                        'border-neutral-700': typeFilter !== filter.value,
                                        'bg-green-500/20 text-green-400 hover:bg-green-500/30': typeFilter === filter.value && filter.color === 'green',
                                        'bg-red-500/20 text-red-400 hover:bg-red-500/30': typeFilter === filter.value && filter.color === 'red',
                                        'bg-purple-500/20 text-purple-400 hover:bg-purple-500/30': typeFilter === filter.value && filter.color === 'purple',
                                    })}
                                >
                                    <filter.icon className="h-3 w-3" />
                                    <span className="hidden sm:inline">{filter.label}</span>
                                </Button>
                            ))}
                        </div>
                    </div>

                    {selectedTransaction ? (
                        <div className="grid gap-3 lg:grid-cols-12">
                            {/* Left Column - Stats & Info (Increased font sizes) */}
                            <div className="space-y-2 lg:col-span-5">
                                {/* Income/Expense/Gift Stats */}
                                <div className="grid grid-cols-3 gap-1.5">
                                    {[
                                        { label: 'Income', value: totals.income, color: 'green', icon: TrendingUp, delay: 0 },
                                        { label: 'Expense', value: totals.expense, color: 'red', icon: TrendingDown, delay: 100 },
                                        { label: 'Gift', value: totals.gift, color: 'purple', icon: Gift, delay: 200 },
                                    ].map((stat) => (
                                        <div
                                            key={stat.label}
                                            className={clsx('rounded-lg border p-2', {
                                                'border-green-500/30 bg-green-500/10': stat.color === 'green',
                                                'border-red-500/30 bg-red-500/10': stat.color === 'red',
                                                'border-purple-500/30 bg-purple-500/10': stat.color === 'purple',
                                            })}
                                            style={{
                                                opacity: mounted ? 1 : 0,
                                                transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                                                transition: `all 0.5s ease ${stat.delay}ms`
                                            }}
                                        >
                                            <stat.icon className={clsx('h-4 w-4 mb-1', {
                                                'text-green-400': stat.color === 'green',
                                                'text-red-400': stat.color === 'red',
                                                'text-purple-400': stat.color === 'purple',
                                            })} />
                                            <p className="text-[10px] text-neutral-400">{stat.label}</p>
                                            <p className="text-sm font-bold">
                                                $<AnimatedNumber value={stat.value} />
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Balance Card */}
                                <div 
                                    className={clsx('rounded-lg border p-2.5', {
                                        'border-green-500/30 bg-green-500/10': totals.balance >= 0,
                                        'border-red-500/30 bg-red-500/10': totals.balance < 0,
                                    })}
                                    style={{
                                        opacity: mounted ? 1 : 0,
                                        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                                        transition: 'all 0.5s ease 300ms'
                                    }}
                                >
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[11px] font-medium text-neutral-400">Balance (Income - Expense)</p>
                                            <p className={clsx('text-lg font-bold', {
                                                'text-green-400': totals.balance >= 0,
                                                'text-red-400': totals.balance < 0,
                                            })}>
                                                ${totals.balance >= 0 ? '+' : ''}<AnimatedNumber value={Math.abs(totals.balance)} />
                                            </p>
                                        </div>
                                        <DollarSign className={clsx('h-7 w-7', {
                                            'text-green-400/30': totals.balance >= 0,
                                            'text-red-400/30': totals.balance < 0,
                                        })} />
                                    </div>
                                </div>

                                {/* Date Info Card */}
                                {dateInfo && (
                                    <div 
                                        className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-2.5"
                                        style={{
                                            opacity: mounted ? 1 : 0,
                                            transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                                            transition: 'all 0.5s ease 400ms'
                                        }}
                                    >
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="text-xs font-semibold text-neutral-300">Timeline</span>
                                            <span className="text-[10px] text-neutral-500">
                                                {dateInfo.totalDays > 0 && `${dateInfo.totalDays} days`}
                                            </span>
                                        </div>
                                        
                                        {dateInfo.current && (
                                            <div className="mb-2 flex items-center justify-between text-xs">
                                                <div className="flex items-center gap-1.5">
                                                    <CheckCircle2 className="h-3.5 w-3.5 text-blue-400" />
                                                    <span className="text-neutral-400">Start</span>
                                                </div>
                                                <span className="font-medium">{dateInfo.current.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                            </div>
                                        )}
                                        
                                        <div className="flex items-center justify-between text-xs">
                                            <div className="flex items-center gap-1.5">
                                                <Target className="h-3.5 w-3.5 text-red-400" />
                                                <span className="text-neutral-400">Target</span>
                                            </div>
                                            <span className="font-medium">{dateInfo.target.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
                                        </div>

                                        {dateInfo.totalDays > 0 && (
                                            <div className="mt-2">
                                                <div className="mb-1 flex items-center justify-between text-[10px]">
                                                    <span className="text-neutral-500">Progress</span>
                                                    <span className="font-bold text-neutral-400">
                                                        <AnimatedNumber value={Math.round((dateInfo.daysPassed / dateInfo.totalDays) * 100)} />%
                                                    </span>
                                                </div>
                                                <div className="h-1.5 overflow-hidden rounded-full bg-neutral-700">
                                                    <div
                                                        className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-1000"
                                                        style={{ width: `${(dateInfo.daysPassed / dateInfo.totalDays) * 100}%` }}
                                                    />
                                                </div>
                                            </div>
                                        )}

                                        <div className={clsx('mt-2 rounded px-2 py-1.5 text-center text-xs font-bold', {
                                            'bg-green-500/20 text-green-400': dateInfo.daysRemaining > 7,
                                            'bg-yellow-500/20 text-yellow-400': dateInfo.daysRemaining > 0 && dateInfo.daysRemaining <= 7,
                                            'bg-red-500/20 text-red-400': dateInfo.daysRemaining <= 0,
                                        })}>
                                            {dateInfo.daysRemaining > 0 ? `${dateInfo.daysRemaining} days left` : 
                                             dateInfo.daysRemaining === 0 ? 'Due today!' : 
                                             `${Math.abs(dateInfo.daysRemaining)} days overdue`}
                                        </div>
                                    </div>
                                )}

                                {/* Amount Progress */}
                                <div 
                                    className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-2.5"
                                    style={{
                                        opacity: mounted ? 1 : 0,
                                        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                                        transition: 'all 0.5s ease 500ms'
                                    }}
                                >
                                    <div className="mb-1.5 flex items-center justify-between">
                                        <span className="text-xs font-semibold text-neutral-300">Savings Progress</span>
                                        <span className="text-sm font-bold text-purple-400">
                                            <AnimatedNumber value={progress} />%
                                        </span>
                                    </div>
                                    <div className="h-2 overflow-hidden rounded-full bg-neutral-700">
                                        <div
                                            className="h-full rounded-full bg-gradient-to-r from-purple-500 to-pink-500 transition-all duration-1000"
                                            style={{ width: `${progress}%` }}
                                        />
                                    </div>
                                    <div className="mt-1.5 flex items-center justify-between text-[10px] text-neutral-500">
                                        <span>${parseFloat(selectedTransaction.saved_amount || '0').toLocaleString()}</span>
                                        <span>${parseFloat(selectedTransaction.target_amount || '0').toLocaleString()}</span>
                                    </div>
                                </div>

                                {/* Mini Chart */}
                                <div 
                                    className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-2.5"
                                    style={{
                                        opacity: mounted ? 1 : 0,
                                        transform: mounted ? 'translateY(0)' : 'translateY(10px)',
                                        transition: 'all 0.5s ease 600ms'
                                    }}
                                >
                                    <p className="mb-1.5 text-xs font-semibold text-neutral-300">Distribution</p>
                                    <div className="flex h-2.5 overflow-hidden rounded-full">
                                        {totals.total > 0 && (
                                            <>
                                                <div 
                                                    className="bg-green-500 transition-all duration-1000" 
                                                    style={{ width: `${(totals.income / totals.total) * 100}%` }}
                                                />
                                                <div 
                                                    className="bg-red-500 transition-all duration-1000 delay-200" 
                                                    style={{ width: `${(totals.expense / totals.total) * 100}%` }}
                                                />
                                                <div 
                                                    className="bg-purple-500 transition-all duration-1000 delay-400" 
                                                    style={{ width: `${(totals.gift / totals.total) * 100}%` }}
                                                />
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Right Column - Timeline (Medium width) */}
                            <div className="lg:col-span-7">
                                <div className="rounded-lg border border-neutral-700/50 bg-neutral-800/30 p-3">
                                    <div className="mb-3 flex items-center justify-between">
                                        <h3 className="text-sm font-semibold">Timeline</h3>
                                        <span className="rounded-full bg-neutral-700 px-2.5 py-0.5 text-[10px] font-bold">
                                            {filteredHistories.length} {typeFilter === 'all' ? 'entries' : typeFilter}
                                        </span>
                                    </div>

                                    {/* Timeline with Dynamic Icons */}
                                    <div className="space-y-3" style={{ maxHeight: '60vh', overflowY: 'auto' }}>
                                        {filteredHistories.length > 0 ? (
                                            filteredHistories.map((history, index) => {
                                                const TimelineIcon = getTimelineIcon(history.type);
                                                
                                                return (
                                                    <div
                                                        key={history.id}
                                                        className="group relative flex gap-3"
                                                        style={{
                                                            opacity: mounted ? 1 : 0,
                                                            transform: mounted ? 'translateX(0)' : 'translateX(-20px)',
                                                            transition: `all 0.5s ease ${index * 50}ms`
                                                        }}
                                                    >
                                                        {/* Dynamic Icon Timeline */}
                                                        <div className="flex flex-col items-center pt-0.5">
                                                            <div className={clsx('flex h-7 w-7 items-center justify-center rounded-full', {
                                                                'bg-green-500/20': history.type === 'income',
                                                                'bg-red-500/20': history.type === 'expense',
                                                                'bg-purple-500/20': history.type === 'gift',
                                                            })}>
                                                                <TimelineIcon className={clsx('h-4 w-4', {
                                                                    'text-green-400': history.type === 'income',
                                                                    'text-red-400': history.type === 'expense',
                                                                    'text-purple-400': history.type === 'gift',
                                                                })} />
                                                            </div>
                                                            {index < filteredHistories.length - 1 && (
                                                                <div className="my-1 h-full w-0.5 flex-1 bg-gradient-to-b from-neutral-600 to-neutral-800/50" style={{ minHeight: '16px' }} />
                                                            )}
                                                        </div>

                                                        {/* Content Card */}
                                                        <div className="flex-1 rounded-lg border border-neutral-700/30 bg-neutral-800/50 p-2.5 transition-all hover:border-neutral-600 hover:bg-neutral-800/70">
                                                            <div className="flex items-start justify-between">
                                                                <div className="flex-1">
                                                                    <div className="flex flex-wrap items-center gap-1.5">
                                                                        <span className={clsx('text-xs font-bold uppercase', {
                                                                            'text-green-400': history.type === 'income',
                                                                            'text-red-400': history.type === 'expense',
                                                                            'text-purple-400': history.type === 'gift',
                                                                        })}>
                                                                            {history.type}
                                                                        </span>
                                                                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] text-neutral-400">
                                                                            {history.payment_method}
                                                                        </span>
                                                                        <span className={clsx('rounded-full px-2 py-0.5 text-[10px] font-semibold', {
                                                                            'bg-green-500/20 text-green-400': history.status === 'completed',
                                                                            'bg-yellow-500/20 text-yellow-400': history.status === 'pending',
                                                                            'bg-red-500/20 text-red-400': history.status === 'failed',
                                                                        })}>
                                                                            {history.status}
                                                                        </span>
                                                                    </div>
                                                                    
                                                                    <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[10px] text-neutral-500">
                                                                        <Calendar className="h-3 w-3" />
                                                                        {history.date && new Date(history.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                                                                        {history.time && (
                                                                            <>
                                                                                <span>•</span>
                                                                                <Clock className="h-3 w-3" />
                                                                                {history.time.substring(0, 5)}
                                                                            </>
                                                                        )}
                                                                    </div>

                                                                    {history.transaction_ref && (
                                                                        <div className="mt-1 flex items-center gap-1 text-[10px] text-neutral-500">
                                                                            <Hash className="h-3 w-3" />
                                                                            <span className="font-mono">{history.transaction_ref}</span>
                                                                        </div>
                                                                    )}

                                                                    {history.charge && parseFloat(history.charge) > 0 && (
                                                                        <div className="mt-1 flex items-center gap-1 text-[10px] text-red-400">
                                                                            <Zap className="h-3 w-3" />
                                                                            <span>Fee: ${parseFloat(history.charge).toLocaleString()}</span>
                                                                        </div>
                                                                    )}

                                                                    {history.note && (
                                                                        <p className="mt-1 text-[10px] italic text-neutral-500">"{history.note}"</p>
                                                                    )}
                                                                </div>

                                                                <div className="text-right">
                                                                    <p className={clsx('flex items-center gap-1 text-base font-bold', {
                                                                        'text-green-400': history.type === 'income',
                                                                        'text-red-400': history.type === 'expense',
                                                                        'text-purple-400': history.type === 'gift',
                                                                    })}>
                                                                        <DollarSign className="h-4 w-4" />
                                                                        {parseFloat(history.amount).toLocaleString()}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        ) : (
                                            <div className="flex flex-col items-center py-8 text-center">
                                                <Calendar className="h-12 w-12 text-neutral-700" />
                                                <p className="mt-2 text-xs font-semibold text-neutral-400">No entries found</p>
                                                <p className="text-[10px] text-neutral-600">
                                                    {typeFilter === 'all' ? 'No history yet' : `No ${typeFilter} entries`}
                                                </p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center py-12 text-center">
                            <Calendar className="h-16 w-16 text-neutral-700" />
                            <p className="mt-3 text-sm font-semibold text-neutral-400">No transaction selected</p>
                            <p className="text-xs text-neutral-600">Select a transaction to view history</p>
                        </div>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
}
    