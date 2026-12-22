// resources/js/pages/wallets/Records/components/UI/ExportDropdown.tsx
// VERSION: 2.0 - Enhanced with Export Stats & Info

import React from 'react';
import { FileText, History } from 'lucide-react';
import Swal from 'sweetalert2';

interface ExportDropdownProps {
    isOpen: boolean;
    onClose: () => void;
    onExport: (format: 'csv' | 'excel' | 'pdf') => Promise<void>;
    onShowHistory: () => void;
    exportHistoryCount: number;
    isExporting: boolean;
    exportStats?: any;
    totalRecords: number;
}

export default function ExportDropdown({
    isOpen,
    onClose,
    onExport,
    onShowHistory,
    exportHistoryCount,
    isExporting,
    exportStats = null,
    totalRecords = 0,
}: ExportDropdownProps) {
    if (!isOpen) return null;

    const handleColumnSelect = async (format: 'csv' | 'excel') => {
        const result = await Swal.fire({
            title: 'Select Columns to Export',
            html: `
                <div class="text-left space-y-2">
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="transaction_date" checked class="export-column">
                        <span>Date</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="type" checked class="export-column">
                        <span>Type</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="category" checked class="export-column">
                        <span>Category</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="subcategory" class="export-column">
                        <span>Subcategory</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="amount" checked class="export-column">
                        <span>Amount</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="account" checked class="export-column">
                        <span>Account</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="to_account" class="export-column">
                        <span>To Account</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="payment_method" class="export-column">
                        <span>Payment Method</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="reference_number" class="export-column">
                        <span>Reference Number</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="transfer_fee" class="export-column">
                        <span>Transfer Fee</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="status" checked class="export-column">
                        <span>Status</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="note" class="export-column">
                        <span>Note</span>
                    </label>
                    <label class="flex items-center gap-2 p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded cursor-pointer">
                        <input type="checkbox" value="tags" class="export-column">
                        <span>Tags</span>
                    </label>
                </div>
            `,
            showCancelButton: true,
            confirmButtonText: 'Export',
            cancelButtonText: 'Cancel',
            width: '500px',
            preConfirm: () => {
                const checkboxes = document.querySelectorAll('.export-column:checked') as NodeListOf<HTMLInputElement>;
                const selected = Array.from(checkboxes).map(cb => cb.value);

                if (selected.length === 0) {
                    Swal.showValidationMessage('Please select at least one column');
                    return false;
                }

                return selected;
            }
        });

        if (result.isConfirmed && result.value) {
            await onExport(format);
        }
    };

    return (
        <>
            <div
                className="fixed inset-0 z-10"
                onClick={onClose}
            />
            <div className="absolute right-0 top-full mt-2 w-80 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
                {/* Header */}
                <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20">
                    <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
                        Export Options
                    </h3>
                    <p className="text-xs text-gray-600 dark:text-gray-400 mt-0.5">
                        Choose your preferred format
                    </p>
                </div>

                {/* Export Options */}
                <div className="p-2">
                    {/* PDF */}
                    <button
                        onClick={() => onExport('pdf')}
                        disabled={isExporting}
                        className="w-full px-4 py-3 text-left rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group disabled:opacity-50"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-red-100 dark:bg-red-900/30 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">PDF Document</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Formatted report with styling</p>
                                {exportStats?.pdf && exportStats.pdf.count > 0 && (
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                                        {exportStats.pdf.count}x downloaded
                                    </p>
                                )}
                            </div>
                        </div>
                    </button>

                    {/* Excel */}
                    <button
                        onClick={() => handleColumnSelect('excel')}
                        disabled={isExporting}
                        className="w-full px-4 py-3 text-left rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group disabled:opacity-50"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 dark:bg-green-900/30 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                <FileText className="h-5 w-5 text-green-600 dark:text-green-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">Excel Spreadsheet</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Editable with formulas</p>
                                {exportStats?.excel && exportStats.excel.count > 0 && (
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                                        {exportStats.excel.count}x downloaded
                                    </p>
                                )}
                            </div>
                        </div>
                    </button>

                    {/* CSV */}
                    <button
                        onClick={() => handleColumnSelect('csv')}
                        disabled={isExporting}
                        className="w-full px-4 py-3 text-left rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors group disabled:opacity-50"
                    >
                        <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-gray-900 dark:text-white">CSV File</p>
                                <p className="text-xs text-gray-500 dark:text-gray-400">Universal compatibility</p>
                                {exportStats?.csv && exportStats.csv.count > 0 && (
                                    <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-0.5">
                                        {exportStats.csv.count}x downloaded
                                    </p>
                                )}
                            </div>
                        </div>
                    </button>
                </div>

                {/* Export History Link */}
                {exportHistoryCount > 0 && (
                    <>
                        <div className="border-t border-gray-200 dark:border-gray-700"></div>
                        <button
                            onClick={() => {
                                onClose();
                                onShowHistory();
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-emerald-50 dark:hover:bg-emerald-950/30 transition-colors flex items-center justify-between"
                        >
                            <span className="flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
                                <History className="h-4 w-4" />
                                Export History
                            </span>
                            <span className="text-xs bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-300 px-2 py-1 rounded-full font-semibold">
                                {exportHistoryCount}
                            </span>
                        </button>
                    </>
                )}

                {/* Footer with Stats */}
                <div className="border-t border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-900 rounded-b-lg">
                    <div className="flex items-center justify-between">
                        <p className="text-xs text-gray-600 dark:text-gray-400">
                            📊 {totalRecords.toLocaleString()} record{totalRecords !== 1 ? 's' : ''}
                        </p>
                        {exportStats && exportStats.total > 0 && (
                            <p className="text-xs text-green-600 dark:text-green-400 font-medium">
                                {exportStats.total} total export{exportStats.total !== 1 ? 's' : ''}
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
