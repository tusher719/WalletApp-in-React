import Segmented from '@/components/ui/segmented';
import dayjs from 'dayjs';
import { useMemo, useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Money, shortAmount } from './format';

interface DailyAmount {
    date: string;
    amount: number;
}

export interface PeriodStats {
    total_income?: number;
    total_expense?: number;
    cash_flow?: number;
    income_data?: DailyAmount[];
    expense_data?: DailyAmount[];
    cash_flow_data?: DailyAmount[];
}

export interface Comparison {
    current: PeriodStats;
    previous: PeriodStats;
    year_ago: PeriodStats;
}

const metrics = {
    expense: { label: 'Expenses', total: 'total_expense', series: 'expense_data' },
    income: { label: 'Income', total: 'total_income', series: 'income_data' },
    net: { label: 'Net savings', total: 'cash_flow', series: 'cash_flow_data' },
} as const;

const periods = [
    { key: 'current', label: 'This period' },
    { key: 'previous', label: 'Last period' },
    { key: 'year_ago', label: 'A year ago' },
] as const;

interface Point {
    date: string;
    day: number;
    current: number | null;
    previous: number | null;
    year_ago: number | null;
}

function runningTotals(data: DailyAmount[] = []) {
    let sum = 0;
    return data.map(({ amount }) => (sum += Number(amount) || 0));
}

function ChartTooltip({ active, payload }: { active?: boolean; payload?: Array<{ payload: Point }> }) {
    const point = payload?.[0]?.payload;
    if (!active || !point) return null;
    return (
        <div className="dash-tooltip">
            <p>Total by day {point.day}</p>
            <dl>
                {periods.map(({ key, label }) => {
                    const value = point[key];
                    return value === null ? null : (
                        <div key={key} className="contents">
                            <dt>{label}</dt>
                            <dd>
                                <Money value={value} />
                            </dd>
                        </div>
                    );
                })}
            </dl>
        </div>
    );
}

export default function ComparisonPanel({ comparison }: { comparison: Comparison }) {
    const [metric, setMetric] = useState<keyof typeof metrics>('expense');
    const { series, total } = metrics[metric];

    const data = useMemo<Point[]>(() => {
        const today = dayjs().format('YYYY-MM-DD');
        const current = runningTotals(comparison.current?.[series]);
        const previous = runningTotals(comparison.previous?.[series]);
        const yearAgo = runningTotals(comparison.year_ago?.[series]);
        return (comparison.current?.[series] ?? []).map(({ date }, index) => ({
            date,
            day: index + 1,
            // Stop the line at today so upcoming days don't read as zero spending.
            current: date <= today ? current[index] : null,
            previous: previous[index] ?? null,
            year_ago: yearAgo[index] ?? null,
        }));
    }, [comparison, series]);

    // The older periods are measured on the same day, so half a month is not set against a whole one.
    const now = data.filter((point) => point.current !== null).at(-1);
    const difference = (key: 'previous' | 'year_ago') => {
        const then = now?.[key];
        if (!now || then === null || then === undefined || !Number(comparison[key]?.[total])) return null;
        const gap = Math.round((now.current ?? 0) - then);
        if (gap === 0) return <small>The same on day {now.day}</small>;
        return (
            <small title={`Compared on day ${now.day} of both periods`} className={gap > 0 === (metric !== 'expense') ? 'is-good' : 'is-bad'}>
                Now <Money value={gap} sign="none" /> {gap > 0 ? 'more' : 'less'}
            </small>
        );
    };

    return (
        <section className="dash-panel dash-compare">
            <header className="dash-head">
                <h2>Compared with before</h2>
                <Segmented
                    label="Compare by"
                    value={metric}
                    onChange={setMetric}
                    options={(Object.keys(metrics) as Array<keyof typeof metrics>).map((key) => ({ value: key, label: metrics[key].label }))}
                />
            </header>

            <div className="dash-compare-body">
                <dl className="dash-compare-totals">
                    {periods.map(({ key, label }) => (
                        <div key={key} data-period={key}>
                            <dt>{label}</dt>
                            <dd>
                                <Money value={Number(comparison[key]?.[total]) || 0} />
                                {key !== 'current' && difference(key)}
                            </dd>
                        </div>
                    ))}
                </dl>
                <div className="dash-compare-canvas">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid stroke="var(--dash-line)" vertical={false} />
                            <XAxis dataKey="day" tickLine={false} axisLine={false} minTickGap={24} height={24} />
                            <YAxis tickFormatter={shortAmount} tickLine={false} axisLine={false} width={42} tickCount={5} />
                            <Tooltip content={<ChartTooltip />} cursor={{ stroke: 'var(--dash-muted)', strokeDasharray: '3 4' }} />
                            <Line
                                dataKey="year_ago"
                                stroke="var(--dash-year-ago)"
                                strokeWidth={2}
                                strokeDasharray="2 5"
                                strokeLinecap="round"
                                dot={false}
                                animationDuration={350}
                            />
                            <Line dataKey="previous" stroke="var(--dash-previous)" strokeWidth={2} dot={false} animationDuration={350} />
                            <Line
                                dataKey="current"
                                stroke="var(--dash-in)"
                                strokeWidth={3}
                                strokeLinecap="round"
                                dot={false}
                                animationDuration={350}
                            />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </section>
    );
}
