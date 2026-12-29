import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money, shortAmount } from '../Dashboard/format';
import type { Entry, Goal } from './goals';

interface Point { x: number; date: string; change: number; saved: number }

/** One point for each day, up to today. */
function byDay(entries: Entry[]): Point[] {
    const days = new Map<string, number>();
    for (const { date, amount } of entries) days.set(date, (days.get(date) ?? 0) + amount);
    let saved = 0;
    const points = [...days].map(([date, change]) => ({ x: dayjs(date).valueOf(), date, change, saved: (saved += change) }));
    const now = dayjs().format('YYYY-MM-DD');
    if (points[points.length - 1].date !== now) points.push({ x: dayjs(now).valueOf(), date: now, change: 0, saved });
    return points;
}

/** One point for each entry, from zero. */
function byEntry(entries: Entry[]): Point[] {
    let saved = 0;
    return [{ x: 0, date: entries[0].date, change: 0, saved }, ...entries.map(({ date, amount }, index) => ({ x: index + 1, date, change: amount, saved: (saved += amount) }))];
}

/** What was saved over time. */
export default function HistoryChart({ goal, entries }: { goal: Goal; entries: Entry[] }) {
    const oldest = [...entries].reverse();
    const days = byDay(oldest);
    // A few days make a point or a straight line, and hide the entries within them.
    const each = days.length < 4 && entries.length >= days.length;
    const points = each ? byEntry(oldest) : days;
    const top = Math.max(goal.target ?? 0, ...points.map(({ saved }) => saved));
    const long = dayjs().diff(points[0].date, 'day') > 400;
    const signed = (value: number) => `${value < 0 ? '−' : '+'}${shortAmount(Math.abs(value))}`;
    const tick = (x: number) => (each ? (x === 0 ? 'Start' : signed(points[x]?.change ?? 0)) : long ? dayjs(x).format('MMM YY') : formatDate(x, false));

    return <div className="goal-chart">
        {goal.target !== null && <p className="bud-legend"><i aria-hidden="true" />Target: <Money value={goal.target} /></p>}
        <div className="account-canvas">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={points} margin={{ top: 8, right: 24, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                    <XAxis dataKey="x" type="number" scale={each ? 'linear' : 'time'} domain={['dataMin', 'dataMax']} ticks={each ? points.map(({ x }) => x) : undefined} tickFormatter={tick} tickLine={false} axisLine={false} minTickGap={36} height={24} />
                    <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={46} domain={[0, top === goal.target ? top : 'auto']} ticks={top === goal.target ? [0, 1, 2, 3, 4, 5].map((part) => (top * part) / 5) : undefined} />
                    {goal.target !== null && <ReferenceLine y={goal.target} stroke="var(--dash-muted)" strokeDasharray="4 4" />}
                    <Tooltip cursor={{ stroke: 'var(--dash-muted)' }} content={({ active, payload }) => {
                        const point = payload?.[0]?.payload as (typeof points)[number] | undefined;
                        return active && point ? <div className="dash-tooltip"><p>{formatDate(point.date)}</p><dl>
                            {point.change !== 0 && <><dt>{point.change < 0 ? 'Taken out' : 'Added'}</dt><dd><Money value={point.change} sign="none" /></dd></>}
                            <dt>Saved</dt><dd><Money value={point.saved} /></dd>
                        </dl></div> : null;
                    }} />
                    <Area dataKey="saved" type="monotone" stroke="var(--dash-in)" strokeWidth={2} fill="var(--dash-in)" fillOpacity={0.12} dot={points.length <= 40 && { r: 3, fill: 'var(--card)', fillOpacity: 1 }} activeDot={{ r: 4 }} animationDuration={350} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    </div>;
}
