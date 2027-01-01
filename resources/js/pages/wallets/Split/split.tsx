import ConfirmDialog from '@/components/ui/confirm-dialog';
import { formatDate } from '@/lib/preferences';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { useState } from 'react';
import { amountText } from '../Dashboard/format';

export interface Member {
    id: number;
    name: string;
    is_me: boolean;
    paid: number;
    share: number;
    /** Above zero: still gets this much. Below zero: still owes it. */
    balance: number;
}

/** Who gives whom how much, so that everyone is even. */
export interface Transfer { from: number; to: number; amount: number }

export interface SplitEvent {
    id: number;
    name: string;
    date: string;
    icon: string | null;
    color: string | null;
    note: string | null;
    total: number;
    /** The user comes first, if they take part. */
    members: Member[];
    my_share: number;
    my_balance: number;
    transfers: Transfer[];
    settled: boolean;
    /** The user's share in Records, once it is added. */
    record: { id: number; amount: number } | null;
}

export type Method = 'equal' | 'amount' | 'percent';

/** One line of what was bought. A cost, such as travel, has only a name and an amount. */
export interface Bought { name: string; qty: number | null; unit: string | null; rate: number | null; amount: number; is_cost: boolean }

export interface Expense {
    id: number;
    title: string;
    amount: number;
    date: string;
    paid_by: number;
    method: Method;
    shares: { member_id: number; amount: number; percent: number | null }[];
    /** Empty when only the total is known. */
    items: Bought[];
}

export interface Payment extends Transfer { id: number; date: string }

export interface Option { id: number; name: string; icon: string | null; color: string | null }

export const FALLBACK = { icon: 'Users', color: '#0097a7' };

export const IDEAS = [
    { name: 'Tour', text: 'Hotel, transport and food', icon: 'Plane', color: '#0097a7' },
    { name: 'Eating out', text: 'One bill for the whole table', icon: 'Utensils', color: '#d84315' },
    { name: 'Birthday', text: 'Cake, gift and decoration', icon: 'Gift', color: '#6a1b9a' },
];

export const eventUrl = (event: { id: number }) => `/wallet/split/${event.id}`;
export const today = () => dayjs().format('YYYY-MM-DD');
export const taka = (value: number) => `৳${amountText(value, true)}`;
export const memberName = ({ name, is_me: me }: Member) => (me ? 'You' : name);

/** "You give Rafi", "Nila gives you". */
export function transferText(members: Member[], { from, to }: Transfer, past = false) {
    const giver = members.find(({ id }) => id === from);
    const getter = members.find(({ id }) => id === to);
    if (!giver || !getter) return '';
    return `${memberName(giver)} ${past ? 'gave' : giver.is_me ? 'give' : 'gives'} ${getter.is_me ? 'you' : getter.name}`;
}

/** The same rounding as SplitService::divideEqually(): what is left over goes to the first ones, one paisa each. */
export function divideEqually(amount: number, count: number) {
    const total = Math.round(amount * 100);
    const each = count ? Math.floor(total / count) : 0;
    return Array.from({ length: count }, (_, index) => (each + (index < total - each * count ? 1 : 0)) / 100);
}

/** An expense and its items, a line each. */
const expenseLines = ({ title, amount, items }: Expense, payer: string) => [`- ${title}: ${taka(amount)}, paid by ${payer}`,
    ...items.map((item) => `   ${item.name}${item.qty === null ? '' : `, ${item.qty} ${item.unit ?? ''}`.trimEnd()}: ${taka(item.amount)}`)];

/** One expense as plain text, with the share of each one. */
export function expenseText(expense: Expense, members: Member[]) {
    const name = (id: number) => members.find((member) => member.id === id)?.name ?? '';
    return [
        ...expenseLines(expense, name(expense.paid_by)).map((line, index) => (index ? line.trimStart() : `${line.slice(2)}, ${formatDate(expense.date)}`)),
        '',
        'Each person',
        ...members.flatMap(({ id }) => expense.shares.filter((share) => share.member_id === id).map((share) => `- ${name(id)}: ${taka(share.amount)}`)),
    ].join('\n');
}

/** The whole account as plain text, with real names, because friends read it. */
export function eventText(event: SplitEvent, expenses: Expense[]) {
    const name = (id: number) => event.members.find((member) => member.id === id)?.name ?? '';
    return [
        `${event.name}, ${formatDate(event.date)}`,
        `Total: ${taka(event.total)}`,
        ...(expenses.length ? ['', 'Expenses', ...[...expenses].reverse().flatMap((expense) => expenseLines(expense, name(expense.paid_by)))] : []),
        '',
        'Each person',
        ...event.members.map((member) => `- ${member.name}: paid ${taka(member.paid)}, share ${taka(member.share)}`),
        '',
        ...(event.transfers.length ? ['To settle up', ...event.transfers.map(({ from, to, amount }) => `- ${name(from)} gives ${name(to)} ${taka(amount)}`)] : [event.settled ? 'Everyone is even.' : 'No expenses yet.']),
    ].join('\n');
}

/** Dark enough for white letters. */
const COLORS = ['#1565c0', '#2e7d32', '#6a1b9a', '#b23c17', '#00707c', '#ad1457', '#4450b0', '#8a5a00'];

/** A colour for each name. Nobody shares one until all of them are used. */
export function colorsOf(names: string[]) {
    const unique = [...new Set(names.map((name) => name.trim().toLowerCase()))];
    return new Map(unique.map((name, index) => [name, COLORS[index % COLORS.length]]));
}

export function Avatar({ name, colors }: { name: string; colors: Map<string, string> }) {
    const key = name.trim().toLowerCase();
    return <i aria-hidden="true" style={{ background: colors.get(key) }}>{[...key][0]?.toUpperCase()}</i>;
}

export function EventBadge({ event }: { event: SplitEvent }) {
    return <span className="bud-state" data-state={event.settled ? 'ok' : event.transfers.length ? 'near' : undefined}>{event.settled ? 'Settled' : event.transfers.length ? 'Open' : 'New'}</span>;
}

/** Asks first, then deletes what is at `url`. */
export function DeleteDialog({ title, url, done, children, onClose }: { title: string; url: string; done: string; children: React.ReactNode; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(url, {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(done); onClose(); },
        onError: () => notify.error('It could not be deleted', 'Please try again.'),
    });
    return <ConfirmDialog title={title} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>{children}</ConfirmDialog>;
}

export const DeleteEvent = ({ event, onClose }: { event: SplitEvent; onClose: () => void }) => <DeleteDialog title={`Delete ${event.name}?`} url={eventUrl(event)} done={`${event.name} deleted`} onClose={onClose}>
    <p>Its friends, expenses and payments go away too. {event.record ? 'Your share stays in Records. ' : ''}This can’t be undone.</p>
</DeleteDialog>;
