import ConfirmDialog from '@/components/ui/confirm-dialog';
import { formatDate } from '@/lib/preferences';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { createContext, useContext, useState } from 'react';
import { amountText } from '../Dashboard/format';

export interface Member {
    id: number;
    name: string;
    is_me: boolean;
    /** Who it is in all events. Null for the user, and for guests. */
    friend: number | null;
    photo: string | null;
    paid: number;
    share: number;
    /** Above zero: still gets this much. Below zero: still owes it. */
    balance: number;
}

/** A friend with what only the user sees. */
export interface FriendInfo { id: number; name: string; phone: string | null; email: string | null; note: string | null; photo: string | null; photo_made: boolean }

/** Someone in the same event. The user has no `friend`. */
export interface Companion { name: string; is_me: boolean; friend: number | null }

/** What a friend has to do with one event. `open` is what is left with each one, below zero when the friend gives it. `with_me` above zero: the user gets it from them. */
export interface FriendPart { event: { id: number; name: string; date: string; icon: string | null; color: string | null; settled: boolean }; paid: number; share: number; balance: number; with_me: number; open: (Companion & { amount: number })[]; people: Companion[] }

/** A name to choose, with a face. */
export interface Known { name: string; photo: string | null }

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
    /** The share, with what the user forgave and without what they were forgiven. This is what goes to Records. */
    my_cost: number;
    my_balance: number;
    transfers: Transfer[];
    settled: boolean;
    /** What was moved to Loans instead of paid. */
    in_loans: number;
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
    /** Where the photo of the bill is. */
    receipt: string | null;
}

/** An expense that a guest sent and that waits to be approved. `id` is its own, not that of an expense. */
export interface Suggestion extends Expense { sent_by: number; sent_on: string }

/** The page for friends. Without a `url` there is none. */
export interface Guests { url: string | null; can_add: boolean }

/** `waived` is what was forgiven on top of the amount. `loan` is the name in Loans, when it was moved there instead of paid. Guests get it without the name. */
export interface Payment extends Transfer { id: number; date: string; waived: number; loan: string | null;
    /** Who only passed it on. */
    via: number | null;
    /** The expense it was a part of, when it was given for that. */
    expense: number | null }

export interface LoanPerson { id: number; name: string }

export interface Option { id: number; name: string; icon: string | null; color: string | null }

export const FALLBACK = { icon: 'Users', color: '#0097a7' };

export const IDEAS = [
    { name: 'Tour', text: 'Hotel, transport and food', icon: 'Plane', color: '#0097a7' },
    { name: 'Eating out', text: 'One bill for the whole table', icon: 'Utensils', color: '#d84315' },
    { name: 'Birthday', text: 'Cake, gift and decoration', icon: 'Gift', color: '#6a1b9a' },
];

export const eventUrl = (event: { id: number }) => `/wallet/split/${event.id}`;
export const friendUrl = (friend: { id: number }) => `/wallet/split/friends/${friend.id}`;
export const sumOf = (parts: FriendPart[], key: 'paid' | 'share' | 'balance' | 'with_me') => parts.reduce((total, part) => total + Math.round(part[key] * 100), 0) / 100;
export const today = () => dayjs().format('YYYY-MM-DD');
export const taka = (value: number) => `৳${amountText(value, true)}`;
/** The taka sign is too small in the font of the app, so it gets its own, as in <Money>. */
export const withTaka = (text: string) => text.split(/(৳)/).map((part, index) => (part === '৳' ? <span key={index} className="dash-taka">৳</span> : part));
export const memberName = ({ name, is_me: me }: Member) => (me ? 'You' : name);

/** "You give Rafi", "Nila gives you". */
export function transferText(members: Member[], { from, to }: Transfer, past = false) {
    const giver = members.find(({ id }) => id === from);
    const getter = members.find(({ id }) => id === to);
    if (!giver || !getter) return '';
    return `${memberName(giver)} ${past ? 'gave' : giver.is_me ? 'give' : 'gives'} ${getter.is_me ? 'you' : getter.name}`;
}

/** What a payment was for and who passed it on: ", for Food", ", through Rafi". */
export function paymentNote(members: Member[], expenses: Expense[], { via, expense }: Pick<Payment, 'via' | 'expense'>) {
    const carrier = members.find(({ id }) => id === via);
    const cost = expenses.find(({ id }) => id === expense);
    return `${cost ? `, for ${cost.title}` : ''}${carrier ? `, through ${carrier.is_me ? 'you' : carrier.name}` : ''}`;
}

/** The same rounding as SplitService::divideEqually(): what is left over goes to the first ones, one paisa each. */
export function divideEqually(amount: number, count: number) {
    const total = Math.round(amount * 100);
    const each = count ? Math.floor(total / count) : 0;
    return Array.from({ length: count }, (_, index) => (each + (index < total - each * count ? 1 : 0)) / 100);
}

const itemLabel = ({ name, qty, unit }: Bought) => `${name}${qty === null ? '' : `, ${qty} ${unit ?? ''}`.trimEnd()}`;

/** An expense and its items, a line each. */
const expenseLines = ({ title, amount, items }: Expense, payer: string) => [`- ${title}: ${taka(amount)}, paid by ${payer}`,
    ...items.map((item) => `   ${itemLabel(item)}: ${taka(item.amount)}`)];

