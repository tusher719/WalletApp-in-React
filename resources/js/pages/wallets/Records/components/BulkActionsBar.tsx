// resources/js/pages/wallets/Records/Components/BulkActionsBar.tsx

import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import toast from 'react-hot-toast';
import { Trash2, Download, X } from 'lucide-react';

interface Props {
    selectedIds: number[];
    onClearSelection: () => void;
    filters?: any;
}

export default function BulkActionsBar({ selectedIds, onClearSelection, filters }: Props) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleBulkDelete = () => {
        if (!confirm(`Are you sure you want to delete ${selectedIds.length} transactions?`)) {
            return;
        }

        setIsDeleting(true);
        router.post(route('record.bulk-delete'),
            { record_ids: selectedIds },
            {
                preserveScroll: true,
                onSuccess: () => {
                    toast.success(`${selectedIds.length} transactions deleted`);
                    onClearSelection();
                },
                onError: () => {
                    toast.error('Failed to delete transactions');
                },
                onFinish: () => {
                    setIsDeleting(false);
                }
            }
        );
    };

    const handleExport = (format: 'csv' | 'excel' | 'pdf') => {
        const params = new URLSearchParams();

        if (filters) {
            Object.entries(filters).forEach(([key, value]) => {
                if (value) params.append(key, String(value));
            });
        }

        const url = route('record.export', { format }) + '?' + params.toString();
        window.open(url, '_blank');
        toast.success(`Exporting as ${format.toUpperCase()}...`);
    };

    if (selectedIds.length === 0) return null;

    return (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40">
            <div className="bg-gray-900 text-white rounded-lg shadow-2xl p-3 flex items-center gap-3">
                <div className="flex items-center gap-2 px-2">
                    <span className="text-sm font-medium">
                        {selectedIds.length} selected
                    </span>
                </div>

                <div className="h-6 w-px bg-gray-700" />

                <button
                    onClick={handleBulkDelete}
                    disabled={isDeleting}
                    className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors disabled:opacity-50"
                >
                    <Trash2 className="w-4 h-4" />
                    Delete
                </button>

                <div className="h-6 w-px bg-gray-700" />

                <div className="flex items-center gap-1">
                    <button
                        onClick={() => handleExport('csv')}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        CSV
                    </button>
                    <button
                        onClick={() => handleExport('excel')}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        Excel
                    </button>
                    <button
                        onClick={() => handleExport('pdf')}
                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-300 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        PDF
                    </button>
                </div>

                <div className="h-6 w-px bg-gray-700" />

                <button
                    onClick={onClearSelection}
                    className="p-1.5 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors"
                    title="Clear selection"
                >
                    <X className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
}
