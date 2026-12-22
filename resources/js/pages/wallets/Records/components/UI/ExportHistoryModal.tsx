// resources/js/pages/wallets/Records/components/UI/ExportHistoryModal.tsx
// VERSION: 4.1 - Empty State & Responsive Modal

import React from 'react';
import {
    X,
    History,
    FileText,
    Download,
    Calendar,
    ArrowRight,
    Filter as FilterIcon,
    Tag,
    DollarSign,
    ArrowLeft,
    FileType,
    HardDrive,
    Inbox
} from 'lucide-react';

interface ExportHistoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onBack: () => void;
    exportHistory: any[];
}

export default function ExportHistoryModal({
    isOpen,
    onClose,
    onBack,
    exportHistory = []
}: ExportHistoryModalProps) {
    if (!isOpen) return null;

    const formatFileSize = (bytes: number) => {
        if (!bytes || bytes === 0) return 'Unknown';
        const kb = bytes / 1024;
        const mb = kb / 1024;
        if (mb >= 1) return `${mb.toFixed(1)} MB`;
        return `${kb.toFixed(0)} KB`;
    };

    const getFormatIcon = (format: string) => {
        switch ((format || '').toLowerCase()) {
            case 'pdf':
                return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
            case 'excel':
            case 'xlsx':
                return 'bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400';
            case 'csv':
                return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
            default:
                return 'bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400';
        }
    };

    const getMonthLabel = (exportedAt: string, count: number) => {
        const exportDate = new Date(exportedAt);
        const now = new Date();

        const isCurrentMonth =
            exportDate.getMonth() === now.getMonth() &&
            exportDate.getFullYear() === now.getFullYear();

        if (isCurrentMonth) {
            return `${count}x this month`;
        } else {
            const monthName = exportDate.toLocaleDateString('en-US', { month: 'long' });
            return `${count}x in ${monthName}`;
        }
    };

    return (
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-neutral-900 rounded-xl shadow-2xl border border-neutral-200 dark:border-neutral-800 z-50 overflow-hidden">
            {/* Header with Back Button */}
            <div className="px-4 py-3 border-b border-neutral-200 dark:border-neutral-800 bg-neutral-50/80 dark:bg-neutral-850">
                <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onBack();
                            }}
                            className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
                            title="Back to Export Options"
                        >
                            <ArrowLeft className="h-4 w-4 text-neutral-600 dark:text-neutral-300" />
                        </button>
                        <h3 className="text-sm font-bold text-neutral-900 dark:text-white flex items-center gap-1.5">
                            <History className="h-4 w-4 text-emerald-500" />
                            Export History
                        </h3>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="p-1 hover:bg-neutral-200/60 dark:hover:bg-neutral-800 rounded-lg transition-colors cursor-pointer"
                    >
                        <X className="h-4 w-4 text-neutral-500 dark:text-neutral-400" />
                    </button>
                </div>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                    {exportHistory.length} export{exportHistory.length === 1 ? '' : 's'} available
                </p>
            </div>

            {/* Export List - Scrollable */}
            <div className="max-h-[460px] overflow-y-auto">
                {exportHistory.length === 0 ? (
                    <div className="flex flex-col items-center justify-center p-8 text-center">
                        <Inbox className="h-10 w-10 text-neutral-300 dark:text-neutral-600 mb-2" />
                        <p className="text-xs font-semibold text-neutral-700 dark:text-neutral-300 mb-1">No Export History Yet</p>
                        <p className="text-[11px] text-neutral-500 max-w-[220px]">
                            When you export reports as PDF, Excel, or CSV, your history will appear here.
                        </p>
                    </div>
                ) : (
                    exportHistory.map((item, index) => (
                        <div
                            key={index}
                            className="border-b border-neutral-100 dark:border-neutral-800 last:border-b-0 hover:bg-neutral-50/60 dark:hover:bg-neutral-800/40 transition-colors"
                        >
                            <div className="px-4 py-3">
                                {/* Main Info */}
                                <div className="flex items-start justify-between gap-3 mb-2.5">
                                    {/* Left: Icon + Info */}
                                    <div className="flex items-start gap-2.5 flex-1 min-w-0">
                                        <div className={`shrink-0 w-9 h-9 rounded-lg flex items-center justify-center ${getFormatIcon(item.format)}`}>
                                            <FileText className="h-4 w-4" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-1.5 mb-0.5 flex-wrap">
                                                <span className="text-xs font-bold text-neutral-900 dark:text-white">
                                                    {(item.format || '').toUpperCase()}
                                                </span>
                                                <span className="text-[10px] px-1.5 py-0.2 bg-blue-100 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 rounded-full font-medium">
                                                    {getMonthLabel(item.exported_at, item.count)}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mb-1">
                                                {new Date(item.exported_at).toLocaleString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric',
                                                    hour: 'numeric',
                                                    minute: '2-digit',
                                                    hour12: true
                                                })}
                                            </p>
                                            {/* File Info */}
                                            <div className="flex flex-wrap items-center gap-2 text-[10px] text-neutral-400">
                                                <span className="flex items-center gap-1">
                                                    <FileType className="h-3 w-3" />
                                                    {item.record_count || 0} records
                                                </span>
                                                {item.file_size && (
                                                    <span className="flex items-center gap-1">
                                                        <HardDrive className="h-3 w-3" />
                                                        {formatFileSize(item.file_size)}
                                                    </span>
                                                )}
                                                {item.format?.toLowerCase() === 'pdf' && item.page_count && (
                                                    <span className="flex items-center gap-1">
                                                        <FileText className="h-3 w-3" />
                                                        {item.page_count} page{item.page_count > 1 ? 's' : ''}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Right: Download Button */}
                                    <a
                                        href={item.file_path}
                                        download
                                        className="shrink-0 px-2.5 py-1 bg-primary hover:bg-primary/90 text-primary-foreground text-xs font-semibold rounded-lg transition-colors flex items-center gap-1 shadow-xs cursor-pointer"
                                    >
                                        <Download className="h-3.5 w-3.5" />
                                        <span>Download</span>
                                    </a>
                                </div>

                                {/* Date Range Details */}
                                {item.filters && (item.filters.start_date || item.filters.end_date) && (
                                    <div className="mt-2 pt-2 border-t border-neutral-100 dark:border-neutral-800">
                                        <div className="flex items-center gap-2 text-[11px] text-neutral-500 dark:text-neutral-400 mb-1.5">
                                            <Calendar className="h-3 w-3 text-emerald-500" />
                                            <span className="font-medium">Date Range:</span>
                                        </div>

                                        <div className="flex items-center gap-1.5 text-xs mb-1">
                                            <span className="px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded text-[11px] font-medium">
                                                {item.filters.start_date
                                                    ? new Date(item.filters.start_date).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })
                                                    : 'Start'
                                                }
                                            </span>
                                            <ArrowRight className="h-3 w-3 text-neutral-400" />
                                            <span className="px-2 py-0.5 bg-neutral-100 dark:bg-neutral-800 text-neutral-800 dark:text-neutral-200 rounded text-[11px] font-medium">
                                                {item.filters.end_date
                                                    ? new Date(item.filters.end_date).toLocaleDateString('en-US', {
                                                        month: 'short',
                                                        day: 'numeric',
                                                        year: 'numeric'
                                                    })
                                                    : 'End'
                                                }
                                            </span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* Footer */}
            <div className="px-4 py-2.5 bg-neutral-50/80 dark:bg-neutral-850 border-t border-neutral-200 dark:border-neutral-800 text-center">
                <p className="text-[11px] text-neutral-400">
                    Files are stored safely for 30 days
                </p>
            </div>
        </div>
    );
}
