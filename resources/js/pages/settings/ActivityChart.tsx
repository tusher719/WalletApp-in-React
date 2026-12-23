import { formatDate, preferences, startOfWeek } from '@/lib/preferences';
import dayjs from 'dayjs';
import { useEffect, useMemo, useRef, useState } from 'react';
import { plural } from '../wallets/WalletCollection';

export interface Activity {
    /** Records added on each day, days without any are left out. */
    days: Record<string, number>;
    total: number;
    active_days: number;
    current_streak: number;
    longest_streak: number;
}

const WEEKS = 53;
const level = (count: number) => (count === 0 ? 0 : count === 1 ? 1 : count <= 3 ? 2 : count <= 6 ? 3 : 4);

export default function ActivityChart({ activity }: { activity: Activity }) {
    const scroller = useRef<HTMLDivElement>(null);
    const [picked, setPicked] = useState<string>();
    const weekStart = preferences().week_start;
    const weeks = useMemo(() => {
        const first = startOfWeek(dayjs(), weekStart).subtract(WEEKS - 1, 'week');
        const today = dayjs();
        return Array.from({ length: WEEKS }, (_, week) =>
            Array.from({ length: 7 }, (_, day) => first.add(week * 7 + day, 'day')).filter((day) => !day.isAfter(today, 'day')),
        );
    }, [weekStart]);

    // On a narrow screen the newest weeks come first into view.
    useEffect(() => {
        if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth;
    }, []);

    const pick = (target: EventTarget) => target instanceof HTMLElement && target.dataset.day && setPicked(target.dataset.day);
    const count = picked ? (activity.days[picked] ?? 0) : 0;

    return (
        <section className="settings-card activity">
            <header className="settings-head">
                <h2>Your year</h2>
                <p>{picked ? `${count === 0 ? 'No records' : plural(count, 'record')} added on ${formatDate(picked)}` : 'Records added on each day'}</p>
            </header>
            <div className="activity-body">
                <dl>
                    <div><dt>Records added</dt><dd>{activity.total.toLocaleString()}</dd></div>
                    <div><dt>Active days</dt><dd>{activity.active_days}</dd></div>
                    <div><dt>Days in a row now</dt><dd>{activity.current_streak}</dd></div>
                    <div><dt>Longest run</dt><dd>{activity.longest_streak}</dd></div>
                </dl>
                <div className="activity-chart">
                    <div className="activity-scroll" ref={scroller} tabIndex={0} role="img"
                        aria-label={`${plural(activity.total, 'record')} added on ${plural(activity.active_days, 'day')} in the last year`}
                        onMouseOver={(event) => pick(event.target)} onClick={(event) => pick(event.target)} onMouseLeave={() => setPicked(undefined)}>
                        <div className="activity-grid">
                            {weeks.map((days, index) => {
                                // Named in the first week that has the 1st of a month in it.
                                const start = days.find((day) => day.date() === 1);
                                return (
                                    <div key={index}>
                                        <small>{start?.format('MMM')}</small>
                                        {days.map((day) => {
                                            const key = day.format('YYYY-MM-DD');
                                            return <i key={key} data-day={key} data-level={level(activity.days[key] ?? 0)} data-picked={picked === key || undefined} />;
                                        })}
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                    <p className="activity-legend" aria-hidden="true">
                        Fewer {[0, 1, 2, 3, 4].map((step) => <i key={step} data-level={step} />)} More
                    </p>
                </div>
            </div>
        </section>
    );
}
