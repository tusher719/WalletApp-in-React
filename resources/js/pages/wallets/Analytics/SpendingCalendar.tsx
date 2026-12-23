import type { RecordFilters } from '@/hooks/useFilters';
import { formatDate, startOfWeek } from '@/lib/preferences';
import dayjs from 'dayjs';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import { Money, shortAmount } from '../Dashboard/format';
import RecordsDialog, { type Figure } from './RecordsDialog';
import { recordsQuery, type Report } from './analytics';

/** One month of the chosen period. Give it a new `key` when the period changes, to start at the latest month again. */
export default function SpendingCalendar({ report, filters }: { report: Report; filters: RecordFilters }) {
    const { periods: [{ from, to }], days } = report;
    const [month, setMonth] = useState(() => {
        const last = dayjs(to).isAfter(dayjs()) && !dayjs(from).isAfter(dayjs()) ? dayjs() : dayjs(to);
        return last.startOf('month');
    });

    const [figure, setFigure] = useState<Figure | null>(null);

    const first = startOfWeek(month);
    const cells = Array.from({ length: Math.ceil((month.diff(first, 'day') + month.daysInMonth()) / 7) * 7 }, (_, index) => first.add(index, 'day'));
    const inMonth = cells.filter((day) => day.isSame(month, 'month')).map((day) => ({ day, spent: days[day.format('YYYY-MM-DD')] ?? 0 }));
    const highest = inMonth.reduce((best, cell) => (cell.spent > best.spent ? cell : best));
    const total = inMonth.reduce((sum, cell) => sum + cell.spent, 0);
    const free = inMonth.filter(({ day, spent }) => !spent && !day.isAfter(dayjs(), 'day') && !day.isBefore(from, 'day') && !day.isAfter(to, 'day')).length;

    return <section className="dash-panel an-body an-calendar">
        <header className="dash-head">
            <h2>Spending calendar</h2>
            <div>
                <button type="button" onClick={() => setMonth(month.subtract(1, 'month'))} disabled={!month.isAfter(from, 'month')} aria-label="Previous month"><ChevronLeft aria-hidden="true" /></button>
                <span aria-live="polite">{month.format('MMMM YYYY')}</span>
                <button type="button" onClick={() => setMonth(month.add(1, 'month'))} disabled={!month.isBefore(to, 'month')} aria-label="Next month"><ChevronRight aria-hidden="true" /></button>
            </div>
        </header>
        <div className="an-days">
            {cells.slice(0, 7).map((day) => <small key={day.day()} aria-hidden="true">{day.format('ddd')}</small>)}
            {cells.map((day) => {
                const date = day.format('YYYY-MM-DD');
                const spent = days[date] ?? 0;
                if (!day.isSame(month, 'month')) return <span key={date} />;
                const number = <time dateTime={date}>{day.date()}</time>;
                return spent > 0
                    ? <button key={date} type="button" onClick={() => setFigure({ name: formatDate(date), type: 'expense', when: day.format('dddd'), query: recordsQuery(filters, { from: date, to: date }, 'expense'), page: true })} style={{ '--heat': `${Math.round(14 + 46 * (spent / highest.spent))}%` } as CSSProperties}
                        title={`${formatDate(date)}: ৳${spent.toLocaleString('en-BD')}`} aria-label={`${formatDate(date)}, spent ৳${spent.toLocaleString('en-BD')}`}>{number}<b>{shortAmount(spent)}</b></button>
                    : <span key={date} data-today={day.isSame(dayjs(), 'day') || undefined} data-outside={day.isBefore(from, 'day') || day.isAfter(to, 'day') || undefined}>{number}</span>;
            })}
        </div>
        <p className="an-note">{total > 0
            ? <><Money value={total} /> this month. Highest <Money value={highest.spent} /> on {formatDate(highest.day, false)}. {free} {free === 1 ? 'day' : 'days'} without spending.</>
            : 'No spending in this month.'}</p>
        {figure && <RecordsDialog figure={figure} onClose={() => setFigure(null)} />}
    </section>;
}
