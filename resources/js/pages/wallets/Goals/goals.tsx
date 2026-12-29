import ConfirmDialog from '@/components/ui/confirm-dialog';
import { formatDate } from '@/lib/preferences';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { useState, type CSSProperties } from 'react';
import { Money, amountText } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';

export type GoalState = 'open' | 'ok' | 'behind' | 'late' | 'paused' | 'reached';

export interface Goal {
    id: number;
    name: string;
    icon: string | null;
    color: string | null;
    note: string | null;
    status: 'active' | 'paused' | 'reached';
    /** Null for a goal without a target: only a place to save in. */
    target: number | null;
    /** Its part, in percent, the last time savings were divided. */
    share: number;
    saved: number;
    /** The accounts the money lies in. */
    held: { account_id: number | null; amount: number }[];
    remaining: number | null;
    percentage: number;
    target_date: string | null;
    /** Today included. Null without a date. */
    days_left: number | null;
    /** To put aside from now on. Null without a date, or when nothing is needed. */
    per_day: number | null;
    /** Saved in 30 days lately. Null while there is too little to go by. */
    pace: number | null;
    /** The day it is reached at that pace. */
    forecast: string | null;
    state: GoalState;
}

/** One amount that was divided over goals. */
export interface Split { id: string; amount: number; goals: number; date: string }

export interface Entry { id: number; amount: number; date: string; note: string | null; account_id: number | null; split: Split | null }

export interface SavingsAccount { id: number; name: string; icon: string | null; color: string | null; active: boolean; free: number }

export const FALLBACK = { icon: 'Target', color: '#0f9f6e' };

export const IDEAS = [
    { name: 'Emergency fund', text: 'For when things go wrong', icon: 'Shield', color: '#1565c0' },
    { name: 'Holiday trip', text: 'Tickets, hotel and food', icon: 'Plane', color: '#0097a7' },
    { name: 'New phone', text: 'Pay it at once, not in parts', icon: 'Smartphone', color: '#6a1b9a' },
    { name: 'Education', text: 'Fees, books and courses', icon: 'GraduationCap', color: '#c99700' },
    { name: 'New home', text: 'A down payment or repairs', icon: 'Home', color: '#2e7d32' },
    { name: 'Vehicle', text: 'A bike or a car', icon: 'Car', color: '#d32f2f' },
];

const STATE_LABEL: Record<GoalState, string> = { open: 'Saving', ok: 'On track', behind: 'Behind', late: 'Date passed', paused: 'Paused', reached: 'Reached' };

/** Money can still go into it. */
export const isOpen = ({ state }: Goal) => state !== 'reached' && state !== 'paused';

export const accountName = (accounts: SavingsAccount[], id: number | null) => accounts.find((account) => account.id === id)?.name ?? 'No account';

/** The accounts to save from, the one with the most to spare first. */
export const sources = (accounts: SavingsAccount[]) => accounts.filter(({ active }) => active).sort((a, b) => b.free - a.free);

export const accountOptions = (accounts: SavingsAccount[]) => accounts.map(({ id, name, icon, color, free }) => ({
    value: id, label: name, description: free < 0 ? 'Nothing free' : `${taka(free)} free`, icon: icon ?? 'Wallet', color: color ?? '#6b7f76',
}));

export const undoSplit = (split: Split, visit: { onStart?: () => void; onFinish?: () => void; onDone: () => void }) => router.delete(`/wallet/goals/split/${split.id}`, {
    preserveScroll: true,
    onStart: visit.onStart,
    onFinish: visit.onFinish,
    onSuccess: () => { notify.success(`${taka(split.amount)} is free again`); visit.onDone(); },
    onError: (errors) => { notify.error('It could not be undone', Object.values(errors)[0]); visit.onDone(); },
});

export const goalUrl = (goal: { id: number }) => `/wallet/goals/${goal.id}`;

export const dateText = ({ target_date: date, days_left: left, state }: Goal) => {
    if (!date) return 'No target date';
    if (state === 'reached' || left === null) return `By ${formatDate(date)}`;
    if (left <= 0) return `${formatDate(date)}, ${plural(1 - left, 'day')} ago`;
    if (left === 1) return 'Today is the last day';
    return `By ${formatDate(date)}, ${left > 90 ? `${plural(Math.round(left / 30.4), 'month')} left` : `${left} days left`}`;
};

/** The amount to put aside, in the period that suits the time left. */
export function needed({ per_day: day, days_left: left }: Goal) {
    if (!day || !left) return null;
    if (left > 60) return { value: day * 30.4, per: 'a month' };
    if (left > 13) return { value: day * 7, per: 'a week' };
    return { value: day, per: 'a day' };
}

export function GoalBadge({ state }: { state: GoalState }) {
    return <span className="bud-state goal-state" data-state={state}>{STATE_LABEL[state]}</span>;
}

/** The icon with the progress around it. */
export function GoalRing({ goal }: { goal: Goal }) {
    const percent = Math.min(100, Math.max(0, goal.percentage));
    const color = goal.color ?? FALLBACK.color;
    return <span className="goal-ring" style={{ '--goal': color } as CSSProperties} role="progressbar" aria-label={`${goal.name} saved`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(percent)} aria-valuetext={`${Math.floor(goal.percentage)}%`}>
        <svg viewBox="0 0 36 36" aria-hidden="true">
            <circle cx="18" cy="18" r="16" pathLength={100} />
            {percent > 0 && <circle cx="18" cy="18" r="16" pathLength={100} strokeDasharray={`${percent} 100`} />}
        </svg>
        <ItemIcon icon={goal.icon ?? FALLBACK.icon} color={color} />
    </span>;
}

export function DeleteGoal({ goal, onClose }: { goal: Goal; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(goalUrl(goal), {
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${goal.name} deleted`); onClose(); },
        onError: () => notify.error('The goal could not be deleted', 'Please try again.'),
    });
    return <ConfirmDialog title={`Delete ${goal.name}?`} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>
        <p>The goal and its history of <strong><Money value={goal.saved} /></strong> go away. The money is free again in its account, and your transactions stay as they are. This can’t be undone.</p>
    </ConfirmDialog>;
}

export const setStatus = (goal: Goal, status: Goal['status'], done: string) => router.put(`${goalUrl(goal)}/status`, { status }, {
    preserveScroll: true,
    onSuccess: () => notify.success(`${goal.name} ${done}`),
    onError: () => notify.error('That did not work', 'Please try again.'),
});

export const today = () => dayjs().format('YYYY-MM-DD');
export const taka = (value: number) => `৳${amountText(value)}`;
