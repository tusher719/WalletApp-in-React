// resources/js/hooks/useRecords.ts
// VERSION: 2.0 - UPDATED: Fixed bulk operations methods

import { useState, useCallback, useMemo } from 'react';
import { router } from '@inertiajs/react';

interface Record {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    transaction_time: string;
    note?: string;
    status: string;
    account: any;
    to_account?: any;
    category: any;
    subcategory?: any;
    tags: any[];
}

interface UseRecordsProps {
    initialRecords: any;
    initialFilters: any;
}

export function useRecords({ initialRecords, initialFilters }: UseRecordsProps) {
    const [selectedRecords, setSelectedRecords] = useState<number[]>([]);
    const [isLoading, setIsLoading] = useState(false);

    // ✅ Memoized stats calculation
    const stats = useMemo(() => {
        if (!initialRecords?.data || !Array.isArray(initialRecords.data)) {
            return {
                completed: { income: 0, expense: 0, net: 0 },
                pending: { income: 0, expense: 0, net: 0 },
                cancelled: { income: 0, expense: 0, net: 0 },
                total: { income: 0, expense: 0, net: 0 },
            };
        }

        const completed = initialRecords.data.filter((r: Record) => r?.status === 'completed');
        const pending = initialRecords.data.filter((r: Record) => r?.status === 'pending');
        const cancelled = initialRecords.data.filter((r: Record) => r?.status === 'cancelled');

        const calculate = (items: Record[]) => {
            const income = items
                .filter(r => r?.type === 'income')
                .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

            const expense = items
                .filter(r => r?.type === 'expense')
                .reduce((sum, r) => sum + (Number(r?.amount) || 0), 0);

            return { income, expense, net: income - expense };
        };

        return {
            completed: calculate(completed),
            pending: calculate(pending),
            cancelled: calculate(cancelled),
            total: calculate(initialRecords.data),
        };
    }, [initialRecords.data]);

    // ✅ Memoized record selection handlers
    const handleSelectAll = useCallback(() => {
        if (selectedRecords.length === initialRecords.data.length) {
            setSelectedRecords([]);
        } else {
            setSelectedRecords(initialRecords.data.map((r: Record) => r.id));
        }
    }, [selectedRecords.length, initialRecords.data]);

    const handleSelectRecord = useCallback((id: number) => {
        setSelectedRecords(prev =>
            prev.includes(id)
                ? prev.filter(recordId => recordId !== id)
                : [...prev, id]
        );
    }, []);

    const clearSelection = useCallback(() => {
        setSelectedRecords([]);
    }, []);

    // ✅ Bulk actions
    const bulkDelete = useCallback(() => {
        if (selectedRecords.length === 0) return;

        setIsLoading(true);
        router.post(
            route('record.bulk-delete'),
            { record_ids: selectedRecords },
            {
                preserveScroll: true,
                preserveState: true,
                only: ['records'],
                onSuccess: () => {
                    clearSelection();
                    setIsLoading(false);
                },
                onError: () => {
                    setIsLoading(false);
                }
            }
        );
    }, [selectedRecords, clearSelection]);

    const bulkUpdateStatus = useCallback((status: string) => {
        if (selectedRecords.length === 0) return;

        setIsLoading(true);
        router.post(
            route('record.bulk-status'),
            { record_ids: selectedRecords, status },
            {
                preserveScroll: true,
                preserveState: true,
                only: ['records'],
                onSuccess: () => {
                    clearSelection();
                    setIsLoading(false);
                },
                onError: () => {
                    setIsLoading(false);
                }
            }
        );
    }, [selectedRecords, clearSelection]);

    const bulkUpdateCategory = useCallback((categoryId: number, subcategoryId?: number) => {
        if (selectedRecords.length === 0) return;

        setIsLoading(true);
        router.post(
            route('record.bulk-category'),
            {
                record_ids: selectedRecords,
                category_id: categoryId,
                subcategory_id: subcategoryId
            },
            {
                preserveScroll: true,
                preserveState: true,
                only: ['records'],
                onSuccess: () => {
                    clearSelection();
                    setIsLoading(false);
                },
                onError: () => {
                    setIsLoading(false);
                }
            }
        );
    }, [selectedRecords, clearSelection]);

    return {
        stats,
        selectedRecords,
        isLoading,
        handleSelectAll,
        handleSelectRecord,
        clearSelection,
        bulkDelete,
        bulkUpdateStatus,
        bulkUpdateCategory,
    };
}
