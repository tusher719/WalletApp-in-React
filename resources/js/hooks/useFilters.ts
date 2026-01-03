// resources/js/hooks/useFilters.ts
// VERSION: 5.1 - FIXED: Save dates to localStorage for proper sync

import { useState, useCallback, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';

interface Filters {
    search: string;
    type: (string | number)[];
    account_id: (string | number)[];
    status: (string | number)[];
    category_id: (string | number)[];
    subcategory_id: (string | number)[];
    tag_ids: (string | number)[];
    payment_method: (string | number)[];
    amount_min: string;
    amount_max: string;
    sort_by: string;
    start_date: string;
    end_date: string;
}

const STORAGE_KEY = 'records_filters';
const DEBOUNCE_DELAY = 300; // ms

export function useFilters(initialFilters: Filters) {
    const [localFilters, setLocalFilters] = useState<Filters>(() => {
        // ✅ Priority: URL params > localStorage > initialFilters
        const urlParams = new URLSearchParams(window.location.search);
        const hasUrlParams = urlParams.toString().length > 0;

        if (hasUrlParams) {
            // URL has params - use initialFilters from backend
            return initialFilters;
        }

        // No URL params - try localStorage
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const savedFilters = JSON.parse(saved);

                // ✅ FIXED: Dates should already be in savedFilters now
                // But keep fallback for backward compatibility
                if (!savedFilters.start_date || !savedFilters.end_date) {
                    const datePickerStorage = localStorage.getItem('date_picker_range');
                    if (datePickerStorage) {
                        try {
                            const dateData = JSON.parse(datePickerStorage);
                            if (dateData.from && dateData.to) {
                                savedFilters.start_date = dayjs(dateData.from).format('YYYY-MM-DD');
                                savedFilters.end_date = dayjs(dateData.to).format('YYYY-MM-DD');
                            }
                        } catch {
                            // Silent fail
                        }
                    }
                }

                return { ...initialFilters, ...savedFilters };
            } catch {
                return initialFilters;
            }
        }

        return initialFilters;
    });

    const [isLoading, setIsLoading] = useState(false);
    const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);
    const filterTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    // ✅ FIXED: Save to localStorage (debounced, INCLUDING dates)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            // ✅ CRITICAL: Save ALL filters including dates
            const filtersToSave = {
                type: localFilters.type,
                status: localFilters.status,
                account_id: localFilters.account_id,
                category_id: localFilters.category_id,
                subcategory_id: localFilters.subcategory_id,
                tag_ids: localFilters.tag_ids,
                payment_method: localFilters.payment_method,
                amount_min: localFilters.amount_min,
                amount_max: localFilters.amount_max,
                sort_by: localFilters.sort_by,
                start_date: localFilters.start_date, // ✅ NOW SAVED
                end_date: localFilters.end_date,     // ✅ NOW SAVED
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(filtersToSave));
        }, 500);

        return () => clearTimeout(timeoutId);
    }, [localFilters]);

    // ✅ Debounced search handler
    const handleSearchChange = useCallback((value: string) => {
        setLocalFilters(prev => ({ ...prev, search: value }));

        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }

        searchTimeoutRef.current = setTimeout(() => {
            applyFilters({ ...localFilters, search: value });
        }, DEBOUNCE_DELAY);
    }, [localFilters]);

    // ✅ Clear search
    const handleClearSearch = useCallback(() => {
        setLocalFilters(prev => ({ ...prev, search: '' }));
        if (searchTimeoutRef.current) {
            clearTimeout(searchTimeoutRef.current);
        }
        applyFilters({ ...localFilters, search: '' });
    }, [localFilters]);

    // ✅ Generic filter change handler
    const handleFilterChange = useCallback((key: string, value: any) => {
        let newFilters: Filters;

        // Handle batch updates
        if (key === 'category_subcategory_batch' && typeof value === 'object') {
            newFilters = { ...localFilters, ...value };
        } else {
            newFilters = { ...localFilters, [key]: value };
        }

        setLocalFilters(newFilters);

        // Debounce filter application
        if (filterTimeoutRef.current) {
            clearTimeout(filterTimeoutRef.current);
        }

        filterTimeoutRef.current = setTimeout(() => {
            applyFilters(newFilters);
        }, DEBOUNCE_DELAY);
    }, [localFilters]);

    // ✅ Date range handler
    const handleDateRangeChange = useCallback((range: {
        from: Date | undefined;
        to: Date | undefined;
        start_date: string;
        end_date: string;
        preset?: string;
    }) => {
        const newFilters = {
            ...localFilters,
            start_date: range.start_date,
            end_date: range.end_date,
        };

        setLocalFilters(newFilters);
        applyFilters(newFilters);
    }, [localFilters]);

    // ✅ Clear all filters
    const clearFilters = useCallback(() => {
        const emptyFilters: Filters = {
            search: '',
            type: [],
            account_id: [],
            status: [],
            category_id: [],
            subcategory_id: [],
            tag_ids: [],
            payment_method: [],
            amount_min: '',
            amount_max: '',
            sort_by: 'time_newest',
            start_date: '',
            end_date: '',
        };

        setLocalFilters(emptyFilters);

        // ✅ Clear all related localStorage keys
        localStorage.removeItem('records_filters');
        localStorage.removeItem('date_picker_mode');
        localStorage.removeItem('date_picker_range');

        setIsLoading(true);
        router.get(route('record.index'), {}, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => setIsLoading(false)
        });
    }, []);

    // ✅ Apply filters to backend
    const applyFilters = useCallback((filters: Filters) => {
        setIsLoading(true);

        // Clean empty values
        const cleanFilters = Object.fromEntries(
            Object.entries(filters).filter(([key, value]) => {
                if (value === '' || value === null || value === undefined) return false;
                if (Array.isArray(value) && value.length === 0) return false;
                return true;
            })
        );

        // Convert arrays to comma-separated strings
        const urlFilters: any = {};
        Object.entries(cleanFilters).forEach(([key, value]) => {
            if (Array.isArray(value)) {
                urlFilters[key] = value.map(String).join(',');
            } else {
                urlFilters[key] = value;
            }
        });

        // ✅ CRITICAL: Reset to page 1 when filters change
        delete urlFilters.page;

        router.get(route('record.index'), urlFilters, {
            preserveState: true,
            preserveScroll: true,
            only: ['records'],
            onFinish: () => setIsLoading(false)
        });
    }, []);

    // Cleanup on unmount
    useEffect(() => {
        return () => {
            if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);
            if (filterTimeoutRef.current) clearTimeout(filterTimeoutRef.current);
        };
    }, []);

    return {
        localFilters,
        isLoading,
        handleSearchChange,
        handleClearSearch,
        handleFilterChange,
        handleDateRangeChange,
        clearFilters,
        applyFilters,
    };
}
