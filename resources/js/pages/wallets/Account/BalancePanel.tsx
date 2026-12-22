import dayjs from 'dayjs';
import { useState } from 'react';
import { Bar, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Change, shortAmount } from '../Dashboard/format';
import { AccountMoney, type Account } from './accounts';

export interface Point { date: string; in: number; out: number; balance: number | null }
export interface Totals { in: number; out: number }

type Metric = 'balance' | 'in' | 'out';

const names: Record<Metric, string> = { balance: 'Balance', in: 'Money in', out: 'Money out' };
const isMonth = (date: string) => date.length === 7;

export default function BalancePanel({ account, points, totals, before }: { account: Account; points: Point[]; totals: Totals; before: Totals }) {
    const [metric, setMetric] = useState<Metric>('balance');
    const { currency } = account;
    const monthly = points.length > 0 && isMonth(points[0].date);
    const sameMonth = points.length > 0 && points[0].date.slice(0, 7) === points[points.length - 1].date.slice(0, 7);
    const change = Math.round((totals.in - totals.out) * 100) / 100;

    const compare = (key: 'in' | 'out') => (before[key]
        ? <Change value={((totals[key] - before[key]) / before[key]) * 100} goodWhenUp={key === 'in'} />
        : 'None last period');

    const metrics = [
        // The balance itself stands above the tabs; here is how it changed.
        { key: 'balance' as const, value: change, note: 'In this period' },
        { key: 'in' as const, value: totals.in, note: compare('in') },
        { key: 'out' as const, value: totals.out, note: compare('out') },
    ];
    const hasData = points.some((point) => (metric === 'balance' ? point.balance !== null : point[metric] > 0));

    const tooltip = ({ active, payload }: { active?: boolean; payload?: ReadonlyArray<{ payload: Point }> }) => {
        const point = payload?.[0]?.payload;
        if (!active || !point) return null;
        const rows = [['Balance', point.balance], ['Money in', point.in], ['Money out', point.out]] as const;
        return <div className="dash-tooltip">
            <p>{dayjs(point.date).format(isMonth(point.date) ? 'MMMM YYYY' : 'D MMM YYYY')}</p>
            <dl>{rows.map(([label, value]) => value !== null && <div key={label} className="contents">
                <dt>{label}</dt><dd><AccountMoney value={value} currency={currency} /></dd>
            </div>)}</dl>
        </div>;
    };

    return <section className="dash-flow" aria-label="Balance, money in and money out">
        <div className="dash-flow-metrics" role="group" aria-label="Choose what the chart shows">
            {metrics.map(({ key, value, note }) => <button key={key} type="button" aria-pressed={metric === key} data-view={key === 'out' ? 'expense' : key} onClick={() => setMetric(key)}>
                <span className="dash-flow-label">{key === 'balance' ? 'Net change' : names[key]}</span>
                <span className="dash-flow-value">{key === 'balance' && value > 0 && '+'}<AccountMoney value={value} currency={currency} /></span>
                <span className="dash-change">{note}</span>
            </button>)}
        </div>
        <div className="dash-flow-chart">
            {hasData ? <>
                <p className="dash-flow-note">{names[metric]} by {monthly ? 'month' : 'day'}</p>
                <div className="account-canvas">
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={points} margin={{ top: 8, right: 16, left: 0, bottom: 0 }} barCategoryGap="22%">
                            <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                            <XAxis dataKey="date" tickFormatter={(date: string) => dayjs(date).format(monthly ? (points.length > 12 ? 'MMM YY' : 'MMM') : sameMonth ? 'D' : 'D MMM')}
                                tickLine={false} axisLine={false} minTickGap={18} height={24} />
                            <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={46} tickCount={4} />
                            <Tooltip content={tooltip} cursor={{ fill: 'var(--dash-hover)', stroke: 'var(--dash-line)' }} />
                            <ReferenceLine y={0} stroke="var(--dash-line)" />
                            {metric === 'balance'
                                ? <Line key="balance" dataKey="balance" stroke="var(--dash-in)" strokeWidth={2.5} strokeLinecap="round" dot={points.length <= 14 ? { r: 3, fill: 'var(--dash-in)' } : false} animationDuration={350} />
                                : <Bar key={metric} dataKey={metric} fill={metric === 'in' ? 'var(--dash-in)' : 'var(--dash-out)'} maxBarSize={26} radius={3} animationDuration={350} />}
                        </ComposedChart>
                    </ResponsiveContainer>
                </div>
            </> : <p className="dash-empty">No {names[metric].toLowerCase()} in this period.</p>}
        </div>
    </section>;
}
