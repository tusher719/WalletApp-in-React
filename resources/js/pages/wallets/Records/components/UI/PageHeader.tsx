// resources/js/pages/wallets/Records/components/UI/PageHeader.tsx
// VERSION: 4.0 - FIXED: Export with proper route handling
// ✅ Features: Date Range, Export (CSV/Excel/PDF), Add Button

import DateRangePicker from '@/components/DateRangePicker/index';
import { Button } from '@/components/ui/button';
import { Plus, Download, FileSpreadsheet, FileText, FileBarChart } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    totalRecords?: number;
    onAddClick?: () => void;
    showAddButton?: boolean;
    dateRange?: {
        from: Date | undefined;
        to: Date | undefined;
    };
    onDateRangeChange?: (range: {
        from: Date | undefined;
        to: Date | undefined;
        start_date: string;
        end_date: string;
        preset?: string
    }) => void;
    filters?: any;
}

const STORAGE_KEY = 'records_date_range';

export default function PageHeader({
    title,
    subtitle,
    totalRecords = 0,
    onAddClick,
    showAddButton = true,
    dateRange,
    onDateRangeChange,
    filters = {}
}: PageHeaderProps) {
    const [isExporting, setIsExporting] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);

    const handleDateRangeChange = (range: {
        from: Date | undefined;
        to: Date | undefined;
        start_date: string;
        end_date: string;
        preset?: string;
    }) => {
        const toSave = {
            from: range.from?.toISOString(),
            to: range.to?.toISOString(),
            start_date: range.start_date,
            end_date: range.end_date,
            preset: range.preset,
        };
        localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));

        if (onDateRangeChange) {
            onDateRangeChange(range);
        }
    };

    const handleExport = async (format: 'csv' | 'excel' | 'pdf') => {
        if (totalRecords === 0) {
            toast.error('No records to export');
            return;
        }

        setIsExporting(true);
        setShowExportMenu(false);

        const toastId = `export-${format}`;
        toast.loading(`Preparing ${format.toUpperCase()} export...`, { id: toastId });

        try {
            // Build query params from current filters
            const params = new URLSearchParams();

            // Add format
            params.append('format', format);

            // Add filters
            Object.entries(filters).forEach(([key, value]: [string, any]) => {
                if (value !== '' && value !== null && value !== undefined) {
                    if (Array.isArray(value) && value.length > 0) {
                        // For arrays, send as comma-separated
                        params.append(key, value.join(','));
                    } else if (!Array.isArray(value)) {
                        params.append(key, value.toString());
                    }
                }
            });

            // Build the full URL
            const baseUrl = route('record.export');
            const fullUrl = `${baseUrl}?${params.toString()}`;

            console.log('📊 Export URL:', fullUrl);

            // Create a hidden link and click it to trigger download
            const link = document.createElement('a');
            link.href = fullUrl;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // Show success after a short delay
            setTimeout(() => {
                toast.success(`${format.toUpperCase()} export downloaded!`, { id: toastId });
            }, 500);

        } catch (error) {
            console.error('Export error:', error);
            toast.error('Export failed. Please try again.', { id: toastId });
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-3">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{title}</h1>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                        {subtitle || `${totalRecords.toLocaleString()} total records`}
                    </p>
                </div>

                <div className="flex items-center gap-2">
                    {/* Date Range Picker */}
                    {onDateRangeChange && (
                        <div className="rounded-sm border border-gray-200 bg-white p-2 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800">
                            <DateRangePicker
                                value={dateRange}
                                onChange={handleDateRangeChange}
                                className="w-full sm:w-auto"
                                placeholder="Select date range"
                            />
                        </div>
                    )}

                    {/* Export Dropdown */}
                    <div className="relative">
                        <Button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            disabled={isExporting || totalRecords === 0}
                            size="sm"
                            variant="outline"
                            className="border-gray-200 bg-white hover:bg-gray-50 dark:border-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700"
                            title={totalRecords === 0 ? 'No records to export' : 'Export data'}
                        >
                            <Download className="mr-1.5 h-4 w-4" />
                            Export
                            {totalRecords > 0 && (
                                <span className="ml-1.5 rounded-full bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium">
                                    {totalRecords}
                                </span>
                            )}
                        </Button>

                        {showExportMenu && (
                            <>
                                {/* Backdrop */}
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setShowExportMenu(false)}
                                />

                                {/* Dropdown Menu */}
                                <div className="absolute right-0 top-full mt-2 z-20 w-56 rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
                                    <div className="p-2">
                                        {/* CSV Export */}
                                        <button
                                            onClick={() => handleExport('csv')}
                                            disabled={isExporting}
                                            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileSpreadsheet className="h-5 w-5 text-green-600 dark:text-green-400" />
                                            <div className="flex-1 text-left">
                                                <div className="font-medium">Export as CSV</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    Excel, Google Sheets
                                                </div>
                                            </div>
                                        </button>

                                        {/* Excel Export */}
                                        <button
                                            onClick={() => handleExport('excel')}
                                            disabled={isExporting}
                                            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileBarChart className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                            <div className="flex-1 text-left">
                                                <div className="font-medium">Export as Excel</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    Microsoft Excel format
                                                </div>
                                            </div>
                                        </button>

                                        {/* PDF Export */}
                                        <button
                                            onClick={() => handleExport('pdf')}
                                            disabled={isExporting}
                                            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileText className="h-5 w-5 text-red-600 dark:text-red-400" />
                                            <div className="flex-1 text-left">
                                                <div className="font-medium">Export as PDF</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    Print-ready report
                                                </div>
                                            </div>
                                        </button>
                                    </div>

                                    {/* Footer Info */}
                                    <div className="border-t border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-900 rounded-b-lg">
                                        <p className="text-xs text-gray-500 dark:text-gray-400">
                                            📊 Exporting {totalRecords} record{totalRecords !== 1 ? 's' : ''}
                                        </p>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Add Button */}
                    {showAddButton && onAddClick && (
                        <Button
                            onClick={onAddClick}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700 text-white border-transparent dark:bg-green-600 dark:hover:bg-green-700 w-full sm:w-auto shadow-sm"
                        >
                            <Plus className="mr-1.5 h-4 w-4" />
                            Add Transaction
                        </Button>
                    )}
                </div>
            </div>
        </div>
    );
}
