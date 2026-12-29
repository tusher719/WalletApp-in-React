import ConfirmDialog from '@/components/ui/confirm-dialog';
import ProgressBar from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { PiggyBank } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import { Money, dayTitle } from '../Dashboard/format';
import { CollectionDropdown, ItemIcon, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import GoalCard from './GoalCard';
import GoalForm from './GoalForm';
import MoneyForm from './MoneyForm';
import SplitForm from './SplitForm';
import { DeleteGoal, IDEAS, isOpen, undoSplit, type Goal, type SavingsAccount, type Split } from './goals';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Goals', href: '/wallet/goals' }];
const NEVER = '9999-12-31';

const sorters: Record<string, (a: Goal, b: Goal) => number> = {
    date: (a, b) => (a.target_date ?? NEVER).localeCompare(b.target_date ?? NEVER) || b.id - a.id,
    newest: (a, b) => b.id - a.id,
    progress: (a, b) => b.percentage - a.percentage,
    az: (a, b) => a.name.localeCompare(b.name),
};

type Open = { mode: 'split' | 'undo' } | { mode: 'new'; start?: (typeof IDEAS)[number] } | { mode: 'add' | 'edit' | 'delete'; goal: Goal } | null;

export default function Index({ goals, accounts, lastSplit }: { goals: Goal[]; accounts: SavingsAccount[]; lastSplit: Split | null }) {
    const [search, setSearch] = useState('');
    const [show, setShow] = useState('all');
    const [sort, setSort] = useState('date');
    const [open, setOpen] = useState<Open>(null);
    const [undoing, setUndoing] = useState(false);
    const close = () => setOpen(null);

    const query = search.trim().toLowerCase();
    const shown = goals.filter(({ name }) => !query || name.toLowerCase().includes(query)).sort(sorters[sort]);
    const groups = [
        { key: 'active', title: 'Saving for', items: shown.filter(isOpen) },
        { key: 'paused', title: 'Paused', items: shown.filter(({ state }) => state === 'paused') },
        { key: 'reached', title: 'Reached', items: shown.filter(({ state }) => state === 'reached') },
    ].filter(({ key, items }) => items.length && (show === 'all' || show === key));

    const active = goals.filter(isOpen);
    const monthly = active.reduce((total, { per_day: day, days_left: left, remaining }) => total + (day ? Math.min(remaining ?? 0, day * Math.min(30.4, left ?? 0)) : 0), 0);
    const remaining = active.reduce((total, goal) => total + (goal.remaining ?? 0), 0);
    const targets = active.reduce((total, goal) => total + (goal.target ?? 0), 0);
    const done = targets > 0 ? ((targets - remaining) / targets) * 100 : 0;
    const behind = active.filter(({ state }) => state === 'behind' || state === 'late').length;

    const ideas = <ul className="goal-ideas">{IDEAS.map((idea) => <li key={idea.name}>
        <button type="button" onClick={() => setOpen({ mode: 'new', start: idea })}><ItemIcon icon={idea.icon} color={idea.color} /><span>{idea.name}<small>{idea.text}</small></span></button>
    </li>)}</ul>;

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Goals" />

        <div className="bud-page">
            {goals.length === 0 ? <>
                <h1 className="col-heading">Goals</h1>
                <WalletEmpty label="Save for something you want, and see how far you are." createLabel="Add a goal" onCreate={() => setOpen({ mode: 'new' })} />
                <section className="bud-group"><h2>Or start with one of these</h2>{ideas}</section>
            </> : <>
                <WalletCollectionToolbar title="Goals" description={`${plural(active.length, 'goal')} to save for${behind ? `, ${behind} behind` : ''}`} item="goal" onCreate={() => setOpen({ mode: 'new' })}
                    controls={{ search, setSearch }} placeholder="Search goals" filters={<>
                        <CollectionDropdown label="Show" prefix="Show" value={show} onChange={setShow} options={[
                            { value: 'all', label: 'All' }, { value: 'active', label: 'Active' }, { value: 'paused', label: 'Paused' }, { value: 'reached', label: 'Reached' },
                        ]} />
                        <CollectionDropdown label="Sort" prefix="Sort" value={sort} onChange={setSort} options={[
                            { value: 'date', label: 'Target date' }, { value: 'newest', label: 'Newest' }, { value: 'progress', label: 'Progress' }, { value: 'az', label: 'Name A–Z' },
                        ]} />
                        {active.length > 0 && <button type="button" className="col-create goal-save" aria-label="Add savings" title="Add savings" onClick={() => setOpen({ mode: 'split' })}>
                            <PiggyBank className="h-4 w-4" aria-hidden="true" /><span>Add savings</span>
                        </button>}
                    </>} />

                {active.length > 0 && <div className="bud-summary goal-totals">
                    <dl className="bud-totals">
                        <div><dt>Saved<small>In {plural(goals.filter(({ saved }) => saved > 0).length, 'goal')}</small></dt><dd><Money value={goals.reduce((total, goal) => total + goal.saved, 0)} /></dd></div>
                        <div><dt>Still to save<small>{targets > 0 ? <>Of <Money value={targets} /></> : 'No targets set'}</small></dt><dd>{targets > 0 ? <Money value={remaining} /> : '–'}</dd></div>
                        <div><dt>Next 30 days<small>{monthly > 0 ? 'To be in time' : 'No dates set'}</small></dt><dd>{monthly > 0 ? <Money value={monthly} /> : '–'}</dd></div>
                    </dl>
                    {targets > 0 && <div className="bud-summary-bar">
                        <ProgressBar value={done} label="Saved of all targets" text={`${Math.floor(done)}% done`} tone="good" />
                        <b>{Math.floor(done)}% done</b>
                    </div>}
                </div>}

                {lastSplit && <p className="goal-last"><span>Last divided: <strong><Money value={lastSplit.amount} exact /></strong> over {plural(lastSplit.goals, 'goal')}, {dayTitle(lastSplit.date)}</span>
                    <button type="button" onClick={() => setOpen({ mode: 'undo' })}>Undo</button></p>}

                {groups.length === 0 && <WalletEmpty label="No goals match these filters." />}
                {groups.map(({ key, title, items }) => <section key={key} className="bud-group">
                    <h2>{title} <span>{items.length}</span></h2>
                    <div className="col-grid">{items.map((goal) => <GoalCard key={goal.id} goal={goal} accounts={accounts}
                        onAdd={() => setOpen({ mode: 'add', goal })} onEdit={() => setOpen({ mode: 'edit', goal })} onDelete={() => setOpen({ mode: 'delete', goal })} />)}</div>
                </section>)}
                {goals.length < 3 && !query && show === 'all' && <section className="bud-group"><h2>More ideas</h2>{ideas}</section>}
            </>}
        </div>

        {open?.mode === 'split' && <SplitForm goals={active} accounts={accounts} onClose={close} />}
        {open?.mode === 'undo' && lastSplit && <ConfirmDialog title="Undo the last savings?" confirmLabel="Undo" processing={undoing} onClose={close}
            onConfirm={() => undoSplit(lastSplit, { onStart: () => setUndoing(true), onFinish: () => setUndoing(false), onDone: close })}>
            <p><strong><Money value={lastSplit.amount} exact /></strong> leaves {plural(lastSplit.goals, 'goal')} and is free in the account again.</p>
        </ConfirmDialog>}
        {open?.mode === 'new' && <GoalForm start={open.start} accounts={accounts} onClose={close} />}
        {open?.mode === 'edit' && <GoalForm goal={open.goal} accounts={accounts} onClose={close} />}
        {open?.mode === 'add' && <MoneyForm goal={open.goal} accounts={accounts} kind="add" onClose={close} />}
        {open?.mode === 'delete' && <DeleteGoal goal={open.goal} onClose={close} />}
    </AppLayout>;
}
