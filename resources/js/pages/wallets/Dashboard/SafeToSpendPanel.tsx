import ProgressBar from '@/components/ui/progress';
import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Money } from './format';

export interface SafeToSpend {
    income: number;
    available: number;
    /** Recurring expenses that still come this month. */
    bills: number;
    /** Put into goals this month; below zero when more came out. */
    saved: number;
    limited_by_balance: boolean;
    per_day: number;
    spent_today: number;
    average: number;
    projected: number;
    days_left: number;
    month_end: string;
}

export default function SafeToSpendPanel({ data }: { data: SafeToSpend }) {
    const end = dayjs(data.month_end);
    const leftToday = data.per_day - data.spent_today;
    const used = data.per_day > 0 ? Math.min(100, (data.spent_today / data.per_day) * 100) : data.spent_today > 0 ? 100 : 0;

    let note = <>{data.days_left === 1 ? `Last day of ${end.format('MMMM')}` : `${data.days_left} days left in ${end.format('MMMM')}`}</>;
    if (data.income === 0) note = <>No income added for {end.format('MMMM')} yet</>;
    else if (data.available < 0 && !data.limited_by_balance)
        note = (
            <>
                {data.saved > 0 ? 'Spending and savings are' : data.bills > 0 ? 'Spending and bills are' : 'Spent'} <Money value={data.available} sign="none" /> more than this month's income
            </>
        );
    else if (data.limited_by_balance) note = <>{`Limited by your balance · ${data.days_left} ${data.days_left === 1 ? 'day' : 'days'} left`}</>;

    return (
        <section className="dash-panel dash-safe" aria-labelledby="dash-safe-title">
            <div>
                <div className="dash-safe-row">
                    <h2 id="dash-safe-title">Safe to spend</h2>
                    <p className="dash-safe-main">
                        <Money value={data.per_day} /> <span>a day</span>
                    </p>
                </div>
                <div className="dash-safe-note">
                    <small>{note}</small>
                    {data.saved > 0 && (
                        <small>
                            <Money value={data.saved} /> put in savings
                        </small>
                    )}
                    {data.bills > 0 && (
                        <small>
                            <Money value={data.bills} /> kept for bills
                        </small>
                    )}
                </div>
            </div>

            <div>
                <div className="dash-safe-row">
                    <h3>Today</h3>
                    <p className={leftToday < 0 ? 'is-bad' : undefined}>
                        <Money value={leftToday} sign="none" /> {leftToday < 0 ? 'over' : 'left'}
                    </p>
                </div>
                <div className="dash-safe-note">
                    <small>
                        <Money value={data.spent_today} /> spent today
                    </small>
                    <ProgressBar value={used} tone={leftToday < 0 ? 'bad' : 'good'} />
                </div>
            </div>

            <div>
                <div className="dash-safe-row">
                    <h3>Expected on {formatDate(end, false)}</h3>
                    <p className={data.projected < 0 ? 'is-bad' : undefined}>
                        <Money value={data.projected} sign="none" /> {data.projected < 0 ? 'short' : 'left'}
                    </p>
                </div>
                <div className="dash-safe-note">
                    <small>
                        Averaging <Money value={data.average} /> a day
                    </small>
                </div>
            </div>
        </section>
    );
}
