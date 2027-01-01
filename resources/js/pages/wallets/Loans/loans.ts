import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';

export interface Entry {
    id: number;
    /** `expense` is money the user gave, `income` and `gift` are money received. */
    type: 'expense' | 'income' | 'gift';
    amount: number;
    date: string | null;
    time: string | null;
    payment_method: string;
    charge: string | null;
    transaction_ref: string | null;
    status: 'completed' | 'pending' | 'failed';
    note: string | null;
    /** The event it was moved from. Its amount can't be changed in Loans. */
    split: { id: number; name: string } | null;
}

export interface Person {
    id: number;
    name: string;
    icon: string | null;
    color: string | null;
    status: string;
    due_date: string | null;
    note: string | null;
    given: number;
    received: number;
    /** Above zero they owe the user, below zero the user owes them. */
    balance: number;
    entries: Entry[];
}

export const ENTRY_LABEL: Record<Entry['type'], string> = { expense: 'You gave', income: 'You received', gift: 'Gift received' };

export const methodOptions = [
    { value: 'cash', label: 'Cash' }, { value: 'bkash', label: 'bKash' }, { value: 'nagad', label: 'Nagad' },
    { value: 'rocket', label: 'Rocket' }, { value: 'bank', label: 'Bank' }, { value: 'other', label: 'Other' },
];
export const methodLabel = (method: string) => methodOptions.find((option) => option.value === method)?.label ?? method;

export type Standing = 'owed' | 'owe' | 'settled' | 'new';

export function standing({ balance, entries }: Pick<Person, 'balance' | 'entries'>): Standing {
    if (balance > 0) return 'owed';
    if (balance < 0) return 'owe';
    return entries.length ? 'settled' : 'new';
}

export const STANDING_LABEL: Record<Standing, string> = { owed: 'Owes you', owe: 'You owe', settled: 'Settled', new: 'No entries yet' };

export const isOverdue = (person: Person) =>
    person.status === 'active' && person.balance !== 0 && !!person.due_date && dayjs(person.due_date).isBefore(dayjs(), 'day');

/** How much of the debt came back, whichever way it runs. */
export function repaid({ given, received, balance }: Person) {
    const debt = Math.max(given, received);
    const back = Math.min(given, received);
    // Never rounded up to 100% while something is still open.
    const percent = debt ? (balance === 0 ? 100 : Math.min(99, Math.round((back / debt) * 100))) : 0;
    return { debt, back, percent };
}

/** Each entry with the balance right after it. Entries come newest first. */
export function withBalances(entries: Entry[]) {
    let balance = 0;
    return [...entries].reverse().map((entry) => {
        if (entry.status === 'completed') balance += entry.type === 'expense' ? entry.amount : -entry.amount;
        balance = Math.round(balance * 100) / 100;
        return { entry, balance };
    }).reverse();
}

export const today = () => dayjs().format('YYYY-MM-DD');
export const shortDate = (date: string | null) =>
    date ? formatDate(date, !dayjs(date).isSame(dayjs(), 'year')) : 'No date';
