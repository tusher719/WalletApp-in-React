// resources/js/pages/wallets/Records/components/UI/PageHeader.tsx
// VERSION: 13.0 - Using Separate Export Components

import DateRangePicker from '@/components/DateRangePicker/index';
import { Button } from '@/components/ui/button';
import { Plus, Download, FileSpreadsheet, FileText, FileBarChart } from 'lucide-react';
import { useState } from 'react';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import { router } from '@inertiajs/react';
import ExportDropdown from './ExportDropdown';
import ExportHistoryModal from './ExportHistoryModal';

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
    exportStats?: any;
    exportHistory?: any[];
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
    filters = {},
    exportStats = null,
    exportHistory = [],
}: PageHeaderProps) {
        // ✅ ADD DEBUG
    console.log('=== PAGE HEADER DEBUG ===');
    console.log('exportStats:', exportStats);
    console.log('exportHistory:', exportHistory);
    console.log('exportHistory.length:', exportHistory?.length);

    const [isExporting, setIsExporting] = useState(false);
    const [showExportMenu, setShowExportMenu] = useState(false);
    const [showExportHistory, setShowExportHistory] = useState(false);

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
            const urlParams = new URLSearchParams(window.location.search);
            const exportParams = new URLSearchParams();

            urlParams.forEach((value, key) => {
                if (key !== 'page') {
                    exportParams.set(key, value);
                }
            });

            const exportUrl = route('record.export', { format: format }) + '?' + exportParams.toString();

            const link = document.createElement('a');
            link.href = exportUrl;
            link.style.display = 'none';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);

            setTimeout(() => {
                toast.success(
                    `${format.toUpperCase()} export downloaded! (${totalRecords} records)`,
                    { id: toastId, duration: 4000 }
                );
                router.reload({ only: ['exportHistory'] });
            }, 1000);

        } catch (error) {
            console.error('Export error:', error);
            toast.error('Export failed. Please try again.', { id: toastId });
        } finally {
            setIsExporting(false);
        }
    };

    const formatLastDownload = (lastExport: any) => {
        if (!lastExport) return 'Never';
        const date = new Date(lastExport.created_at);
        return date.toLocaleDateString('en-US', {
            weekday: 'short',
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: 'numeric',
            minute: '2-digit',
            hour12: true
        });
    };

    const getMostRecentExport = () => {
        if (!exportStats || exportStats.total === 0) return null;

        const allExports = [
            exportStats.csv?.last,
            exportStats.excel?.last,
            exportStats.pdf?.last
        ].filter(Boolean);

        if (allExports.length === 0) return null;

        return allExports.reduce((latest, current) => {
            const latestDate = new Date(latest.created_at);
            const currentDate = new Date(current.created_at);
            return currentDate > latestDate ? current : latest;
        });
    };

    const mostRecentExport = getMostRecentExport();

    return (
        <div className="space-y-2 sm:space-y-3">
            {/* Mobile Layout */}
            <div className="flex items-center justify-between gap-2 sm:hidden">
                <h1 className="text-lg font-bold text-gray-900 dark:text-white truncate">
                    {title}
                </h1>

                <div className="flex items-center gap-1 flex-shrink-0">
                    <div className="relative">
                        <Button
                            onClick={() => setShowExportMenu(!showExportMenu)}
                            disabled={isExporting || totalRecords === 0}
                            size="sm"
                            variant="outline"
                            className="h-8 w-8 p-0 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700"
                        >
                            <Download className="h-3.5 w-3.5 text-gray-700 dark:text-gray-300" />
                        </Button>

                        <ExportDropdown
                            isOpen={showExportMenu}
                            onClose={() => setShowExportMenu(false)}
                            onExport={handleExport}
                            onShowHistory={() => setShowExportHistory(true)}
                            exportHistoryCount={exportHistory.length}
                            isExporting={isExporting}
                            exportStats={exportStats} // ✅ ADD THIS
                            totalRecords={totalRecords} // ✅ ADD THIS
                        />

                        <ExportHistoryModal
                            isOpen={showExportHistory}
                            onClose={() => setShowExportHistory(false)}
                            onBack={() => { // ✅ ADD THIS
                                setShowExportHistory(false);
                                setShowExportMenu(true);
                            }}
                            exportHistory={exportHistory}
                        />
                    </div>

                    {showAddButton && onAddClick && (
                        <Button
                            onClick={onAddClick}
                            size="sm"
                            className="h-8 w-8 p-0 bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
                        >
                            <Plus className="h-4 w-4" />
                        </Button>
                    )}
                </div>
            </div>

            {/* Mobile: Subtitle + Stats Row */}
            <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 sm:hidden">
                <span>{totalRecords.toLocaleString()} records</span>

                {mostRecentExport && exportStats && (
                    <>
                        <span className="text-gray-300 dark:text-gray-600">•</span>
                        <div className="flex items-center gap-1">
                            <Download className="h-3 w-3 text-green-600 dark:text-green-400" />
                            <span className="truncate">{exportStats.total}x</span>
                        </div>
                    </>
                )}
            </div>

            {/* Desktop Layout */}
            <div className="hidden sm:block">
                <div className="relative flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 sm:gap-4">

                    {/* Left: Title & Stats */}
                    <div className="flex-shrink-0 min-w-0">
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-white truncate">
                            {title}
                        </h1>

                        <div className="mt-1 flex flex-wrap items-center gap-2">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                {subtitle || `${totalRecords.toLocaleString()} total records`}
                            </p>

                            {mostRecentExport && exportStats && exportStats.total > 0 && (
    <>
        <span className="hidden sm:inline text-gray-300 dark:text-gray-600">•</span>
        <div className="group relative">
            <div className="flex items-center gap-1.5 rounded-full bg-green-50 dark:bg-green-900/20 px-2.5 py-1 cursor-pointer transition-all hover:bg-green-100 dark:hover:bg-green-900/30">
                <Download className="h-3 w-3 text-green-600 dark:text-green-400" />
                <span className="text-xs font-medium text-green-700 dark:text-green-300">
                    {exportStats.total} export{exportStats.total !== 1 ? 's' : ''}
                </span>
            </div>

            {/* Enhanced Hover Tooltip */}
            <div className="absolute left-0 top-full mt-2 hidden group-hover:block z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                <div className="rounded-lg border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 shadow-xl p-3 w-80">
                    <p className="text-xs font-semibold text-gray-900 dark:text-white mb-3 pb-2 border-b border-gray-200 dark:border-gray-700">
                        📊 Export Statistics
                    </p>

                    {/* CSV Stats */}
                    {exportStats.csv && exportStats.csv.count > 0 && (
                        <div className="mb-3 p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-blue-700 dark:text-blue-400">📋 CSV Files</span>
                                <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                                    {exportStats.csv.count}x
                                </span>
                            </div>
                            {exportStats.csv.last && (
                                <div className="text-[10px] text-gray-600 dark:text-gray-400">
                                    <p>Last: {new Date(exportStats.csv.last.created_at).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit'
                                    })}</p>
                                    <p className="mt-1">Records: {exportStats.csv.last.record_count || 0}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Excel Stats */}
                    {exportStats.excel && exportStats.excel.count > 0 && (
                        <div className="mb-3 p-2 rounded-lg bg-green-50 dark:bg-green-900/20">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-green-700 dark:text-green-400">📊 Excel Files</span>
                                <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full">
                                    {exportStats.excel.count}x
                                </span>
                            </div>
                            {exportStats.excel.last && (
                                <div className="text-[10px] text-gray-600 dark:text-gray-400">
                                    <p>Last: {new Date(exportStats.excel.last.created_at).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit'
                                    })}</p>
                                    <p className="mt-1">Records: {exportStats.excel.last.record_count || 0}</p>
                                </div>
                            )}
                        </div>
                    )}

                    {/* PDF Stats */}
                    {exportStats.pdf && exportStats.pdf.count > 0 && (
                        <div className="mb-3 p-2 rounded-lg bg-red-50 dark:bg-red-900/20">
                            <div className="flex items-center justify-between mb-2">
                                <span className="text-xs font-medium text-red-700 dark:text-red-400">📄 PDF Files</span>
                                <span className="text-xs px-2 py-0.5 bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400 rounded-full">
                                    {exportStats.pdf.count}x
                                </span>
                            </div>
                            {exportStats.pdf.last && (
                                <div className="text-[10px] text-gray-600 dark:text-gray-400">
                                    <p>Last: {new Date(exportStats.pdf.last.created_at).toLocaleDateString('en-US', {
                                        month: 'short',
                                        day: 'numeric',
                                        hour: 'numeric',
                                        minute: '2-digit'
                                    })}</p>
                                    <p className="mt-1">Records: {exportStats.pdf.last.record_count || 0}</p>
                                </div>
                            )}
                        </div>
                    )}

                    <div className="border-t border-gray-200 dark:border-gray-700 mt-2 pt-2">
                        <div className="flex items-center justify-between text-xs">
                            <span className="text-gray-600 dark:text-gray-400">This month:</span>
                            <span className="font-medium text-gray-900 dark:text-white">
                                {exportStats.this_month}x total
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </>
)}
                        </div>
                    </div>

                    {/* Center: DatePicker (Desktop Only) */}
                    {onDateRangeChange && (
                        <div className="hidden lg:block lg:absolute lg:left-1/2 lg:top-1/2 lg:-translate-x-1/2 lg:-translate-y-1/2">
                            <DateRangePicker
                                value={dateRange}
                                onChange={handleDateRangeChange}
                                placeholder="Select date range"
                            />
                        </div>
                    )}

                    {/* Right: Actions */}
                    <div className="flex items-center gap-2 flex-shrink-0">

                        {/* Export Button */}
                        <div className="relative">
                            <Button
                                onClick={() => setShowExportMenu(!showExportMenu)}
                                disabled={isExporting || totalRecords === 0}
                                size="sm"
                                variant="outline"
                                className="h-9 sm:h-10 gap-1.5 sm:gap-2 border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                                <Download className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                                <span className="text-sm">Export</span>
                                {totalRecords > 0 && (
                                    <span className="hidden lg:inline ml-1 rounded-full bg-gray-100 dark:bg-gray-700 px-2 py-0.5 text-xs font-medium text-gray-700 dark:text-gray-300">
                                        {totalRecords}
                                    </span>
                                )}
                            </Button>

                            <ExportDropdown
                                isOpen={showExportMenu}
                                onClose={() => setShowExportMenu(false)}
                                onExport={handleExport}
                                onShowHistory={() => setShowExportHistory(true)}
                                exportHistoryCount={exportHistory.length}
                                isExporting={isExporting}
                                exportStats={exportStats}
                                totalRecords={totalRecords}
                            />

                            <ExportHistoryModal
                                isOpen={showExportHistory}
                                onClose={() => setShowExportHistory(false)}
                                onBack={() => { // ✅ ADD THIS
                                    setShowExportHistory(false);
                                    setShowExportMenu(true);
                                }}
                                exportHistory={exportHistory}
                            />
                        </div>

                        {/* Add Button */}
                        {showAddButton && onAddClick && (
                            <Button
                                onClick={onAddClick}
                                size="sm"
                                className="h-9 sm:h-10 gap-1.5 sm:gap-2 bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700"
                            >
                                <Plus className="h-4 w-4" />
                                <span className="text-sm">Add Transaction</span>
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            {/* Mobile DatePicker */}
            {onDateRangeChange && (
                <div className="flex justify-center sm:hidden lg:hidden">
                    <DateRangePicker
                        value={dateRange}
                        onChange={handleDateRangeChange}
                        placeholder="Select date range"
                    />
                </div>
            )}

            {/* Tablet DatePicker */}
            {onDateRangeChange && (
                <div className="hidden sm:flex lg:hidden justify-center">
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
