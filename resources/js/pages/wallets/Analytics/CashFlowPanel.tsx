import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { formatDate, formatRange } from '@/lib/preferences';
import dayjs from 'dayjs';
import { ChartArea, ChartColumn, ChartColumnStacked, ChartLine, ChevronDown, Scale, TrendingUp } from 'lucide-react';
import { useState } from 'react';
import { Area, Bar, CartesianGrid, Cell, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money, shortAmount } from '../Dashboard/format';
import { Versus, isRunning, periodName, type FlowPoint, type Report } from './analytics';

const CHARTS = {
    area: { name: 'Area', icon: ChartArea },
    columns: { name: 'Columns', icon: ChartColumn },
    updown: { name: 'Up and down', icon: ChartColumnStacked },
    lines: { name: 'Lines', icon: ChartLine },
    total: { name: 'Running total', icon: TrendingUp },
    net: { name: 'Net only', icon: Scale },
};
type ChartType = keyof typeof CHARTS;

const CHART_KEY = 'analytics_cash_flow_chart';
const isChart = (value: string | null): value is ChartType => value !== null && Object.hasOwn(CHARTS, value);

/** `earned` and `spent` are what a line shows: nothing for days still to come, so that it stops at today. */
type ChartPoint = FlowPoint & { out: number; net: number | null; earned: number | null; spent: number | null };

function pointName({ from, to }: FlowPoint, unit: Report['flow']['unit']) {
    if (unit === 'month') return dayjs(from).format('MMMM YYYY');
    return unit === 'day' ? formatDate(from) : formatRange(from, to);
}

