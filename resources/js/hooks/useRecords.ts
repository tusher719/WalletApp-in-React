// resources/js/hooks/useRecords.ts
// VERSION: 4.0 - PRODUCTION: Filter preservation + removed debug logs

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

// ✅ Helper function to extract current filters from URL
const getCurrentFilters = () => {
    const urlParams = new URLSearchParams(window.location.search);
    const filters: any = {};

    [
        'start_date', 'end_date', 'search', 'type', 'account_id', 'status',
        'category_id', 'subcategory_id', 'tag_ids', 'payment_method',
        'amount_min', 'amount_max', 'sort_by', 'per_page'
    ].forEach(param => {
        const value = urlParams.get(param);
        if (value) filters[param] = value;
    });

    return filters;
};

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

    // ✅ Record selection handlers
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

    // ✅ Bulk delete with filter preservation
    const bulkDelete = useCallback(() => {
        if (selectedRecords.length === 0) return;

        setIsLoading(true);
        const currentFilters = getCurrentFilters();

        router.post(
            route('record.bulk-delete'),
            {
                record_ids: selectedRecords,
                _filters: currentFilters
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

    // ✅ Bulk status update with filter preservation
    const bulkUpdateStatus = useCallback((status: string) => {
        if (selectedRecords.length === 0) return;

        setIsLoading(true);
        const currentFilters = getCurrentFilters();

        router.post(
            route('record.bulk-status'),
            {
                record_ids: selectedRecords,
                status,
                _filters: currentFilters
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

    // ✅ Bulk category update with filter preservation
    const bulkUpdateCategory = useCallback((categoryId: number, subcategoryId?: number) => {
        if (selectedRecords.length === 0) return;

        setIsLoading(true);
        const currentFilters = getCurrentFilters();

        router.post(
            route('record.bulk-category'),
            {
                record_ids: selectedRecords,
                category_id: categoryId,
                subcategory_id: subcategoryId,
                _filters: currentFilters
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
