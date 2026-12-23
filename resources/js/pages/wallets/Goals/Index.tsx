import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head } from '@inertiajs/react';
import { useState } from 'react';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import { Money } from '../Dashboard/format';
import { CollectionDropdown, ItemIcon, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import GoalCard from './GoalCard';
import GoalForm from './GoalForm';
import MoneyForm from './MoneyForm';
import { DeleteGoal, IDEAS, type Goal } from './goals';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Goals', href: '/wallet/goals' }];
const NEVER = '9999-12-31';

const sorters: Record<string, (a: Goal, b: Goal) => number> = {
    date: (a, b) => (a.target_date ?? NEVER).localeCompare(b.target_date ?? NEVER) || b.id - a.id,
    newest: (a, b) => b.id - a.id,
    progress: (a, b) => b.percentage - a.percentage,
    az: (a, b) => a.name.localeCompare(b.name),
};

type Open = { mode: 'new'; start?: (typeof IDEAS)[number] } | { mode: 'add' | 'edit' | 'delete'; goal: Goal } | null;

export default function Index({ goals }: { goals: Goal[] }) {
    const [search, setSearch] = useState('');
    const [show, setShow] = useState('all');
    const [sort, setSort] = useState('date');
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);

    const query = search.trim().toLowerCase();
    const shown = goals.filter(({ name }) => !query || name.toLowerCase().includes(query)).sort(sorters[sort]);
    const groups = [
        { key: 'active', title: 'Saving for', items: shown.filter(({ state }) => state !== 'reached' && state !== 'paused') },
        { key: 'paused', title: 'Paused', items: shown.filter(({ state }) => state === 'paused') },
        { key: 'reached', title: 'Reached', items: shown.filter(({ state }) => state === 'reached') },
    ].filter(({ key, items }) => items.length && (show === 'all' || show === key));

    const active = goals.filter(({ state }) => state !== 'reached' && state !== 'paused');
    const sum = (value: (goal: Goal) => number) => active.reduce((total, goal) => total + value(goal), 0);
    const monthly = active.reduce((total, { per_day: day, days_left: left, remaining }) => total + (day ? Math.min(remaining, day * Math.min(30.4, left ?? 0)) : 0), 0);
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
                    </>} />

                {active.length > 0 && <dl className="bud-totals">
                    <div><dt>Saved</dt><dd><Money value={sum((goal) => goal.saved)} /></dd></div>
                    <div><dt>Still to save</dt><dd><Money value={sum((goal) => goal.remaining)} /></dd></div>
                    <div><dt>Next 30 days</dt><dd>{monthly > 0 ? <Money value={monthly} /> : 'No dates set'}</dd></div>
                </dl>}

                {groups.length === 0 && <WalletEmpty label="No goals match these filters." />}
                {groups.map(({ key, title, items }) => <section key={key} className="bud-group">
                    <h2>{title} <span>{items.length}</span></h2>
                    <div className="col-grid">{items.map((goal) => <GoalCard key={goal.id} goal={goal}
                        onAdd={() => setOpen({ mode: 'add', goal })} onEdit={() => setOpen({ mode: 'edit', goal })} onDelete={() => setOpen({ mode: 'delete', goal })} />)}</div>
                </section>)}
                {goals.length < 3 && !query && show === 'all' && <section className="bud-group"><h2>More ideas</h2>{ideas}</section>}
            </>}
        </div>

        {open?.mode === 'new' && <GoalForm start={open.start} onClose={close} />}
        {open?.mode === 'edit' && <GoalForm goal={open.goal} onClose={close} />}
        {open?.mode === 'add' && <MoneyForm goal={open.goal} kind="add" onClose={close} />}
        {open?.mode === 'delete' && <DeleteGoal goal={open.goal} onClose={close} />}
    </AppLayout>;
}
