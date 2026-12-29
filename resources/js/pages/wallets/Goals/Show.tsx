import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowDown, ArrowUp, Check, ChevronLeft, Minus, Pause, Pencil, Play, Plus, Trash2 } from 'lucide-react';
import dayjs from 'dayjs';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import { Money, dayTitle } from '../Dashboard/format';
import { plural } from '../WalletCollection';
import GoalForm from './GoalForm';
import HistoryChart from './HistoryChart';
import MoneyForm, { type Kind } from './MoneyForm';
import { DeleteGoal, GoalBadge, GoalRing, accountName, dateText, goalUrl, needed, setStatus, taka, undoSplit, type Entry, type Goal, type SavingsAccount } from './goals';

const STEP = 10;

/** How much more or less was added than the time before. `entries` has the newest first; money taken out does not count. */
function Change({ entries, index }: { entries: Entry[]; index: number }) {
    const { amount } = entries[index];
    const last = amount > 0 ? entries.slice(index + 1).find((entry) => entry.amount > 0)?.amount : undefined;
    if (!last) return amount > 0 ? <small>First time</small> : null;
    if (last === amount) return <small>Same as last time</small>;
    const percent = Math.abs(amount / last - 1) * 100;
    const more = amount > last;
    return <small data-change={more ? 'more' : 'less'} title={`${taka(last)} the time before`}>
        {more ? <ArrowUp aria-hidden="true" /> : <ArrowDown aria-hidden="true" />}
        {percent < 1 ? 'Under 1' : Math.min(Math.round(percent), more ? Infinity : 99).toLocaleString('en-BD')}%<span className="sr-only"> {more ? 'more' : 'less'} than the time before</span>
    </small>;
}

/** What the numbers mean, in one sentence. */
function summary(goal: Goal) {
    const { state, target, forecast, target_date: date, pace, remaining, days_left: left } = goal;
    if (target === null) return state === 'paused' ? 'Paused, so it is left out of the totals. The money saved stays here.' : 'A place to save in, without a target. Edit it to set an amount, and a date if you like.';
    if (state === 'reached') return remaining ? <>Marked as reached with <strong><Money value={goal.saved} /></strong>.</> : 'You saved all of it. Well done!';
    if (state === 'paused') return 'Paused, so it is left out of the totals. The money saved stays here.';
    const plan = needed(goal);
    if (state === 'late') return <>The date has passed with <strong><Money value={remaining!} /></strong> to go. Choose a new date to get a plan again.</>;
    const need = plan && <>Save <strong><Money value={plan.value} /></strong> {plan.per} to be there by {formatDate(date!)}{left === 1 && ', today'}.</>;
    if (pace === null) return need ?? 'Add a target date to see how much to save each month.';
    if (!forecast) return <>{need} Nothing was added lately.</>;
    return <>{need} At your pace of <strong><Money value={pace} /></strong> a month you get there around <strong>{formatDate(forecast)}</strong>.</>;
}

type Open = Kind | 'edit' | 'delete' | 'reached' | { remove: Entry } | null;

