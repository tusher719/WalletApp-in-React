import dayjs from 'dayjs';
import { useState } from 'react';
import { Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money, shortAmount } from '../Dashboard/format';
import type { Slice } from './BreakdownPanel';
import { isRunning, type Budget } from './budgets';

export interface Point { date: string; label: string; amount: number }

/** Spending per day, or per month for a yearly budget. "Total" shows how it adds up to the limit. */
export default function SpendingChart({ budget, points, top }: { budget: Budget; points: Point[]; top?: Slice }) {
    const [view, setView] = useState<'each' | 'total'>('each');
    const monthly = budget.period === 'yearly';
    const unit = monthly ? 'month' : 'day';
    const share = budget.amount / (points.length || 1);
    const sameMonth = points.length > 0 && points[0].date.slice(0, 7) === points[points.length - 1].date.slice(0, 7);
    const passed = points.filter((point) => !dayjs(point.date).isAfter(dayjs()));
    let sum = 0;
    const data = points.map((point, index) => ({ ...point, sum: (sum += point.amount), total: index < passed.length ? sum : null }));
    // From the total of today in a straight line to the forecast.
    const left = points.length - passed.length;
    const last = data[passed.length - 1];
    const expected = budget.forecast !== null && left > 0 && !monthly
        ? data.map((point, index) => ({ ...point, expected: index >= passed.length - 1 ? last.sum + ((budget.forecast! - last.sum) * (index - passed.length + 1)) / left : null })) : data;

    if (!sum) return <p className="dash-empty">Nothing spent in this period{isRunning(budget) && ' yet'}.</p>;

    const highest = points.reduce((best, point) => (point.amount > best.amount ? point : best));
    const empty = passed.filter((point) => !point.amount).length;
    const crossed = data.find((point) => point.sum > budget.amount);
    const day = (date: string) => dayjs(date).format(monthly ? 'MMMM' : 'D MMM');
    const facts = [
        { label: `Highest ${unit}`, name: day(highest.date), value: <Money value={highest.amount} /> },
        ...(top ? [{ label: 'Most spent on', name: top.name, value: <Money value={top.amount} /> }] : []),
        { label: `${monthly ? 'Months' : 'Days'} without spending`, name: String(empty), value: `of ${passed.length}` },
        ...(budget.forecast !== null ? [{ label: 'Expected at the end', name: 'At this pace', value: <Money value={budget.forecast} /> }] : []),
        ...(crossed ? [{ label: 'Limit passed', name: monthly ? 'In' : 'On', value: day(crossed.date) }] : []),
    ];

    const tooltip = ({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload: (typeof data)[number] }> }) => {
        const point = payload?.[0]?.payload;
        if (!active || !point || point.total === null) return null;
        const left = budget.amount - point.total;
        return <div className="dash-tooltip">
            <p>{dayjs(point.date).format(monthly ? 'MMMM YYYY' : 'ddd, D MMM YYYY')}</p>
            <dl>
                <dt>Spent</dt><dd><Money value={point.amount} /></dd>
                <dt>Spent so far</dt><dd><Money value={point.total} /></dd>
                <dt>{left < 0 ? 'Over' : 'Left'}</dt><dd className={left < 0 ? 'is-bad' : 'is-good'}><Money value={left} sign="none" /></dd>
            </dl>
        </div>;
    };

    const total = view === 'total';
    const color = total && crossed ? 'var(--dash-out)' : 'var(--dash-in)';
    return <div className="bud-chart">
        <div>
            <div className="bud-chart-head">
                {points.length > 1 && <div className="dash-switch" role="group" aria-label="What the chart shows">
                    <button type="button" aria-pressed={!total} onClick={() => setView('each')}>By {unit}</button>
                    <button type="button" aria-pressed={total} onClick={() => setView('total')}>Total so far</button>
                </div>}
                <span className="bud-legend"><i aria-hidden="true" />{total || points.length === 1 ? 'Budget' : `Budget per ${unit}`}: <Money value={total ? budget.amount : share} /></span>
            </div>
            <div className="account-canvas">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={total ? expected : data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }} barCategoryGap="22%">
                        <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                        <XAxis dataKey="date" tickFormatter={(date: string) => dayjs(date).format(monthly ? 'MMM' : sameMonth ? 'D' : 'D MMM')} tickLine={false} axisLine={false} interval="equidistantPreserveStart" minTickGap={8} height={24} />
                        <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={46} tickCount={4} domain={[0, (max: number) => Math.max(max, total ? budget.amount : 0)]} />
                        <Tooltip content={tooltip} cursor={{ fill: 'var(--dash-hover)', stroke: 'var(--dash-line)' }} />
                        {total
                            ? [<Line key="total" type="stepAfter" dataKey="total" stroke={color} strokeWidth={2.5} dot={false} animationDuration={350} />,
                                <Line key="expected" type="linear" dataKey="expected" stroke="var(--dash-muted)" strokeWidth={2} strokeDasharray="2 5" strokeLinecap="round" dot={false} activeDot={false} isAnimationActive={false} />]
                            : <Bar key="each" dataKey="amount" maxBarSize={26} radius={3} animationDuration={350}>
                                {data.map((point) => <Cell key={point.date} fill={point.amount > share ? 'var(--dash-out)' : 'var(--dash-in)'} />)}
                            </Bar>}
                        <ReferenceLine y={total ? budget.amount : share} stroke="var(--dash-muted)" strokeDasharray="4 4" />
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
        <dl className="bud-facts">
            {facts.map(({ label, name, value }) => <div key={label}><dt>{label}</dt><dd><span>{name}</span><span>{value}</span></dd></div>)}
        </dl>
    </div>;
}
