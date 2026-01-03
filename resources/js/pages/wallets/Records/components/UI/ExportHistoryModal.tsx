// resources/js/pages/wallets/Records/components/UI/ExportHistoryModal.tsx
// VERSION: 4.0 - Complete with All Fixes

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
    HardDrive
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
    if (!isOpen || exportHistory.length === 0) return null;

    const formatFileSize = (bytes: number) => {
        if (!bytes || bytes === 0) return 'Unknown';
        const kb = bytes / 1024;
        const mb = kb / 1024;
        if (mb >= 1) return `${mb.toFixed(1)} MB`;
        return `${kb.toFixed(0)} KB`;
    };

    const getFormatIcon = (format: string) => {
        switch (format.toLowerCase()) {
            case 'pdf':
                return 'bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400';
            case 'excel':
            case 'xlsx':
                return 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400';
            case 'csv':
                return 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400';
            default:
                return 'bg-gray-100 dark:bg-gray-900/30 text-gray-600 dark:text-gray-400';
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
        <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-50 overflow-hidden">
            {/* Header with Back Button */}
            <div className="px-4 py-3 border-b border-gray-200 dark:border-gray-700 bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <button
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                onBack();
                            }}
                            className="p-1.5 hover:bg-purple-100 dark:hover:bg-purple-900/30 rounded transition-colors"
                            title="Back to Export Options"
                        >
                            <ArrowLeft className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                        </button>
                        <h3 className="text-sm font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                            <History className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                            Export History
                        </h3>
                    </div>
                    <button
                        onClick={onClose}
                        className="p-1 hover:bg-white/50 dark:hover:bg-gray-700 rounded transition-colors"
                    >
                        <X className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                    </button>
                </div>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                    {exportHistory.length} export{exportHistory.length > 1 ? 's' : ''} available
                </p>
            </div>

            {/* Export List - Scrollable */}
            <div className="max-h-[500px] overflow-y-auto">
                {exportHistory.map((item, index) => (
                    <div
                        key={index}
                        className="border-b border-gray-100 dark:border-gray-700 last:border-b-0 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                    >
                        <div className="px-4 py-3">
                            {/* Main Info */}
                            <div className="flex items-start justify-between gap-3 mb-3">
                                {/* Left: Icon + Info */}
                                <div className="flex items-start gap-3 flex-1 min-w-0">
                                    <div className={`flex-shrink-0 w-10 h-10 rounded-lg flex items-center justify-center ${getFormatIcon(item.format)}`}>
                                        <FileText className="h-5 w-5" />
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                                            <span className="text-xs font-medium text-gray-900 dark:text-white">
                                                {item.format.toUpperCase()}
                                            </span>
                                            <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full">
                                                {getMonthLabel(item.exported_at, item.count)}
                                            </span>
                                        </div>
                                        <p className="text-xs text-gray-600 dark:text-gray-400 mb-1.5">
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
                                        <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-500 dark:text-gray-400">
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
                                            {item.format.toLowerCase() === 'pdf' && item.page_count && (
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
                                    className="flex-shrink-0 px-3 py-1.5 bg-green-600 hover:bg-green-700 dark:bg-green-600 dark:hover:bg-green-700 text-white text-xs font-medium rounded-md transition-colors flex items-center gap-1.5"
                                >
                                    <Download className="h-3.5 w-3.5" />
                                    <span className="hidden sm:inline">Download</span>
                                </a>
                            </div>

                            {/* Date Range Details */}
                            {item.filters && (item.filters.start_date || item.filters.end_date) && (
                                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                                    <div className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-400 mb-2">
                                        <Calendar className="h-3.5 w-3.5" />
                                        <span className="font-medium">Date Range:</span>
                                    </div>

                                    {/* Date Range Display */}
                                    <div className="flex items-center gap-2 text-xs mb-2">
                                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded font-medium">
                                            {item.filters.start_date
                                                ? new Date(item.filters.start_date).toLocaleDateString('en-US', {
                                                    month: 'short',
                                                    day: 'numeric',
                                                    year: 'numeric'
                                                })
                                                : 'Start'
                                            }
                                        </span>
                                        <ArrowRight className="h-3 w-3 text-gray-400" />
                                        <span className="px-2 py-1 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded font-medium">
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

                                    {/* Individual Dates List */}
                                    {item.record_dates && item.record_dates.length > 0 && (
                                        <div className="mt-2">
                                            <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5 flex items-center gap-1">
                                                <Calendar className="h-3 w-3" />
                                                Transactions on {item.record_dates.length} date{item.record_dates.length > 1 ? 's' : ''}:
                                            </p>
                                            <div className="flex flex-wrap gap-1 max-h-32 overflow-y-auto p-2 bg-gray-50 dark:bg-gray-900/50 rounded">
                                                {item.record_dates.slice(0, 15).map((date: string, idx: number) => (
                                                    <span
                                                        key={idx}
                                                        className="inline-flex items-center px-2 py-0.5 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-xs text-gray-700 dark:text-gray-300 rounded"
                                                    >
                                                        {new Date(date).toLocaleDateString('en-US', {
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </span>
                                                ))}
                                                {item.record_dates.length > 15 && (
                                                    <span className="inline-flex items-center px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-xs text-gray-600 dark:text-gray-400 rounded">
                                                        +{item.record_dates.length - 15} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* Filters Applied */}
                            {item.filters && (item.filters.type || item.filters.account_id || item.filters.category_id || item.filters.status || item.filters.amount_min || item.filters.amount_max) && (
                                <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700">
                                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1">
                                        <FilterIcon className="h-3 w-3" />
                                        Filters Applied:
                                    </p>
                                    <div className="flex flex-wrap gap-1.5">
                                        {item.filters.type && (
                                            <span className="text-xs px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 rounded">
                                                Type: {Array.isArray(item.filters.type) ? item.filters.type.join(', ') : item.filters.type}
                                            </span>
                                        )}
                                        {item.filters.status && (
                                            <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded">
                                                Status: {Array.isArray(item.filters.status) ? item.filters.status.join(', ') : item.filters.status}
                                            </span>
                                        )}
                                        {item.filters.account_id && (
                                            <span className="text-xs px-2 py-0.5 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded">
                                                {Array.isArray(item.filters.account_id) ? item.filters.account_id.length : 1} account{(Array.isArray(item.filters.account_id) && item.filters.account_id.length > 1) ? 's' : ''}
                                            </span>
                                        )}
                                        {item.filters.category_id && (
                                            <span className="text-xs px-2 py-0.5 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 rounded">
                                                {Array.isArray(item.filters.category_id) ? item.filters.category_id.length : 1} categor{(Array.isArray(item.filters.category_id) && item.filters.category_id.length > 1) ? 'ies' : 'y'}
                                            </span>
                                        )}
                                        {(item.filters.amount_min || item.filters.amount_max) && (
                                            <span className="text-xs px-2 py-0.5 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-400 rounded flex items-center gap-1">
                                                <DollarSign className="h-3 w-3" />
                                                {item.filters.amount_min && item.filters.amount_max
                                                    ? `${item.filters.amount_min} - ${item.filters.amount_max}`
                                                    : item.filters.amount_min
                                                    ? `≥ ${item.filters.amount_min}`
                                                    : `≤ ${item.filters.amount_max}`
                                                }
                                            </span>
                                        )}
                                        {item.filters.tag_ids && item.filters.tag_ids.length > 0 && (
                                            <span className="text-xs px-2 py-0.5 bg-pink-100 dark:bg-pink-900/30 text-pink-700 dark:text-pink-400 rounded flex items-center gap-1">
                                                <Tag className="h-3 w-3" />
                                                {item.filters.tag_ids.length} tag{item.filters.tag_ids.length > 1 ? 's' : ''}
                                            </span>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    📦 Files are stored for 30 days
                </p>
            </div>
        </div>
    );
}
