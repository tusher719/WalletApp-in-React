import { useEffect, useState } from 'react';

/**
 * Custom hook to debounce value changes (e.g. search input fields).
 * Prevents unnecessary re-renders and excessive network requests while typing.
 */
export function useDebounce<T>(value: T, delay: number = 300): T {
    const [debouncedValue, setDebouncedValue] = useState<T>(value);

    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedValue(value);
        }, delay);

        return () => {
            clearTimeout(timer);
        };
    }, [value, delay]);

    return debouncedValue;
}
