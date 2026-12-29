import ProgressBar from '@/components/ui/progress';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, router } from '@inertiajs/react';
import { LayoutGrid, List } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/budgets.css';
import { Money } from '../Dashboard/format';
import { CollectionDropdown, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import BudgetCard from './BudgetCard';
import { BudgetAction, PERIOD_LABEL, isRunning, type Action, type Budget } from './budgets';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Budgets', href: '/wallet/budgets' }];
const VIEW_KEY = 'budgets_view';

const SPENT_IN: Record<string, string> = { daily: 'Spent today', weekly: 'Spent this week', monthly: 'Spent this month', yearly: 'Spent this year' };

const sorters: Record<string, (a: Budget, b: Budget) => number> = {
    newest: (a, b) => b.id - a.id,
    used: (a, b) => b.percentage - a.percentage,
    amount: (a, b) => b.amount - a.amount,
    az: (a, b) => a.name.localeCompare(b.name),
};

export default function Index({ budgets }: { budgets: Budget[] }) {
    const [search, setSearch] = useState('');
    const [show, setShow] = useState('active');
    const [period, setPeriod] = useState('all');
    const [sort, setSort] = useState('newest');
    const [view, setView] = useState(() => (typeof window !== 'undefined' && localStorage.getItem(VIEW_KEY) === 'list' ? 'list' : 'cards'));
    const [open, setOpen] = useState<{ budget: Budget; action: Action } | null>(null);
    const add = () => router.visit('/wallet/budgets/create');
    const changeView = (next: string) => { setView(next); localStorage.setItem(VIEW_KEY, next); };

    const active = budgets.filter((item) => item.status === 'active');
    const archived = budgets.filter((item) => item.status !== 'active');
    const query = search.trim().toLowerCase();
    const shown = (show === 'active' ? active : archived)
        .filter((item) => (period === 'all' || item.period === period)
            && (!query || [item.name, ...item.categories, ...item.accounts, ...item.tags].join(' ').toLowerCase().includes(query)))
        .sort(sorters[sort]);
    const ended = shown.filter((item) => item.state === 'ended');
    const groups = show === 'active'
        ? [{ title: 'Active', items: shown.filter((item) => item.state !== 'ended') }, { title: 'Ended', items: ended }].filter(({ items }) => items.length)
        : [{ title: 'Archived', items: shown }].filter(({ items }) => items.length);

    // A month and a year can't be added up, so the totals are about one kind of period: the chosen one, or the one used most.
    const running = active.filter(isRunning);
    const count = (value: string) => running.filter((item) => item.period === value).length;
    const totalOf = period !== 'all' ? period : Object.keys(PERIOD_LABEL).reduce((best, value) => (count(value) > count(best) ? value : best), 'monthly');
    const counted = running.filter((item) => item.period === totalOf);
    const total = counted.reduce((sum, item) => sum + item.amount, 0);
    const spent = counted.reduce((sum, item) => sum + item.spent, 0);
    const used = total > 0 ? (spent / total) * 100 : 0;
    // Budgets with their own dates each have other days.
    const days = counted.every((item) => item.current_period_start === counted[0].current_period_start && item.current_period_end === counted[0].current_period_end) ? counted[0] : undefined;
    const over = running.filter((item) => item.state === 'over').length;

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Budgets" />

        <div className="bud-page">
            {budgets.length === 0 ? <>
                <h1 className="col-heading">Budgets</h1>
                <WalletEmpty label="Set a limit for your spending, and see how much of it is left." createLabel="Add a budget" onCreate={add} />
            </> : <>
                <WalletCollectionToolbar title="Budgets" description={`${plural(running.length, 'budget')} running${over ? `, ${over} over the limit` : ''}`} item="budget" onCreate={add}
                    controls={{ search, setSearch }} placeholder="Search budgets" filters={<>
                        <CollectionDropdown label="Show" prefix="Show" value={show} onChange={setShow} options={[
                            { value: 'active', label: 'Active' }, { value: 'archived', label: 'Archived' },
                        ]} />
                        <CollectionDropdown label="Period" prefix="Period" value={period} onChange={setPeriod} options={[
                            { value: 'all', label: 'Any' }, ...Object.entries(PERIOD_LABEL).map(([value, label]) => ({ value, label })),
                        ]} />
                        <CollectionDropdown label="Sort" prefix="Sort" value={sort} onChange={setSort} options={[
                            { value: 'newest', label: 'Newest' }, { value: 'used', label: 'Most used' }, { value: 'amount', label: 'Amount' }, { value: 'az', label: 'Name A–Z' },
                        ]} />
                        <div className="bud-view" role="group" aria-label="View">
                            {([['cards', 'Cards', LayoutGrid], ['list', 'List', List]] as const).map(([value, label, Icon]) =>
                                <button key={value} type="button" aria-label={label} title={label} aria-pressed={view === value} onClick={() => changeView(value)}><Icon aria-hidden="true" /></button>)}
                        </div>
                    </>} />

                {show === 'active' && counted.length > 0 && <div className="bud-summary">
                    <dl className="bud-totals">
                        <div><dt>{PERIOD_LABEL[totalOf]}<small>{plural(counted.length, 'budget')}</small></dt><dd><Money value={total} /></dd></div>
                        <div><dt>{SPENT_IN[totalOf] ?? 'Spent'}<small>{days && days.days_elapsed > 1 ? <><Money value={spent / days.days_elapsed} /> a day</> : <>Of <Money value={total} /></>}</small></dt><dd><Money value={spent} /></dd></div>
                        <div data-over={spent > total || undefined}><dt>{spent > total ? 'Over the limit' : 'Remaining'}{days && <small>{plural(days.days_left, 'day')} left</small>}</dt><dd><Money value={total - spent} sign="none" /></dd></div>
                    </dl>
                    <div className="bud-summary-bar">
                        <ProgressBar value={used} label="Used of these budgets together" text={`${Math.round(used)}% used`} tone={spent > total ? 'bad' : used >= 80 ? 'warn' : 'good'}
                            mark={days && days.total_days > 1 ? (days.days_elapsed / days.total_days) * 100 : undefined} markTitle={days && `Day ${days.days_elapsed} of ${days.total_days}`} />
                        <b>{Math.round(used)}% used</b>
                    </div>
                </div>}

                {groups.length === 0 && <WalletEmpty label={show === 'archived' && !archived.length ? 'Budgets you close show up here.' : 'No budgets match these filters.'} />}
                {groups.map(({ title, items }) => <section key={title} className="bud-group">
                    <h2>{title} <span>{items.length}</span></h2>
                    <div className={view === 'list' ? 'bud-list' : 'col-grid'}>
                        {items.map((budget) => <BudgetCard key={budget.id} budget={budget} row={view === 'list'} onAction={(action) => setOpen({ budget, action })} />)}
                    </div>
                </section>)}
            </>}
        </div>

        {open && <BudgetAction {...open} onClose={() => setOpen(null)} />}
    </AppLayout>;
}
