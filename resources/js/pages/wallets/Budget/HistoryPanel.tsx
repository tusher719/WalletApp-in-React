import { formatDate } from '@/lib/preferences';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import type { CSSProperties } from 'react';
import { Money, shortAmount } from '../Dashboard/format';
import { plural } from '../WalletCollection';
import { periodUrl, type Budget, type History } from './budgets';

const UNIT: Record<string, string> = { daily: 'day', weekly: 'week', monthly: 'month', yearly: 'year' };

/** This period beside the ones before it. Each bar opens its period. */
export default function HistoryPanel({ budget, periods }: { budget: Budget; periods: History['periods'] }) {
    const unit = UNIT[budget.period] ?? 'period';
    const today = dayjs().format('YYYY-MM-DD');
    const highest = Math.max(budget.amount, ...periods.map(({ spent }) => spent));
    // A period that still runs would pull the average down.
    const done = periods.filter(({ end }) => end < today);
    const average = done.reduce((sum, { spent }) => sum + spent, 0) / (done.length || 1);
    const over = done.filter(({ spent }) => spent > budget.amount).length;
    const name = (start: string) => {
        const day = dayjs(start);
        if (budget.period === 'yearly') return day.format('YYYY');
        return budget.period === 'monthly' ? day.format(day.isSame(dayjs(), 'year') ? 'MMM' : 'MMM YY') : formatDate(day, false);
    };

    return <section className="dash-panel bud-history">
        <header className="dash-head">
            <h2>Last {plural(periods.length, unit)}</h2>
            <span className="bud-legend"><i aria-hidden="true" />Limit today: <Money value={budget.amount} /></span>
        </header>
        <ul style={{ '--limit': budget.amount / highest } as CSSProperties}>
            {periods.map(({ start, end, spent }) => <li key={start}>
                <Link href={periodUrl(budget, start, end)} preserveScroll preserveState aria-current={start === budget.current_period_start || undefined} data-over={spent > budget.amount || undefined}
                    aria-label={`${name(start)}, spent ৳${spent.toLocaleString('en-BD')}`} title={`${name(start)}: ৳${spent.toLocaleString('en-BD')}`}>
                    <span><i style={{ height: `${(spent / highest) * 100}%` }}><b>{shortAmount(spent)}</b></i></span>
                    <small>{end >= today && start <= today ? `${name(start)}, now` : name(start)}</small>
                </Link>
            </li>)}
        </ul>
        {done.length > 0 && <p>On average <strong><Money value={average} /></strong> a {unit}{done.length < periods.length && ', this one left out'}. {over ? `${over} of ${plural(done.length, unit)} went over the limit of today.` : 'None went over the limit of today.'}</p>}
    </section>;
}
