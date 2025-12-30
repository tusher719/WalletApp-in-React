// resources/js/pages/wallets/Records/components/UI/PageHeader.tsx
// VERSION: 9.0 - Enhanced export with filters, column selection, progress

import DateRangePicker from '@/components/DateRangePicker/index';
import { Button } from '@/components/ui/button';
import { Plus, Download, FileSpreadsheet, FileText, FileBarChart, Settings2, ChartArea } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';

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

// ✅ Column options
const EXPORT_COLUMNS = [
    { value: 'date', label: 'Date', default: true },
    { value: 'time', label: 'Time', default: true },
    { value: 'type', label: 'Type', default: true },
    { value: 'category', label: 'Category', default: true },
    { value: 'subcategory', label: 'Subcategory', default: true },
    { value: 'account', label: 'Account', default: true },
    { value: 'to_account', label: 'To Account', default: true },
    { value: 'amount', label: 'Amount', default: true },
    { value: 'payment_method', label: 'Payment Method', default: true },
    { value: 'reference_number', label: 'Reference Number', default: false },
    { value: 'transfer_fee', label: 'Transfer Fee', default: false },
    { value: 'status', label: 'Status', default: true },
    { value: 'note', label: 'Note', default: true },
    { value: 'tags', label: 'Tags', default: true },
];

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
    const [selectedColumns, setSelectedColumns] = useState<string[]>(
        EXPORT_COLUMNS.filter(col => col.default).map(col => col.value)
    );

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

    // ✅ Show column selection modal
    const showColumnSelection = async (format: 'csv' | 'excel' | 'pdf') => {
        const columnsHtml = EXPORT_COLUMNS.map(col => `
            <div class="flex items-center gap-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded">
                <input
                    type="checkbox"
                    id="col_${col.value}"
                    value="${col.value}"
                    ${selectedColumns.includes(col.value) ? 'checked' : ''}
                    class="w-4 h-4 rounded border-gray-300 text-blue-600 focus:ring-2 focus:ring-blue-500"
                />
                <label for="col_${col.value}" class="text-sm text-gray-700 dark:text-gray-300 cursor-pointer flex-1">
                    ${col.label}
                </label>
            </div>
        `).join('');

        const result = await Swal.fire({
            title: 'Select Columns to Export',
            html: `
                <div class="text-left space-y-2 max-h-96 overflow-y-auto">
                    <p class="text-sm text-gray-600 dark:text-gray-400 mb-3">
                        Choose which columns to include in your export
                    </p>
                    <div class="space-y-1">
                        ${columnsHtml}
                    </div>
                </div>
            `,
            icon: 'question',
            showCancelButton: true,
            confirmButtonColor: '#3B82F6',
            cancelButtonColor: '#6B7280',
            confirmButtonText: `Export ${format.toUpperCase()}`,
            cancelButtonText: 'Cancel',
            width: '500px',
            customClass: {
                popup: 'dark:bg-gray-900',
                title: 'dark:text-white',
                htmlContainer: 'dark:text-gray-300'
            },
            preConfirm: () => {
                const checkboxes = document.querySelectorAll('input[type="checkbox"]:checked');
                const selected = Array.from(checkboxes).map((cb: any) => cb.value);

                if (selected.length === 0) {
                    Swal.showValidationMessage('Please select at least one column');
                    return false;
                }

                return selected;
            }
        });

        if (result.isConfirmed) {
            setSelectedColumns(result.value);
            await handleExport(format, result.value);
        }
    };

    // ✅ Enhanced export with filters and progress
    const handleExport = async (format: 'csv' | 'excel' | 'pdf', columns?: string[]) => {
        if (totalRecords === 0) {
            toast.error('No records to export');
            return;
        }

        setIsExporting(true);
        setShowExportMenu(false);

        const toastId = `export-${format}`;
        toast.loading(`Preparing ${format.toUpperCase()} export...`, { id: toastId });

        try {
            // ✅ Get current filters from URL
            const urlParams = new URLSearchParams(window.location.search);
            const exportParams = new URLSearchParams();

            // Add all current filters
            urlParams.forEach((value, key) => {
                if (key !== 'page') {
                    exportParams.set(key, value);
                }
            });

            // ✅ Add selected columns
            if (columns && columns.length > 0) {
                exportParams.set('columns', columns.join(','));
            }

            // ✅ Build export URL
            const exportUrl = route('record.export', { format: format }) + '?' + exportParams.toString();

            console.log('📊 Export URL:', exportUrl);
            console.log('📋 Columns:', columns);
            console.log('🔍 Filters:', Object.fromEntries(urlParams));

            // ✅ Create hidden link and trigger download
            const link = document.createElement('a');
            link.href = exportUrl;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            // ✅ Show success after delay
            setTimeout(() => {
                toast.success(
                    `${format.toUpperCase()} export downloaded! (${totalRecords} records)`,
                    { id: toastId, duration: 4000 }
                );
            }, 1000);

        } catch (error) {
            console.error('Export error:', error);
            toast.error('Export failed. Please try again.', { id: toastId });
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="space-y-4">
            {/* ✅ Header with absolute centered DatePicker */}
            <div className="relative flex items-center justify-between">
                {/* Left: Title & Subtitle */}
                <div className="flex-shrink-0">
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                        {title}
                    </h1>
                    <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                        {subtitle || `${totalRecords.toLocaleString()} total records`}
                    </p>
                </div>

                {/* ✅ Center: DatePicker (Absolutely Centered) */}
                {onDateRangeChange && (
                    <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 hidden lg:block">
                        <DateRangePicker
                            value={dateRange}
                            onChange={handleDateRangeChange}
                            placeholder="Select date range"
                        />
                    </div>
                )}

                {/* Right: Export & Add Buttons */}
                <div className="flex items-center gap-2 flex-shrink-0">
                    {/* Export Dropdown */}
                    <div className="relative">
                        <Button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            disabled={isExporting || totalRecords === 0}
                            size="sm"
                            variant="outline"
                            className="h-10 border-gray-300 bg-white hover:bg-gray-50 dark:border-gray-600 dark:bg-gray-800 dark:hover:bg-gray-700 whitespace-nowrap"
                            title={totalRecords === 0 ? 'No records to export' : 'Export filtered data'}
                        >
                            <Download className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Export</span>
                            {totalRecords > 0 && (
                                <span className="ml-2 rounded-full bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium hidden lg:inline">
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
                                <div className="absolute right-0 top-full mt-2 z-20 w-72 rounded-lg border border-gray-200 bg-white shadow-xl dark:border-gray-700 dark:bg-gray-800">
                                    <div className="p-2">
                                        {/* CSV Export */}
                                        <button
                                            onClick={() => showColumnSelection('csv')}
                                            disabled={isExporting}
                                            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileSpreadsheet className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0" />
                                            <div className="flex-1 text-left">
                                                <div className="font-medium">Export as CSV</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    Excel, Google Sheets • With filters
                                                </div>
                                            </div>
                                            <Settings2 className="h-4 w-4 text-gray-400" />
                                        </button>

                                        {/* Excel Export */}
                                        <button
                                            onClick={() => showColumnSelection('excel')}
                                            disabled={isExporting}
                                            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileBarChart className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                                            <div className="flex-1 text-left">
                                                <div className="font-medium">Export as Excel</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    Microsoft Excel • Formatted
                                                </div>
                                            </div>
                                            <Settings2 className="h-4 w-4 text-gray-400" />
                                        </button>

                                        {/* PDF Export */}
                                        <button
                                            onClick={() => showColumnSelection('pdf')}
                                            disabled={isExporting}
                                            className="flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm text-gray-700 transition-colors hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                                        >
                                            <FileText className="h-5 w-5 text-red-600 dark:text-red-400 flex-shrink-0" />
                                            <div className="flex-1 text-left">
                                                <div className="font-medium">Export as PDF</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    Print-ready report
                                                </div>
                                            </div>
                                            <Settings2 className="h-4 w-4 text-gray-400" />
                                        </button>
                                    </div>

                                    {/* Footer Info */}
                                    <div className="border-t border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-900 rounded-b-lg">
                                        <p className="flex text-xs text-gray-500 dark:text-gray-400">
                                            <ChartArea className='h-4 w-4'/> Exporting {totalRecords} filtered record{totalRecords !== 1 ? 's' : ''}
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
                            className="h-10 bg-green-600 hover:bg-green-700 text-white flex-shrink-0 whitespace-nowrap shadow-sm"
                        >
                            <Plus className="h-4 w-4 sm:mr-2" />
                            <span className="hidden sm:inline">Add Transaction</span>
                        </Button>
                    )}
                </div>
            </div>

            {/* ✅ Mobile: DatePicker Below (Centered) */}
            {onDateRangeChange && (
                <div className="flex justify-center lg:hidden">
                    <DateRangePicker
                        value={dateRange}
                        onChange={handleDateRangeChange}
                        placeholder="Select date range"
                    />
                </div>
            )}
        </div>
    );
}
