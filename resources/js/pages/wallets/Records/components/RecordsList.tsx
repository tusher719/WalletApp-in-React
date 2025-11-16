// resources/js/pages/wallets/Records/Components/RecordsList.tsx

import React from 'react';
import { router } from '@inertiajs/react';
import RecordCard from './RecordCard';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Account {
    id: number;
    name: string;
    icon: string;
    color: string;
}

interface Category {
    id: number;
    name: string;
    category_icon: string;
    color: string;
}

interface Subcategory {
    id: number;
    name: string;
    subcat_icon: string;
    color: string;
}

interface Tag {
    id: number;
    name: string;
    color: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    note?: string;
    status: string;
    payment_method?: string;
    reference_number?: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: Subcategory;
    tags: Tag[];
}

interface PaginatedRecords {
    data: Record[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    links?: {
        first: string;
        last: string;
        prev: string | null;
        next: string | null;
    };
}

interface Props {
    records: PaginatedRecords;
    onEdit: (record: Record) => void;
    onShow: (record: Record) => void;
    selectedIds?: number[];
    onToggleSelect?: (id: number) => void;
}

export default function RecordsList({ records, onEdit, onShow, selectedIds = [], onToggleSelect }: Props) {
    const handlePageChange = (url: string) => {
        if (!url) return;
        router.get(url, {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    if (records.data.length === 0) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
                <div className="text-gray-400 dark:text-gray-600 mb-3">
                    <svg
                        className="w-16 h-16 mx-auto"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                    >
                        <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={1.5}
                            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                        />
                    </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-1">
                    No transactions found
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                    Start by adding your first transaction
                </p>
            </div>
        );
    }

    // Group records by date
    const groupedRecords = records.data.reduce((groups, record) => {
        const date = record.transaction_date;
        if (!groups[date]) {
            groups[date] = [];
        }
        groups[date].push(record);
        return groups;
    }, {} as Record<string, Record[]>);

    return (
        <div className="space-y-4">
            {/* Records grouped by date */}
            {Object.entries(groupedRecords).map(([date, dateRecords]) => (
                <div key={date} className="space-y-2">
                    {/* Date Header */}
                    <div className="flex items-center gap-2 px-2">
                        <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            {new Date(date).toLocaleDateString('en-US', {
                                weekday: 'short',
                                year: 'numeric',
                                month: 'short',
                                day: 'numeric'
                            })}
                        </div>
                        <div className="flex-1 h-px bg-gray-200 dark:bg-gray-700" />
                    </div>

                    {/* Records for this date */}
                    <div className="space-y-2">
                        {dateRecords.map((record) => (
                            <RecordCard
                                key={record.id}
                                record={record}
                                onEdit={onEdit}
                                onShow={onShow}
                            />
                        ))}
                    </div>
                </div>
            ))}

            {/* Pagination */}
            {records.last_page > 1 && (
                <div className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                    <div className="text-sm text-gray-700 dark:text-gray-300">
                        Showing <span className="font-medium">{records.data.length}</span> of{' '}
                        <span className="font-medium">{records.total}</span> transactions
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => handlePageChange(records.links?.prev || '')}
                            disabled={!records.links?.prev}
                            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <span className="text-sm text-gray-700 dark:text-gray-300">
                            Page {records.current_page} of {records.last_page}
                        </span>
                        <button
                            onClick={() => handlePageChange(records.links?.next || '')}
                            disabled={!records.links?.next}
                            className="p-2 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