export default function CashFlowPanel({ report }: { report: Report }) {
    const { summary: [now, before], periods, flow: { unit, points } } = report;
    const net = (sum: { income: number; expense: number }) => sum.income - sum.expense;
    const metrics = [
        { label: 'Income', of: (sum: typeof now) => sum.income, goodWhenUp: true },
        { label: 'Expenses', of: (sum: typeof now) => sum.expense, goodWhenUp: false },
        { label: 'Net savings', of: net, goodWhenUp: true },
    ];
    const [chart, setChart] = useState<ChartType>(() => {
        const saved = typeof window === 'undefined' ? null : localStorage.getItem(CHART_KEY);
        return isChart(saved) ? saved : 'area';
    });
    const changeChart = (next: string) => {
        if (!isChart(next)) return;
        setChart(next);
        localStorage.setItem(CHART_KEY, next);
    };
    const ChartIcon = CHARTS[chart].icon;

    // Transactions can be dated ahead, so the lines end at today or at the last amount after it.
    const lastPoint = points.findLastIndex((point) => point.income > 0 || point.expense > 0 || !dayjs(point.from).isAfter(dayjs()));
    const sums = { income: 0, expense: 0 };
    const data: ChartPoint[] = points.map((point, index) => {
        sums.income += point.income;
        sums.expense += point.expense;
        const { income, expense } = chart === 'total' ? sums : point;
        const reached = index <= lastPoint;
        return { ...point, income, expense, out: -expense, net: reached ? income - expense : null, earned: reached ? income : null, spent: reached ? expense : null };
    });
    const dots = (fill: string) => (points.length <= 14 ? { r: 3, fill, stroke: fill, fillOpacity: 1 } : false);
    const oneMonth = points.length > 0 && points[0].from.slice(0, 7) === points[points.length - 1].to.slice(0, 7);
    const tick = (date: string) => (unit === 'month' ? dayjs(date).format(points.length > 12 ? 'MMM YY' : 'MMM') : oneMonth ? dayjs(date).format('D') : formatDate(date, false));

    return <section className="dash-panel an-flow" aria-label="Cash flow">
        <dl className="an-metrics">
            {metrics.map(({ label, of, goodWhenUp }) => <div key={label}>
                <dt>{label}</dt>
                <dd><Money value={of(now)} /></dd>
                {before && <dd><Versus value={of(now)} before={of(before)} goodWhenUp={goodWhenUp} /></dd>}
            </div>)}
            <div>
                <dt>Saved</dt>
                <dd>{now.income > 0 ? `${net(now) < 0 ? '−' : ''}${Math.abs(Math.round((net(now) / now.income) * 100))}%` : '–'}</dd>
                <dd><small>{now.income > 0 ? 'of your income' : 'No income'}</small></dd>
            </div>
        </dl>
        <div className="an-body">
            <header className="an-legend">
                <h2>Cash flow by {unit}</h2>
                {before && <p>Compared with {periodName(periods[1])}{isRunning(periods[0]) && '. This period is not over yet.'}</p>}
                <div className="an-tools">
                    <ul aria-hidden="true">
                        {chart === 'net' ? <><li data-key="in">Saved</li><li data-key="out">Overspent</li></> : <><li data-key="in">Income</li><li data-key="out">Expenses</li></>}
                        {chart === 'updown' && unit === 'month' && <li data-key="net">Net</li>}
                    </ul>
                    <DropdownMenu modal={false}>
                        <DropdownMenuTrigger className="rec-button an-chart-type" aria-label={`Chart type, ${CHARTS[chart].name}`}>
                            <ChartIcon aria-hidden="true" />{CHARTS[chart].name}<ChevronDown aria-hidden="true" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuRadioGroup value={chart} onValueChange={changeChart}>
                                {Object.entries(CHARTS).map(([key, { name, icon: Icon }]) => <DropdownMenuRadioItem key={key} value={key}><Icon aria-hidden="true" />{name}</DropdownMenuRadioItem>)}
                            </DropdownMenuRadioGroup>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </header>
            <div className="an-canvas">
                <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart key={chart} data={data} stackOffset="sign" margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap="24%" barGap={2}>
                        <defs>
                            {['in', 'out'].map((key) => <linearGradient key={key} id={`an-fill-${key}`} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0" stopColor={`var(--dash-${key})`} stopOpacity={0.42} />
                                <stop offset="1" stopColor={`var(--dash-${key})`} stopOpacity={0.03} />
                            </linearGradient>)}
                        </defs>
                        <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                        <XAxis dataKey="from" tickFormatter={tick} tickLine={false} axisLine={false} minTickGap={14} height={24} />
                        <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={46} />
                        <Tooltip cursor={chart === 'area' || chart === 'lines' || chart === 'total' ? { stroke: 'var(--dash-muted)' } : { fill: 'var(--dash-hover)' }} content={({ active, payload }) => {
                            const point = payload?.[0]?.payload as ChartPoint | undefined;
                            return active && point ? <div className="dash-tooltip">
                                <p>{chart === 'total' && 'Up to '}{chart === 'total' ? formatDate(point.to) : pointName(point, unit)}</p>
                                <dl>
                                    <dt>Income</dt><dd><Money value={point.income} /></dd>
                                    <dt>Expenses</dt><dd><Money value={point.expense} /></dd>
                                    <dt>Net</dt><dd><Money value={net(point)} /></dd>
                                </dl>
                            </div> : null;
                        }} />
                        {chart === 'updown' && <>
                            <Bar dataKey="income" stackId="flow" fill="var(--dash-in)" maxBarSize={24} radius={[4, 4, 0, 0]} animationDuration={350} />
                            <Bar dataKey="out" stackId="flow" fill="var(--dash-out)" maxBarSize={24} radius={[4, 4, 0, 0]} animationDuration={350} />
                        </>}
                        {chart === 'columns' && <>
                            <Bar dataKey="income" fill="var(--dash-in)" maxBarSize={24} radius={[4, 4, 0, 0]} animationDuration={350} />
                            <Bar dataKey="expense" fill="var(--dash-out)" maxBarSize={24} radius={[4, 4, 0, 0]} animationDuration={350} />
                        </>}
                        {chart === 'net' && <Bar dataKey="net" maxBarSize={32} radius={[4, 4, 0, 0]} animationDuration={350}>
                            {data.map((point) => <Cell key={point.from} fill={(point.net ?? 0) < 0 ? 'var(--dash-out)' : 'var(--dash-in)'} />)}
                        </Bar>}
                        {(chart === 'area' || chart === 'total') && <>
                            <Area dataKey="earned" type="monotone" stroke="var(--dash-in)" strokeWidth={2} fill="url(#an-fill-in)" dot={chart === 'area' && dots('var(--dash-in)')} activeDot={{ r: 5 }} animationDuration={350} />
                            <Area dataKey="spent" type="monotone" stroke="var(--dash-out)" strokeWidth={2} fill="url(#an-fill-out)" dot={chart === 'area' && dots('var(--dash-out)')} activeDot={{ r: 5 }} animationDuration={350} />
                        </>}
                        {chart === 'lines' && <>
                            <Line dataKey="earned" type="monotone" stroke="var(--dash-in)" strokeWidth={2} dot={dots('var(--dash-in)')} activeDot={{ r: 5 }} animationDuration={350} />
                            <Line dataKey="spent" type="monotone" stroke="var(--dash-out)" strokeWidth={2} dot={dots('var(--dash-out)')} activeDot={{ r: 5 }} animationDuration={350} />
                        </>}
                        {(chart === 'updown' || chart === 'net') && <ReferenceLine y={0} stroke="var(--dash-muted)" />}
                        {/* By day or week the line would only trace the bars. */}
                        {chart === 'updown' && unit === 'month' && <Line dataKey="net" type="linear" stroke="var(--foreground)" strokeWidth={2} dot={{ r: 3, fill: 'var(--foreground)', strokeWidth: 0 }} animationDuration={350} />}
                    </ComposedChart>
                </ResponsiveContainer>
            </div>
        </div>
    </section>;
}