export default function Show({ goal, entries, accounts }: { goal: Goal; entries: Entry[]; accounts: SavingsAccount[] }) {
    const [open, setOpen] = useState<Open>(null);
    const [limit, setLimit] = useState(STEP);
    const [removing, setRemoving] = useState(false);
    const [whole, setWhole] = useState(false);
    const close = () => setOpen(null);
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Goals', href: '/wallet/goals' }, { title: goal.name, href: goalUrl(goal) }];
    const { status, state } = goal;
    const plan = needed(goal);
    const added = entries.filter(({ amount }) => amount > 0);
    const taken = entries.filter(({ amount }) => amount < 0);
    const sum = (items: Entry[]) => items.reduce((total, { amount }) => total + amount, 0);

    const months: { month: string; net: number; rows: { entry: Entry; index: number }[] }[] = [];
    entries.slice(0, limit).forEach((entry, index) => {
        const month = entry.date.slice(0, 7);
        if (months.at(-1)?.month !== month) months.push({ month, net: sum(entries.filter(({ date }) => date.startsWith(month))), rows: [] });
        months.at(-1)!.rows.push({ entry, index });
    });

    const stats = [
        { label: 'Still to save', value: goal.remaining === null ? '–' : <Money value={goal.remaining} />, note: goal.target === null ? 'No target set' : goal.target_date ? dateText(goal) : 'No target date' },
        { label: 'To save', value: plan && state !== 'paused' ? <><Money value={plan.value} /> <small>{plan.per}</small></> : '–', note: state === 'paused' ? 'Paused' : plan ? 'To be there in time' : goal.target === null ? 'Needs a target and a date' : goal.remaining ? 'Needs a date to come' : 'Nothing more needed' },
        { label: 'Your pace', value: goal.pace === null ? '–' : <><Money value={goal.pace} /> <small>a month</small></>, note: goal.pace === null ? 'Shown after two weeks' : 'Over the last 90 days' },
        { label: 'Times added', value: added.length, note: taken.length ? <><Money value={sum(taken)} sign="none" /> taken out</> : added.length ? <><Money value={sum(added) / added.length} /> on average</> : 'None yet' },
    ];

    const removeEntry = (entry: Entry) => router.delete(`${goalUrl(goal)}/entries/${entry.id}`, {
        preserveScroll: true,
        onStart: () => setRemoving(true),
        onFinish: () => setRemoving(false),
        onSuccess: () => { notify.success('Entry deleted'); close(); },
        onError: (messages) => { notify.error('It could not be deleted', Object.values(messages)[0]); close(); },
    });

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title={goal.name} />

        <div className="dash">
            <div className="dash-panel account-card">
                <header className="account-bar">
                    <Link href="/wallet/goals" className="account-back" aria-label="Back to goals"><ChevronLeft aria-hidden="true" /></Link>
                    <h2>Goal Details</h2>
                    <div className="account-bar-actions">
                        <button type="button" className="account-button" onClick={() => setOpen('edit')}><Pencil aria-hidden="true" />Edit</button>
                        <button type="button" className="account-button" data-danger onClick={() => setOpen('delete')}><Trash2 aria-hidden="true" />Delete</button>
                    </div>
                </header>

                <div className="account-info goal-info">
                    <GoalRing goal={goal} />
                    <div className="account-name">
                        <h1>{goal.name}<GoalBadge state={state} /></h1>
                        <p>{goal.note || dateText(goal)}</p>
                    </div>
                    <dl className="goal-figures">
                        <div><dt>Saved</dt><dd><Money value={goal.saved} /></dd></div>
                        {goal.target !== null && <>
                            <div><dt>Target</dt><dd><Money value={goal.target} /></dd></div>
                            <div><dt>Done</dt><dd>{Math.floor(goal.percentage)}%</dd></div>
                        </>}
                    </dl>
                </div>

                <div className="goal-plan">
                    <p>{summary(goal)}{goal.held.length > 0 && <span>In {goal.held.map(({ account_id: id, amount }) => `${accountName(accounts, id)} ${taka(amount)}`).join(', ')}.</span>}</p>
                    <div>
                        {status === 'active' && <>
                            <button type="button" className="account-button" data-primary onClick={() => setOpen('add')}><Plus aria-hidden="true" />Add money</button>
                            {goal.saved > 0 && <button type="button" className="account-button" onClick={() => setOpen('take')}><Minus aria-hidden="true" />Take out</button>}
                            {state !== 'reached' && <button type="button" className="account-button" onClick={() => setStatus(goal, 'paused', 'paused')}><Pause aria-hidden="true" />Pause</button>}
                            {state !== 'reached' && goal.target !== null && goal.saved > 0 && <button type="button" className="account-button" onClick={() => setOpen('reached')}><Check aria-hidden="true" />Mark as reached</button>}
                        </>}
                        {status !== 'active' && <button type="button" className="account-button" data-primary onClick={() => setStatus(goal, 'active', 'is active again')}><Play aria-hidden="true" />{status === 'paused' ? 'Continue saving' : 'Reopen'}</button>}
                    </div>
                </div>

                <dl className="bud-stats goal-stats">
                    {stats.map(({ label, value, note }) => <div key={label}><dt>{label}</dt><dd>{value}</dd><dd>{note}</dd></div>)}
                </dl>
                {entries.length > 0 && <HistoryChart goal={goal} entries={entries} />}
            </div>

            <section className="dash-panel account-list">
                <header className="dash-head">
                    <h2>History</h2>
                    {entries.length > 0 && <span className="dash-share">{plural(entries.length, 'entry', 'entries')}</span>}
                </header>
                {entries.length === 0 ? <p className="dash-empty">Nothing saved yet. Add the first amount to start.</p> : <div className="goal-history">
                    {months.map(({ month, net, rows }) => <section key={month}>
                        <h3>{dayjs(month).format('MMMM YYYY')}<span>{net < 0 ? 'Taken out' : 'Saved'} <strong className={net < 0 ? 'is-bad' : 'is-good'}><Money value={Math.abs(net)} exact /></strong></span></h3>
                        <ul className="goal-entries">
                            {rows.map(({ entry, index }) => {
                                const out = entry.amount < 0;
                                return <li key={entry.id} data-out={out || undefined}>
                                    <p>{out ? 'Took out' : 'Saved'}
                                        <small>{dayTitle(entry.date)}{entry.account_id && `, ${out ? 'back to' : 'from'} ${accountName(accounts, entry.account_id)}`}{entry.split && entry.split.goals > 1 && `, part of ${taka(entry.split.amount)}`}</small>
                                        {entry.note && <small>{entry.note}</small>}</p>
                                    <div>
                                        <b className={out ? 'is-bad' : 'is-good'}><Money value={entry.amount} sign={out ? '−' : '+'} exact /></b>
                                        <div><Change entries={entries} index={index} /><span title="Total so far"><span className="sr-only">Total </span><Money value={sum(entries.slice(index))} exact /></span></div>
                                    </div>
                                    <button type="button" aria-label={`Delete ${out ? 'taken out' : 'saved'} ${taka(Math.abs(entry.amount))}`} title="Delete" onClick={() => { setWhole(false); setOpen({ remove: entry }); }}><Trash2 aria-hidden="true" /></button>
                                </li>;
                            })}
                        </ul>
                    </section>)}
                </div>}
                {entries.length > limit && <div className="bud-more"><button type="button" className="account-button" onClick={() => setLimit(limit + 30)}>Show more ({entries.length - limit})</button></div>}
            </section>
        </div>

        {(open === 'add' || open === 'take') && <MoneyForm goal={goal} accounts={accounts} kind={open} onClose={close} />}
        {open === 'edit' && <GoalForm goal={goal} accounts={accounts} onClose={close} />}
        {open === 'delete' && <DeleteGoal goal={goal} onClose={close} />}
        {open === 'reached' && <ConfirmDialog title={`Mark ${goal.name} as reached?`} confirmLabel="Mark as reached" danger={false} onClose={close}
            onConfirm={() => { setStatus(goal, 'reached', 'reached'); close(); }}>
            <p>You saved <Money value={goal.saved} /> of <Money value={goal.target ?? 0} />. You can reopen it later.</p>
        </ConfirmDialog>}
        {open && typeof open === 'object' && <ConfirmDialog title="Delete this entry?" confirmLabel="Delete" processing={removing} onConfirm={() => (whole && open.remove.split ? undoSplit(open.remove.split, { onStart: () => setRemoving(true), onFinish: () => setRemoving(false), onDone: close }) : removeEntry(open.remove))} onClose={close}>
            <p><strong><Money value={open.remove.amount} sign={open.remove.amount < 0 ? '−' : '+'} exact /></strong> on {dayTitle(open.remove.date)}. The saved amount changes with it.</p>
            {open.remove.split && open.remove.split.goals > 1 && <label className="goal-whole">
                <input type="checkbox" checked={whole} onChange={(event) => setWhole(event.target.checked)} />
                Undo the whole {taka(open.remove.split.amount)}, in all {open.remove.split.goals} goals
            </label>}
        </ConfirmDialog>}
    </AppLayout>;
}
