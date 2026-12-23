import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { Area, AreaChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money, shortAmount } from '../Dashboard/format';
import type { Report } from './analytics';

export default function BalancePanel({ balance, chosenAccounts }: { balance: NonNullable<Report['balance']>; chosenAccounts: number }) {
    const { opening, points } = balance;
    const last = points[points.length - 1];
    const change = last.balance - opening;
    const lowest = points.reduce((low, point) => (point.balance < low.balance ? point : low));
    const highest = points.reduce((high, point) => (point.balance > high.balance ? point : high));
    const days = dayjs(last.date).diff(points[0].date, 'day');

    return <section className="dash-panel an-body">
        <header className="an-balance">
            <div>
                <h2>Balance</h2>
                <p>{chosenAccounts ? `${chosenAccounts} chosen ${chosenAccounts === 1 ? 'account' : 'accounts'}` : 'All active accounts'}, other filters do not change it</p>
            </div>
            <dl>
                <div><dt>{formatDate(last.date)}</dt><dd><Money value={last.balance} /></dd></div>
                <div><dt>Change</dt><dd className={change ? (change > 0 ? 'is-good' : 'is-bad') : undefined}><Money value={change} sign={change > 0 ? '+' : 'auto'} /></dd></div>
                <div><dt>Lowest, {formatDate(lowest.date, false)}</dt><dd><Money value={lowest.balance} /></dd></div>
                <div><dt>Highest, {formatDate(highest.date, false)}</dt><dd><Money value={highest.balance} /></dd></div>
            </dl>
        </header>
        {points.length > 1 && <div className="an-canvas">
            <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={points} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                    <XAxis dataKey="date" tickFormatter={(date: string) => (days > 400 ? dayjs(date).format('MMM YY') : formatDate(date, false))} tickLine={false} axisLine={false} minTickGap={36} height={24} />
                    <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={46} />
                    {lowest.balance < 0 && <ReferenceLine y={0} stroke="var(--dash-muted)" />}
                    <Tooltip cursor={{ stroke: 'var(--dash-muted)' }} content={({ active, payload }) => {
                        const point = payload?.[0]?.payload as (typeof points)[number] | undefined;
                        return active && point ? <div className="dash-tooltip"><p>{formatDate(point.date)}</p><dl><dt>Balance</dt><dd><Money value={point.balance} /></dd></dl></div> : null;
                    }} />
                    {/* Steps, because a balance stays as it is until the next transaction. */}
                    <Area dataKey="balance" type="stepAfter" stroke="var(--dash-in)" strokeWidth={2} fill="var(--dash-in)" fillOpacity={0.12} dot={false} activeDot={{ r: 4 }} animationDuration={350} />
                </AreaChart>
            </ResponsiveContainer>
        </div>}
    </section>;
}
