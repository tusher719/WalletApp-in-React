import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { ChartColumn, ChevronLeft, Layers, Lock, Pencil, RotateCcw, Shapes, Tag, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/budgets.css';
import { Money } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';
import BreakdownPanel, { type Slice } from './BreakdownPanel';
import SpendingChart, { type Point } from './SpendingChart';
import TransactionList, { type Row } from './TransactionList';
import { BudgetAction, PERIOD_LABEL, Progress, StateBadge, budgetUrl, isRunning, periodDates, type Action, type Budget } from './budgets';

const TABS = [
    { key: 'overview', label: 'Overview', Icon: ChartColumn }, { key: 'categories', label: 'Categories', Icon: Shapes },
    { key: 'subcategories', label: 'Subcategories', Icon: Layers }, { key: 'tags', label: 'Tags', Icon: Tag }, { key: 'accounts', label: 'Accounts', Icon: Wallet },
] as const;
type Tab = (typeof TABS)[number]['key'];
type Breakdown = Exclude<Tab, 'overview'>;

interface Props {
    budget: Budget;
    transactions: Row[];
    dailySpending: Point[];
    breakdowns: Record<Breakdown, Slice[]>;
}

/** What the numbers mean, in one sentence. */
function summary(budget: Budget) {
    const { remaining, daily_left, days_left, state } = budget;
    if (state === 'upcoming') return 'It has not started yet.';
    if (!isRunning(budget)) return remaining < 0 ? <>It ended <strong><Money value={remaining} sign="none" /></strong> over the limit.</> : <>It ended with <strong><Money value={remaining} /></strong> left.</>;
    if (remaining < 0) return 'The limit is passed. Anything you spend now adds to it.';
    if (!daily_left) return remaining === 0 ? 'The limit is reached.' : null;
    if (days_left === 1) return <>You can spend <strong><Money value={daily_left} /></strong> today, the last day.</>;
    return <>You can spend <strong><Money value={daily_left} /></strong> a day for the {days_left} days left, today included.</>;
}

export default function Show({ budget, transactions, dailySpending, breakdowns }: Props) {
    const [tab, setTab] = useState<Tab>('overview');
    const [sliceId, setSliceId] = useState<number | null>(null);
    const [action, setAction] = useState<Action | null>(null);
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Budgets', href: '/wallet/budgets' }, { title: budget.name, href: budgetUrl(budget) }];
    const closed = budget.status === 'closed';
    const tabs = TABS.filter(({ key }) => key === 'overview' || breakdowns[key].length);
    const openTab = (key: Tab, button: HTMLElement) => {
        setTab(key);
        setSliceId(null);
        // On a phone the tabs do not all fit.
        button.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
    };

    // A chosen category, tag or account also narrows the list of transactions.
    const slice = tab === 'overview' ? undefined : breakdowns[tab].find((item) => item.id === sliceId);
    const rows = slice ? transactions.filter((row) => slice.records.includes(row.id)) : transactions;

    const difference = Math.round(budget.daily_budget - budget.daily_average);
    const stats = [
        { label: 'Budget per day', value: <Money value={budget.daily_budget} />, note: `Over ${plural(budget.total_days, 'day')}` },
        { label: 'Spent per day', value: <Money value={budget.daily_average} />, over: difference < 0,
            note: !budget.days_elapsed ? 'Not started' : difference === 0 ? 'As planned' : <><Money value={difference} sign="none" /> {difference < 0 ? 'above' : 'below'} budget</> },
        { label: 'Days passed', value: <>{budget.days_elapsed} <small>of {budget.total_days}</small></>, note: budget.days_left ? `${plural(budget.days_left, 'day')} left with today` : 'No days left' },
        { label: 'Transactions', value: transactions.length, note: transactions.length ? <><Money value={budget.spent / transactions.length} /> on average</> : 'None yet' },
    ];
    if (budget.state === 'upcoming') stats[2].note = 'Not started';

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title={budget.name} />

        <div className="dash">
            <div className="dash-panel account-card">
                <header className="account-bar">
                    <Link href="/wallet/budgets" className="account-back" aria-label="Back to budgets"><ChevronLeft aria-hidden="true" /></Link>
                    <h2>Budget Details</h2>
                    <div className="account-bar-actions">
                        {closed ? <>
                            <button type="button" className="account-button" onClick={() => setAction('reopen')}><RotateCcw aria-hidden="true" />Reopen</button>
                            <button type="button" className="account-button" data-danger onClick={() => setAction('delete')}><Trash2 aria-hidden="true" />Delete</button>
                        </> : <>
                            <Link href={`${budgetUrl(budget)}/edit`} className="account-button"><Pencil aria-hidden="true" />Edit</Link>
                            <button type="button" className="account-button" onClick={() => setAction('close')}><Lock aria-hidden="true" />Close</button>
                        </>}
                    </div>
                </header>

                <div className="account-info">
                    <ItemIcon icon={budget.icon ?? 'Wallet'} color={budget.color ?? undefined} />
                    <div className="account-name">
                        <h1>{budget.name}<StateBadge state={budget.state} /></h1>
                        <p>{PERIOD_LABEL[budget.period] ?? budget.period}, {periodDates(budget)}</p>
                    </div>
                    <p className="account-info-balance bud-left" data-state={budget.state}>
                        <small>{budget.remaining < 0 ? 'Over by' : 'Remaining'}</small>
                        <strong><Money value={budget.remaining} sign="none" /></strong>
                    </p>
                </div>

                <div className="bud-overview">
                    <p><span><strong><Money value={budget.spent} /></strong> spent of <Money value={budget.amount} /></span><span>{budget.percentage.toFixed(1)}%</span></p>
                    <Progress budget={budget} />
                    <p className="bud-advice" data-state={budget.state}><span>{summary(budget)}</span></p>
                </div>

                <dl className="bud-stats">
                    {stats.map(({ label, value, note, over }) => <div key={label} data-over={over || undefined}><dt>{label}</dt><dd>{value}</dd><dd>{note}</dd></div>)}
                </dl>

                <div className="account-tabs bud-tabs" role="tablist" aria-label="Budget details">
                    {tabs.map(({ key, label, Icon }) => <button key={key} type="button" role="tab" id={`tab-${key}`} aria-controls="budget-tab" aria-selected={tab === key} onClick={(event) => openTab(key, event.currentTarget)}>
                        <Icon aria-hidden="true" />{label}{key !== 'overview' && <span>{breakdowns[key].filter((item) => item.id).length}</span>}
                    </button>)}
                </div>
                <div role="tabpanel" id="budget-tab" aria-labelledby={`tab-${tab}`}>
                    {tab === 'overview' ? <SpendingChart budget={budget} points={dailySpending} top={breakdowns.categories[0]} />
                        : <BreakdownPanel key={tab} slices={breakdowns[tab]} total={budget.spent} overlaps={tab === 'tags'} selected={slice} onSelect={(id) => setSliceId(id === sliceId ? null : id)} />}
                </div>
            </div>

            <section className="dash-panel account-list">
                <header className="dash-head">
                    <h2>{slice ? slice.id ? `Transactions in ${slice.name}` : `Transactions with ${slice.name.toLowerCase()}` : 'Recent transactions'}</h2>
                    {slice ? <button type="button" className="account-button" onClick={() => setSliceId(null)}>Show all {transactions.length}</button>
                        : transactions.length > 0 && <span className="dash-share">{plural(transactions.length, 'transaction')} in this period</span>}
                </header>
                <TransactionList key={`${tab}-${sliceId}`} rows={rows} />
            </section>
        </div>

        {action && <BudgetAction budget={budget} action={action} onClose={() => setAction(null)} />}
    </AppLayout>;
}
