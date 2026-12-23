import type { RecordFilters } from '@/hooks/useFilters';
import dayjs from 'dayjs';
import { Money, periodTitle } from '../Dashboard/format';

export interface Period { from: string; to: string }
export interface FlowPoint extends Period { income: number; expense: number }
export interface NatureGroup { nature: 'must' | 'need' | 'want' | 'none'; total: number; previous: number; categories: { name: string; total: number }[] }
export interface CategoryRow {
    id: number; name: string; icon?: string | null; color?: string | null;
    /** One for each period, the chosen one first. */
    totals: number[];
    subcategories: { id: number; name: string; totals: number[] }[];
}
export interface Report {
    periods: Period[];
    summary: { income: number; expense: number }[];
    records: number;
    flow: { unit: 'day' | 'week' | 'month'; points: FlowPoint[] };
    nature: NatureGroup[];
    /** Spending of each day that has any. */
    days: Record<string, number>;
    balance: { opening: number; points: { date: string; balance: number }[] } | null;
    categories: { income: CategoryRow[]; expense: CategoryRow[] };
}

/** A period that is not over yet cannot be compared as it stands, so the page says "so far". */
export const isRunning = ({ from, to }: Period) => !dayjs(from).isAfter(dayjs(), 'day') && dayjs(to).isAfter(dayjs(), 'day');
export const periodName = ({ from, to }: Period) => periodTitle(from, to);

type Extra = Partial<Record<'category_id' | 'subcategory_id' | 'in_category' | 'no_subcategory', string>>;

/** The filters that lead to the transactions behind a figure. */
export function recordsQuery(filters: RecordFilters, { from, to }: Period, type: 'income' | 'expense', extra: Extra = {}) {
    const params = new URLSearchParams();
    const values = { ...filters, ...extra, type, status: 'completed', start_date: from, end_date: to, sort_by: '' };
    for (const [key, value] of Object.entries(values)) {
        const text = Array.isArray(value) ? value.join(',') : value;
        if (text) params.set(key, text);
    }
    return params.toString();
}

export const recordsUrl = (...args: Parameters<typeof recordsQuery>) => `/wallet/records?${recordsQuery(...args)}`;

/** "12% more" says it plainly, where "+12%" next to an expense can be read as good. */
export function Versus({ value, before, goodWhenUp }: { value: number; before: number; goodWhenUp: boolean }) {
    if (value === before) return <small>{value ? 'Same' : ''}</small>;
    // From nothing, or from a loss to a profit, there is no percentage.
    if (before <= 0) return <small>{before === 0 ? 'None before' : <><Money value={before} /> before</>}</small>;
    const percent = Math.abs(((value - before) / before) * 100);
    const text = percent < 1 ? 'Under 1%' : `${Math.round(percent).toLocaleString('en-BD')}%`;
    return <small className={value > before === goodWhenUp ? 'is-good' : 'is-bad'}>{text} {value > before ? 'more' : 'less'}</small>;
}
