import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { plural } from '../WalletCollection';

export type Frequency = 'daily' | 'weekly' | 'monthly' | 'yearly';

export interface Recurring {
    id: number;
    name: string;
    type: 'income' | 'expense';
    amount: number;
    account_id: number;
    category_id: number;
    subcategory_id: number | null;
    frequency: Frequency;
    interval: number;
    /** The first one that is not added yet. */
    next: string;
    last: string | null;
    end: string | null;
    due: boolean;
    auto_create: boolean;
    note: string | null;
    status: 'active' | 'paused' | 'completed';
    account: { name: string; status: string } | null;
    category: { name: string; category_icon: string | null; color: string | null } | null;
    subcategory: string | null;
}

export const UNITS: Record<Frequency, string> = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' };

export const everyText = (frequency: Frequency, interval: number) => (interval === 1 ? `Every ${UNITS[frequency]}` : `Every ${plural(interval, UNITS[frequency])}`);

/** What it comes to in a usual month. */
export const perMonth = ({ amount, frequency, interval }: Recurring) => (amount * { daily: 30.4, weekly: 4.35, monthly: 1, yearly: 1 / 12 }[frequency]) / interval;

export function whenText(date: string) {
    const days = dayjs(date).startOf('day').diff(dayjs().startOf('day'), 'day');
    if (days < 0) return { late: true, text: `${plural(-days, 'day')} late` };
    if (days === 0) return { late: false, text: 'Today' };
    if (days === 1) return { late: false, text: 'Tomorrow' };
    return { late: false, text: days <= 30 ? `${formatDate(date, false)}, in ${days} days` : formatDate(date) };
}
