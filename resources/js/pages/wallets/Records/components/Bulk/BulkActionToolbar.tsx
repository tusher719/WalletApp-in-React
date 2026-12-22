// resources/js/pages/wallets/Records/components/Bulk/BulkActionToolbar.tsx
// VERSION: 4.0 - FINAL CLEAN: Shows selected income/expense totals
// ✅ Features: Select All, Delete, Status Change, Category Change, Income/Expense Display

import React, { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, CheckCircle, XCircle, Clock, FolderOpen, TrendingUp, TrendingDown } from 'lucide-react';
import Swal from 'sweetalert2';

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
    subcategories?: any[];
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
}

interface Props {
    selectedCount: number;
    totalCount: number;
    selectedRecords: number[];
    allRecords: Record[];
    onSelectAll: () => void;
    onClearSelection: () => void;
    onBulkDelete: () => void;
    onBulkUpdateStatus: (status: string) => void;
    onBulkUpdateCategory: (categoryId: number, subcategoryId?: number) => void;
    categories: Category[];
    isLoading: boolean;
}

export default function BulkActionToolbar({
    selectedCount,
    totalCount,
    selectedRecords,
    allRecords,
    onSelectAll,
    onClearSelection,
    onBulkDelete,
    onBulkUpdateStatus,
    onBulkUpdateCategory,
    categories,
    isLoading
}: Props) {
    const [selectedCategory, setSelectedCategory] = useState<string>('');
    const allSelected = selectedCount === totalCount;

    // ✅ Calculate selected records income/expense totals
    const selectedTotals = useMemo(() => {
        const selected = allRecords.filter(record => selectedRecords.includes(record.id));

        const income = selected
            .filter(r => r.type === 'income')
            .reduce((sum, r) => sum + Number(r.amount), 0);

        const expense = selected
            .filter(r => r.type === 'expense')
            .reduce((sum, r) => sum + Number(r.amount), 0);

        return { income, expense };
    }, [selectedRecords, allRecords]);

    const formatCurrency = (amount: number) => {
        return `৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
    };

    const handleBulkDelete = () => {
        Swal.fire({
            title: `Delete ${selectedCount} transactions?`,
            text: "This action cannot be undone!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#dc2626',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, delete them!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                onBulkDelete();
            }
        });
    };

    const handleStatusChange = (status: string) => {
        Swal.fire({
            title: `Change status to ${status}?`,
            text: `${selectedCount} transactions will be updated`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, update!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                onBulkUpdateStatus(status);
            }
        });
    };

    const handleCategoryChange = () => {
        if (!selectedCategory) return;

        Swal.fire({
            title: 'Change category?',
            text: `${selectedCount} transactions will be updated`,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#10b981',
            cancelButtonColor: '#6b7280',
            confirmButtonText: 'Yes, update!',
            cancelButtonText: 'Cancel',
        }).then((result) => {
            if (result.isConfirmed) {
                onBulkUpdateCategory(parseInt(selectedCategory));
                setSelectedCategory('');
            }
        });
    };

    return (
        <div className="sticky top-0 z-10 bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 dark:from-emerald-700 dark:via-teal-700 dark:to-emerald-800 rounded-xl shadow-lg border border-emerald-400/30 p-3 mb-4 animate-slide-down">
            <div className="flex flex-wrap items-center justify-between gap-3">
                {/* Left: Selection Info */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2">
                        <input
                            type="checkbox"
                            checked={allSelected}
                            onChange={onSelectAll}
                            className="w-4 h-4 rounded border-white/30 bg-white/20 text-white focus:ring-2 focus:ring-white/50 cursor-pointer"
                        />
                        <span className="text-sm font-semibold text-white">
                            {selectedCount} of {totalCount} selected
                        </span>
                    </div>

                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onClearSelection}
                        className="text-white hover:bg-white/20 h-8"
                    >
                        Clear
                    </Button>

                    {/* ✅ Income/Expense Totals */}
                    <div className="hidden sm:flex items-center gap-2">
                        {/* Income Badge */}
                        {selectedTotals.income > 0 && (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/30 border border-emerald-400/50 rounded-lg">
                                <TrendingUp className="w-3.5 h-3.5 text-emerald-100" />
                                <span className="text-xs font-bold text-white">
                                    {formatCurrency(selectedTotals.income)}
                                </span>
                            </div>
                        )}

                        {/* Separator */}
                        {selectedTotals.income > 0 && selectedTotals.expense > 0 && (
                            <span className="text-white/60 text-sm">|</span>
                        )}

                        {/* Expense Badge */}
                        {selectedTotals.expense > 0 && (
                            <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/30 border border-rose-400/50 rounded-lg">
                                <TrendingDown className="w-3.5 h-3.5 text-rose-100" />
                                <span className="text-xs font-bold text-white">
                                    {formatCurrency(selectedTotals.expense)}
                                </span>
                            </div>
                        )}

                        {/* Separator */}
                        {selectedTotals.income > 0 && selectedTotals.expense > 0 && (
                            <span className="text-white/60 text-sm">|</span>
                        )}

                        {/* Net Total Badge */}
                        <div className="flex items-center gap-1.5 px-2.5 py-1 bg-white/20 border border-white/30 rounded-lg">
                            {selectedTotals.income - selectedTotals.expense >= 0 ? (
                                <TrendingUp className="w-3.5 h-3.5 text-emerald-100" />
                            ) : (
                                <TrendingDown className="w-3.5 h-3.5 text-rose-100" />
                            )}
                            <span className="text-xs font-bold text-white">
                                {formatCurrency(selectedTotals.income - selectedTotals.expense)}
                            </span>
                        </div>

                    </div>
                </div>

                {/* Right: Actions */}
                <div className="flex flex-wrap items-center gap-2">
                    {/* Delete Button */}
                    <Button
                        variant="destructive"
                        size="sm"
                        onClick={handleBulkDelete}
                        disabled={isLoading}
                        className="bg-red-600 hover:bg-red-700 text-white h-8"
                    >
                        <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                        Delete ({selectedCount})
                    </Button>

                    {/* Status Change */}
                    <div className="flex items-center gap-1 bg-white/20 rounded-lg p-1">
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange('completed')}
                            disabled={isLoading}
                            className="text-white hover:bg-white/20 h-7"
                            title="Mark as Completed"
                        >
                            <CheckCircle className="w-3.5 h-3.5 mr-1" />
                            Complete
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange('pending')}
                            disabled={isLoading}
                            className="text-white hover:bg-white/20 h-7"
                            title="Mark as Pending"
                        >
                            <Clock className="w-3.5 h-3.5 mr-1" />
                            Pending
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange('cancelled')}
                            disabled={isLoading}
                            className="text-white hover:bg-white/20 h-7"
                            title="Mark as Cancelled"
                        >
                            <XCircle className="w-3.5 h-3.5 mr-1" />
                            Cancel
                        </Button>
                    </div>

                    {/* Category Change */}
                    <div className="flex items-center gap-2 bg-white/20 rounded-lg p-1">
                        <FolderOpen className="w-4 h-4 text-white ml-2" />
                        <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                            <SelectTrigger className="h-7 w-[150px] bg-white/90 border-white/30 text-gray-900">
                                <SelectValue placeholder="Change category" />
                            </SelectTrigger>
                            <SelectContent>
                                {categories.map(cat => (
                                    <SelectItem key={cat.id} value={cat.id.toString()}>
                                        {cat.name}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={handleCategoryChange}
                            disabled={!selectedCategory || isLoading}
                            className="text-white hover:bg-white/20 h-7"
                        >
                            Apply
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
