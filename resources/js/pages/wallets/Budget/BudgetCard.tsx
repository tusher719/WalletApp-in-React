import { Link } from '@inertiajs/react';
import { Pencil, RotateCcw, Trash2 } from 'lucide-react';
import { Money } from '../Dashboard/format';
import { ItemIcon } from '../WalletCollection';
import { Left, PERIOD_LABEL, Progress, StateBadge, budgetUrl, periodDates, type Action, type Budget } from './budgets';

/** The name opens the details, and its click area covers the whole card. `row` is the list view. */
export default function BudgetCard({ budget, row, onAction }: { budget: Budget; row: boolean; onAction: (action: Action) => void }) {
    const { name, daily_left, days_left, period } = budget;
    return <article className="col-item bud-card" data-row={row || undefined} data-retired={budget.status !== 'active' || undefined}>
        <div className="col-item-main">
            <ItemIcon icon={budget.icon ?? 'Wallet'} color={budget.color ?? undefined} />
            <div className="col-item-text">
                <h3><Link href={budgetUrl(budget)} title={name}>{name}</Link></h3>
                <p>{PERIOD_LABEL[period] ?? period}, {periodDates(budget)}</p>
            </div>
            <div className="col-item-actions">
                {budget.status === 'closed'
                    ? <button type="button" aria-label={`Reopen ${name}`} title="Reopen" onClick={() => onAction('reopen')}><RotateCcw aria-hidden="true" /></button>
                    : <Link href={`${budgetUrl(budget)}/edit`} aria-label={`Edit ${name}`} title="Edit"><Pencil aria-hidden="true" /></Link>}
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={() => onAction('delete')}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>

        <div className="bud-usage">
            <p><span><strong><Money value={budget.spent} /></strong> of <Money value={budget.amount} /></span><span>{Math.round(budget.percentage)}%</span></p>
            <Progress budget={budget} />
            <p><StateBadge state={budget.state} /><span className="bud-left" data-state={budget.state}><Left value={budget.remaining} /></span></p>
        </div>

        {!row && <dl className="bud-rows">
            <div><dt>Categories</dt><dd>{budget.categories.join(', ') || 'All'}</dd></div>
            <div><dt>Accounts</dt><dd>{budget.accounts.join(', ') || 'All'}</dd></div>
            {budget.tags.length > 0 && <div><dt>Tags</dt><dd>{budget.tags.join(', ')}</dd></div>}
            {!!daily_left && days_left > 1 && <div><dt>You can spend</dt><dd><Money value={daily_left} /> a day</dd></div>}
        </dl>}
    </article>;
}
