// resources/js/pages/wallets/Records/components/Bulk/BulkActionToolbar.tsx
// VERSION: 1.0 - Bulk Actions Toolbar
// ✅ Features: Select All, Delete, Status Change, Category Change

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Trash2, CheckCircle, XCircle, Clock, FolderOpen } from 'lucide-react';
import Swal from 'sweetalert2';

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
    subcategories?: any[];
}

interface Props {
    selectedCount: number;
    totalCount: number;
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
        <div className="sticky top-0 z-10 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl shadow-lg border border-white/20 p-3 mb-4 animate-slide-down">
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