/** One expense as plain text, with the share of each one. */
export function expenseText(expense: Expense, members: Member[], payments: Payment[]) {
    const name = (id: number) => members.find((member) => member.id === id)?.name ?? '';
    return [
        ...expenseLines(expense, name(expense.paid_by)).map((line, index) => (index ? line.trimStart() : `${line.slice(2)}, ${formatDate(expense.date)}`)),
        ...payments.filter((payment) => payment.expense === expense.id).map(({ from, amount }) => `${name(from)} gave ${taka(amount)} of it`),
        '',
        'Each person',
        ...members.flatMap(({ id }) => expense.shares.filter((share) => share.member_id === id).map((share) => `- ${name(id)}: ${taka(share.amount)}`)),
    ].join('\n');
}

interface ShareRow { label: string; note?: string; amount: number; items?: { label: string; amount: number }[] }
/** Without rows the title says it all. */
export interface ShareSection { title: string; rows: ShareRow[] }

/** What friends get to read, with real names. `full` adds the expenses and what everyone's share is. */
export function eventSections(event: SplitEvent, expenses: Expense[], payments: Payment[], full: boolean): ShareSection[] {
    const name = (id: number) => event.members.find((member) => member.id === id)?.name ?? '';
    const pairs = (list: Transfer[], word: string) => list.map(({ from, to, amount }) => ({ label: `${name(from)} ${word} ${name(to)}`, amount }));
    const sections = [
        ...(full ? [
            { title: 'Expenses', rows: [...expenses].reverse().map(({ title, amount, paid_by: payer, items }) => ({ label: title, note: `paid by ${name(payer)}`, amount, items: items.map((item) => ({ label: itemLabel(item), amount: item.amount })) })) },
            { title: 'Share of each person', rows: expenses.length ? event.members.map(({ name: label, paid, share }) => ({ label, note: paid > 0 ? `paid ${taka(paid)}` : undefined, amount: share })) : [] },
        ] : []),
        { title: 'Still to pay', rows: pairs(event.transfers, 'gives') },
        { title: 'To be paid back later', rows: pairs(payments.filter(({ loan }) => loan !== null), 'gives') },
        // What was forgiven is between those two: here it is only settled.
        { title: 'Already settled', rows: payments.filter(({ loan }) => loan === null).map((payment) => ({ ...pairs([payment], 'to')[0], amount: Math.round((payment.amount + payment.waived) * 100) / 100,
            note: paymentNote(event.members.map((member) => ({ ...member, is_me: false })), expenses, payment).slice(2) || undefined })) },
    ].filter(({ rows }) => rows.length);
    return event.settled && !event.in_loans ? [...sections, { title: 'Everyone is even', rows: [] }] : expenses.length ? sections : [{ title: 'No expenses yet', rows: [] }];
}

export const eventText = (event: SplitEvent, sections: ShareSection[]) => [
    `${event.name}, ${formatDate(event.date)}`,
    `Total: ${taka(event.total)}`,
    ...sections.flatMap(({ title, rows }) => ['', title, ...rows.flatMap(({ label, note, amount, items = [] }) => [
        `- ${label}: ${taka(amount)}${note ? `, ${note}` : ''}`, ...items.map((item) => `   ${item.label}: ${taka(item.amount)}`)])]),
].join('\n');

/** Dark enough for white letters. */
const COLORS = ['#1565c0', '#2e7d32', '#6a1b9a', '#b23c17', '#00707c', '#ad1457', '#4450b0', '#8a5a00'];

/** A colour for each name. Nobody shares one until all of them are used. */
export function colorsOf(names: string[]) {
    const unique = [...new Set(names.map((name) => name.trim().toLowerCase()))];
    return new Map(unique.map((name, index) => [name, COLORS[index % COLORS.length]]));
}

/** Pictures by name, for every avatar inside. */
export const Faces = createContext<Map<string, string>>(new Map());
export const facesOf = (people: { name: string; photo?: string | null }[]) => new Map(people.flatMap(({ name, photo }) => (photo ? [[name.trim().toLowerCase(), photo] as const] : [])));

/** The picture, or the first letter when there is none. */
export function Avatar({ name, colors }: { name: string; colors: Map<string, string> }) {
    const key = name.trim().toLowerCase();
    const face = useContext(Faces).get(key);
    const [broken, setBroken] = useState<string>();
    return <i aria-hidden="true" style={{ background: colors.get(key) }}>{face && face !== broken ? <img src={face} alt="" onError={() => setBroken(face)} /> : [...key][0]?.toUpperCase()}</i>;
}

export function EventBadge({ event }: { event: SplitEvent }) {
    return <span className="bud-state" data-state={event.settled ? 'ok' : event.transfers.length ? 'near' : undefined}>{event.settled ? 'Settled' : event.transfers.length ? 'Open' : 'New'}</span>;
}

/** Asks first, then deletes what is at `url`. */
export function DeleteDialog({ title, confirm = 'Delete', url, done, children, onClose }: { title: string; confirm?: string; url: string; done: string; children: React.ReactNode; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(url, {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(done); onClose(); },
        onError: (messages) => notify.error('That did not work', Object.values(messages)[0] ?? 'Please try again.'),
    });
    return <ConfirmDialog title={title} confirmLabel={confirm} processing={processing} onConfirm={remove} onClose={onClose}>{children}</ConfirmDialog>;
}

export const DeleteEvent = ({ event, onClose }: { event: SplitEvent; onClose: () => void }) => <DeleteDialog title={`Delete ${event.name}?`} url={eventUrl(event)} done={`${event.name} deleted`} onClose={onClose}>
    <p>Its friends, expenses and payments go away too. {event.record ? 'Your share stays in Records. ' : ''}{event.in_loans > 0 ? `The ${taka(event.in_loans)} in Loans stays there. ` : ''}This can’t be undone.</p>
</DeleteDialog>;
