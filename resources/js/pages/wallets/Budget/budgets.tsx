import ConfirmDialog from '@/components/ui/confirm-dialog';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Money } from '../Dashboard/format';

export type State = 'ok' | 'near' | 'over' | 'upcoming' | 'ended' | 'inactive' | 'closed';

/** Everything is about one period: the current one, or the one a closed budget was closed in. */
export interface Budget {
    id: number;
    name: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    period: string;
    current_period_start: string;
    current_period_end: string;
    state: State;
    total_days: number;
    days_elapsed: number;
    /** Today included. 0 when the budget is not running. */
    days_left: number;
    daily_budget: number;
    daily_average: number;
    daily_left: number | null;
    icon: string | null;
    color: string | null;
    /** Names. Empty means that all of them count. */
    categories: string[];
    accounts: string[];
    tags: string[];
    status: 'active' | 'inactive' | 'closed';
}

export const PERIOD_LABEL: Record<string, string> = { daily: 'Daily', weekly: 'Weekly', monthly: 'Monthly', yearly: 'Yearly', 'one-time': 'Own dates' };
const STATE_LABEL: Record<State, string> = { ok: 'On track', near: 'Near limit', over: 'Over budget', upcoming: 'Not started', ended: 'Ended', inactive: 'Inactive', closed: 'Closed' };

export const budgetUrl = (budget: { id: number }) => `/wallet/budgets/${budget.id}`;
export const isRunning = ({ state }: Budget) => state === 'ok' || state === 'near' || state === 'over';

export function periodDates({ current_period_start, current_period_end }: Budget) {
    const [from, to] = [dayjs(current_period_start), dayjs(current_period_end)];
    if (from.isSame(to, 'day')) return from.format('D MMM YYYY');
    const year = from.isSame(to, 'year') && to.isSame(dayjs(), 'year') ? '' : ' YYYY';
    return `${from.format(from.isSame(to, 'year') ? 'D MMM' : 'D MMM YYYY')} – ${to.format(`D MMM${year}`)}`;
}

export function StateBadge({ state }: { state: State }) {
    return <span className="bud-state" data-state={state}>{STATE_LABEL[state]}</span>;
}

export function Left({ value }: { value: number }) {
    return <><Money value={value} sign="none" /> {value < 0 ? 'over' : 'left'}</>;
}

export function Progress({ budget }: { budget: Budget }) {
    const percent = Math.max(0, budget.percentage);
    return <span className="bud-track" data-state={budget.state} role="progressbar" aria-label={`${budget.name} budget used`}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.min(Math.round(percent), 100)} aria-valuetext={`${Math.round(percent)}% used`}>
        <span style={{ width: `${Math.min(percent, 100)}%` }} />
    </span>;
}

export type Action = 'close' | 'reopen' | 'delete';

const ACTIONS: Record<Action, { title: (name: string) => string; button: string; text: string; done: string }> = {
    close: { title: (name) => `Close ${name}?`, button: 'Close budget', text: 'It moves to Archived and keeps the numbers of this period. You can reopen it later.', done: 'closed' },
    reopen: { title: (name) => `Reopen ${name}?`, button: 'Reopen', text: 'It counts your spending again, for the current period.', done: 'reopened' },
    delete: { title: (name) => `Delete ${name}?`, button: 'Delete', text: 'Only the budget goes away, your transactions stay. This can’t be undone.', done: 'deleted' },
};

export function BudgetAction({ budget, action, onClose }: { budget: Budget; action: Action; onClose: () => void }) {
    const [processing, setProcessing] = useState(false);
    const { title, button, text, done } = ACTIONS[action];
    const options = {
        preserveScroll: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(`${budget.name} ${done}`); onClose(); },
        onError: () => notify.error('That did not work', 'Please try again.'),
    };
    const run = () => {
        if (action === 'delete') router.delete(budgetUrl(budget), options);
        else router.post(`${budgetUrl(budget)}/${action === 'close' ? 'close' : budget.status === 'closed' ? 'reopen' : 'reactivate'}`, {}, options);
    };
    return <ConfirmDialog title={title(budget.name)} confirmLabel={button} danger={action === 'delete'} processing={processing} onConfirm={run} onClose={onClose}>
        <p>{text}</p>
    </ConfirmDialog>;
}
