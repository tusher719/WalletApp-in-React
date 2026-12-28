import { router } from '@inertiajs/react';
import { useCallback, useEffect, useRef, useState } from 'react';

export interface RecordFilters {
    search: string;
    type: string[];
    status: string[];
    account_id: string[];
    category_id: string[];
    subcategory_id: string[];
    tag_ids: string[];
    payment_method: string[];
    amount_min: string;
    amount_max: string;
    sort_by: string;
    start_date: string;
    end_date: string;
}

export type FilterChange = Partial<RecordFilters>;

const LISTS = ['type', 'status', 'account_id', 'category_id', 'subcategory_id', 'tag_ids', 'payment_method'] as const;
const TEXTS = ['search', 'amount_min', 'amount_max', 'start_date', 'end_date'] as const;

/** nav-main.tsx reads this to open Records with the filters used last time. */
const STORAGE_KEY = 'records_filters';

/** What changes when the filters or the records change; the rest of the page can stay. */
export const RECORD_PROPS = ['records', 'totals', 'dayTotals', 'filters'];

/** The server sends back what is in the URL: "1,2" for a list, and nothing for what is not set. */
export function parseFilters(raw: Record<string, unknown> | null | undefined): RecordFilters {
    const source = raw ?? {};
    const filters = { sort_by: String(source.sort_by || 'time_newest').replace('absolute_', 'amount_') } as RecordFilters;
    for (const key of LISTS) {
        const value = source[key] ?? '';
        filters[key] = (Array.isArray(value) ? value : String(value).split(',')).map(String).filter(Boolean);
    }
    for (const key of TEXTS) filters[key] = String(source[key] ?? '');
    return filters;
}

export function toQuery(filters: RecordFilters) {
    const query: Record<string, string> = {};
    for (const [key, value] of Object.entries(filters)) {
        const text = Array.isArray(value) ? value.join(',') : value;
        if (text && !(key === 'sort_by' && text === 'time_newest')) query[key] = text;
    }
    return query;
}

/** The filters of the page on screen, to come back to after saving or deleting. */
export function currentQuery() {
    const params = new URLSearchParams(window.location.search);
    const query = toQuery(parseFilters(Object.fromEntries(params)));
    const perPage = params.get('per_page');
    return perPage ? { ...query, per_page: perPage } : query;
}

export function countFilters(filters: RecordFilters) {
    return LISTS.reduce((sum, key) => sum + filters[key].length, 0) + Number(!!filters.amount_min) + Number(!!filters.amount_max);
}

/** The page that the filters belong to. Keep it outside the component, so that it stays the same object. */
interface FilterSource { routeName: string; only: string[]; /** Open the page with these filters next time. */ remember: boolean }
const RECORDS: FilterSource = { routeName: 'record.index', only: RECORD_PROPS, remember: true };

export function useFilters(serverFilters: Record<string, unknown>, { routeName, only, remember }: FilterSource = RECORDS) {
    const [filters, setFilters] = useState(() => parseFilters(serverFilters));
    const [isLoading, setIsLoading] = useState(false);
    const latest = useRef(filters);
    const timer = useRef<number | undefined>(undefined);

    const show = useCallback((next: RecordFilters) => {
        latest.current = next;
        setFilters(next);
    }, []);

    // Follows the URL (browser back, a link with filters), unless a newer change is about to be sent.
    const serverKey = JSON.stringify(serverFilters);
    useEffect(() => {
        if (timer.current === undefined) show(parseFilters(JSON.parse(serverKey)));
        if (!remember) return;
        const remembered: Partial<RecordFilters> = parseFilters(JSON.parse(serverKey));
        delete remembered.search;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(remembered));
    }, [serverKey, show, remember]);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const load = useCallback((replace: boolean) => {
        timer.current = undefined;
        const perPage = new URLSearchParams(window.location.search).get('per_page');
        router.get(route(routeName), { ...toQuery(latest.current), ...(perPage && { per_page: perPage }) }, {
            preserveState: true,
            preserveScroll: true,
            replace,
            only,
            onStart: () => setIsLoading(true),
            onFinish: () => setIsLoading(false),
        });
    }, [routeName, only]);

    /** Shows the choice at once and loads after a short pause, so that several quick choices load once. */
    const change = useCallback((patch: FilterChange) => {
        show({ ...latest.current, ...patch });
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => load('search' in patch), 300);
    }, [load, show]);

    const clear = useCallback(() => change(parseFilters(null)), [change]);

    return { filters, isLoading, change, clear };
}
