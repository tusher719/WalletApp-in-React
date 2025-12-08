// resources/js/hooks/useFilters.ts
// ✅ OPTIMIZED: Custom hook for filter management with debouncing

import { useState, useCallback, useRef, useEffect } from 'react';
import { router } from '@inertiajs/react';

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
        // Load from localStorage first
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const savedFilters = JSON.parse(saved);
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

    // ✅ Save to localStorage (debounced)
    useEffect(() => {
        const timeoutId = setTimeout(() => {
            const { start_date, end_date, ...filtersToSave } = localFilters;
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

        // Debounce filter application (except for non-heavy operations)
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
        localStorage.removeItem('records_date_range');
        localStorage.removeItem(STORAGE_KEY);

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
