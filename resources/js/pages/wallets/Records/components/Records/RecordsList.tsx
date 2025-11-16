// resources/js/pages/wallets/Records/Components/RecordsList.tsx
// VERSION: 2.0 - Clean List Component
// LAST UPDATED: 2025-01-16

import React from 'react';
import RecordCard from './RecordCard';
import { Card } from '@/components/ui/card';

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

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    note?: string;
    status: string;
    account: Account;
    to_account?: Account;
    category: Category;
    subcategory?: any;
    tags: Tag[];
}

interface PaginatedRecords {
    data: Record[];
    total: number;
}

interface Props {
    records: PaginatedRecords;
    isLoading: boolean;
    onEdit: (record: Record) => void;
    onShow: (record: Record) => void;
    onDelete: (id: number) => void;
}

// Skeleton Loader
const RecordSkeleton = () => (
    <Card className="p-3">
        <div className="flex items-start gap-3">
            <div className="h-10 w-10 animate-pulse rounded-lg bg-gray-200 dark:bg-gray-700" />
            <div className="flex-1 space-y-2">
                <div className="h-4 w-3/4 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
                <div className="h-3 w-1/2 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
            </div>
            <div className="h-6 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-700" />
        </div>
    </Card>
);

export default function RecordsList({ records, isLoading, onEdit, onShow, onDelete }: Props) {
    // Loading state
    if (isLoading) {
        return (
            <div className="space-y-2">
                <RecordSkeleton />
                <RecordSkeleton />
                <RecordSkeleton />
            </div>
        );
    }

    // Empty state
    if (!records?.data || records.data.length === 0) {
        return (
            <Card className="p-8 text-center">
                <p className="text-gray-500 dark:text-gray-400">No transactions found</p>
            </Card>
        );
    }

    // Group records by date
    const groupedRecords = records.data.reduce((acc, record) => {
        const date = record.transaction_date;
        if (!acc[date]) acc[date] = [];
        acc[date].push(record);
        return acc;
    }, {} as Record<string, Record[]>);

    return (
        <div className="space-y-4">
            {Object.entries(groupedRecords).map(([date, dateRecords]) => (
                <div key={date} className="space-y-2">
                    {/* Date Header */}
                    <div className="flex items-center gap-3">
                        <div className="rounded-lg bg-gray-100 px-3 py-1.5 dark:bg-gray-800">
                            <p className="text-xs font-semibold text-gray-900 dark:text-white">
                                {new Date(date).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                    year: new Date(date).getFullYear() !== new Date().getFullYear() ? 'numeric' : undefined
                                })}
                            </p>
                        </div>
                        <div className="h-px flex-1 bg-gray-200 dark:bg-gray-700" />
                    </div>

                    {/* Records for this date */}
                    <div className="space-y-2">
                        {dateRecords.map((record) => (
                            <RecordCard
                                key={record.id}
                                record={record}
                                onEdit={onEdit}
                                onShow={onShow}
                                onDelete={onDelete}
                            />
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}
