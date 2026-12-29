import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money, shortAmount } from '../Dashboard/format';
import type { Entry, Goal } from './goals';

/** What was saved over time, up to today. */
export default function HistoryChart({ goal, entries }: { goal: Goal; entries: Entry[] }) {
    const days = new Map<string, number>();
    for (const { date, amount } of [...entries].reverse()) days.set(date, (days.get(date) ?? 0) + amount);
    let saved = 0;
    const points = [...days].map(([date, change]) => ({ time: dayjs(date).valueOf(), date, change, saved: (saved += change) }));
    // One day is a point, not a line.
    const now = dayjs().format('YYYY-MM-DD');
    if (points[points.length - 1].date !== now) points.push({ time: dayjs(now).valueOf(), date: now, change: 0, saved });
    if (points.length < 2) return null;
    const long = dayjs(now).diff(points[0].date, 'day') > 400;

    return <div className="goal-chart">
        {goal.target !== null && <p className="bud-legend"><i aria-hidden="true" />Target: <Money value={goal.target} /></p>}
        <div className="account-canvas">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={points} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                    <XAxis dataKey="time" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={(time: number) => (long ? dayjs(time).format('MMM YY') : formatDate(time, false))} tickLine={false} axisLine={false} minTickGap={36} height={24} />
                    <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={46} domain={[0, (max: number) => Math.max(max, goal.target ?? 0)]} />
                    {goal.target !== null && <ReferenceLine y={goal.target} stroke="var(--dash-muted)" strokeDasharray="4 4" />}
                    <Tooltip cursor={{ stroke: 'var(--dash-muted)' }} content={({ active, payload }) => {
                        const point = payload?.[0]?.payload as (typeof points)[number] | undefined;
                        return active && point ? <div className="dash-tooltip"><p>{formatDate(point.date)}</p><dl>
                            {point.change !== 0 && <><dt>{point.change < 0 ? 'Taken out' : 'Added'}</dt><dd><Money value={point.change} sign="none" /></dd></>}
                            <dt>Saved</dt><dd><Money value={point.saved} /></dd>
                        </dl></div> : null;
                    }} />
                    <Area dataKey="saved" type="stepAfter" stroke="var(--dash-in)" strokeWidth={2} fill="var(--dash-in)" fillOpacity={0.12} dot={false} activeDot={{ r: 4 }} animationDuration={350} />
                </AreaChart>
            </ResponsiveContainer>
        </div>
    </div>;
}
