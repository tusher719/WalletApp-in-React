import { formatDate } from '@/lib/preferences';
import dayjs from 'dayjs';
import { useState } from 'react';
import { Bar, BarChart, CartesianGrid, Cell, Rectangle, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis, type RectangleProps } from 'recharts';
import { Change, Money, shortAmount } from './format';

export interface TrendPoint {
    date: string;
    label: string;
    income: number;
    expense: number;
    net: number;
    balance: number | null;
    isFuture: boolean;
}

interface Props {
    summary: {
        current_income: number;
        current_expense: number;
        current_savings: number;
        income_change: number;
        expense_change: number;
        savings_change: number;
    };
    trendData: TrendPoint[];
}

type Metric = 'expense' | 'income' | 'net';

const metricNames: Record<Metric, string> = { income: 'Income', expense: 'Expenses', net: 'Net savings' };

/** Points are days, or months such as "Dec 2026" in a long period. */
const pointName = ({ date, label }: TrendPoint) => (date.length === 10 && !/\d{4}$/.test(label) ? formatDate(date, false) : label);

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: TrendPoint }> }) {
    const point = payload?.[0]?.payload;
    if (!active || !point || point.isFuture) return null;
    return (
        <div className="dash-tooltip">
            <p>{pointName(point)}</p>
            <dl>
                <dt>Income</dt>
                <dd>
                    <Money value={point.income} />
                </dd>
                <dt>Expenses</dt>
                <dd>
                    <Money value={point.expense} />
                </dd>
                <dt>Net</dt>
                <dd>
                    <Money value={point.net} />
                </dd>
            </dl>
        </div>
    );
}

/** The full height behind each bar, so a day without money still has its place. Days that are still to come have none. */
function DayTrack(props: unknown) {
    const { x, y, width, height, isFuture } = props as RectangleProps & Partial<TrendPoint>;
    return isFuture ? <g /> : <Rectangle x={x} y={y} width={width} height={height} radius={3} fill="var(--dash-track)" />;
}

export default function IncomeExpensePanel({ summary, trendData }: Props) {
    const [metric, setMetric] = useState<Metric>('expense');

    const metrics = [
        { key: 'income' as const, value: summary.current_income, change: summary.income_change, goodWhenUp: true },
        { key: 'expense' as const, value: summary.current_expense, change: summary.expense_change, goodWhenUp: false },
        { key: 'net' as const, value: summary.current_savings, change: summary.savings_change, goodWhenUp: true },
    ];

    const monthly = trendData[0]?.date.length === 7;
    const sameMonth = trendData.length > 0 && trendData[0].date.slice(0, 7) === trendData[trendData.length - 1].date.slice(0, 7);
    const tickFormat = monthly ? 'MMM' : sameMonth ? 'D' : 'D MMM';

    const elapsed = trendData.filter((point) => !point.isFuture);
    const values = elapsed.map((point) => Number(point[metric]) || 0);
    const hasData = values.some((value) => value !== 0);
    const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
    const peak = hasData ? elapsed[values.indexOf(Math.max(...values))] : null;

    return (
        <section className="dash-panel dash-flow" aria-label="Income, expenses and net savings">
            <div className="dash-flow-metrics" role="group" aria-label="Choose what the chart shows">
                {metrics.map(({ key, value, change, goodWhenUp }) => (
                    <button key={key} type="button" aria-pressed={metric === key} data-view={key} onClick={() => setMetric(key)}>
                        <span className="dash-flow-label">{metricNames[key]}</span>
                        <span className="dash-flow-value">
                            <Money value={value} />
                        </span>
                        <span className="dash-change">
                            <Change value={Number(change) || 0} goodWhenUp={goodWhenUp} />
                        </span>
                    </button>
                ))}
            </div>

            <div className="dash-flow-chart">
                {hasData ? (
                    <>
                        <p className="dash-flow-note">
                            {metricNames[metric]} by {monthly ? 'month' : 'day'}
                            <span>
                                Average <Money value={average} />
                                {peak && metric !== 'net' && (
                                    <>
                                        {' '}
                                        · Highest <Money value={peak[metric]} /> on {pointName(peak)}
                                    </>
                                )}
                            </span>
                        </p>
                        <div className="dash-flow-canvas">
                            <ResponsiveContainer width="100%" height="100%" minHeight={200}>
                                <BarChart data={trendData} margin={{ top: 8, right: 0, left: 0, bottom: 0 }} barCategoryGap="22%">
                                    {metric === 'net' && <CartesianGrid stroke="var(--dash-line)" vertical={false} />}
                                    <XAxis
                                        dataKey="date"
                                        tickFormatter={(date: string) => dayjs(date).format(tickFormat)}
                                        tickLine={false}
                                        axisLine={false}
                                        minTickGap={18}
                                        height={24}
                                    />
                                    <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={42} tickCount={4} />
                                    <Tooltip content={<ChartTooltip />} cursor={metric === 'net' ? { fill: 'var(--dash-hover)' } : false} />
                                    {metric === 'net' ? (
                                        <ReferenceLine y={0} stroke="var(--dash-muted)" />
                                    ) : (
                                        <ReferenceLine y={average} stroke="var(--dash-muted)" strokeDasharray="3 4" />
                                    )}
                                    <Bar
                                        dataKey={metric}
                                        maxBarSize={26}
                                        radius={3}
                                        animationDuration={350}
                                        activeBar={{ stroke: 'var(--foreground)', strokeWidth: 1.5 }}
                                        background={metric === 'net' ? undefined : DayTrack}
                                    >
                                        {trendData.map((point) => (
                                            <Cell
                                                key={point.date}
                                                fill={
                                                    metric === 'expense' || (metric === 'net' && point.net < 0) ? 'var(--dash-out)' : 'var(--dash-in)'
                                                }
                                            />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </>
                ) : (
                    <p className="dash-empty">No {metricNames[metric].toLowerCase()} recorded in this period.</p>
                )}
            </div>
        </section>
    );
}
