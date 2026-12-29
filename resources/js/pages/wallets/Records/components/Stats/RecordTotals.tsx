import { Money } from '../../../Dashboard/format';
import type { Sums, Totals } from '../../types';

function TotalCard({ title, note, sums }: { title: string; note: React.ReactNode; sums: Sums }) {
    const net = sums.income - sums.expense;
    return <section className="dash-panel rec-total">
        <header>
            <h2>{title}</h2>
            <p className={net < 0 ? 'is-bad' : undefined}><span>Net</span> <Money value={net} /></p>
        </header>
        <p className="rec-total-note">{note}</p>
        <span className="rec-split" aria-hidden="true">
            {sums.income > 0 && <i style={{ flexGrow: sums.income }} />}
            {sums.expense > 0 && <i data-out style={{ flexGrow: sums.expense }} />}
        </span>
        <dl>
            <div><dt>Income</dt><dd className="is-good"><Money value={sums.income} /></dd></div>
            <div><dt>Expense</dt><dd className="is-bad"><Money value={sums.expense} /></dd></div>
        </dl>
    </section>;
}

/** Totals of every record that matches the filters, on all pages. */
export default function RecordTotals({ totals }: { totals: Totals }) {
    const { completed, pending, cancelled } = totals;
    const waiting = pending.income + pending.expense;
    const stopped = cancelled.income + cancelled.expense;
    const all = {
        income: completed.income + pending.income + cancelled.income,
        expense: completed.expense + pending.expense + cancelled.expense,
    };

    return <div className="rec-totals">
        <TotalCard title="Completed" note="Counted in your balance" sums={completed} />
        <TotalCard title="All statuses" sums={all} note={waiting || stopped ? <>
            {waiting > 0 && <>Pending <Money value={waiting} /></>}
            {waiting > 0 && stopped > 0 && ', '}
            {stopped > 0 && <>Cancelled <Money value={stopped} /></>}
        </> : 'Nothing pending or cancelled'} />
    </div>;
}
