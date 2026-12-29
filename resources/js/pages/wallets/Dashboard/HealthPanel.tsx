import { Money } from './format';
import { type Gauge, moneyHealth } from './health';
import type { TrendPoint } from './IncomeExpensePanel';

interface Props {
    summary: { total_balance: number; current_income: number; current_expense: number };
    previousExpense: number;
    trendData: TrendPoint[];
    days: number;
}

const SWEEP = 260;
const round = (value: number) => Math.round(value * 100) / 100;

function pointAt(radius: number, degrees: number) {
    const angle = ((degrees - 90) * Math.PI) / 180;
    return `${round(80 + radius * Math.cos(angle))} ${round(80 + radius * Math.sin(angle))}`;
}

function segment(from: number, to: number) {
    const [outer, inner] = [68, 52];
    return `M${pointAt(outer, from)} A${outer} ${outer} 0 0 1 ${pointAt(outer, to)} L${pointAt(inner, to)} A${inner} ${inner} 0 0 0 ${pointAt(inner, from)} Z`;
}

const third = SWEEP / 3;
const segments = (['low', 'mid', 'good'] as const).map((level, index) => ({
    level,
    path: segment(-SWEEP / 2 + index * third + 4, -SWEEP / 2 + (index + 1) * third - 4),
}));

function Dial({ gauge }: { gauge: Gauge }) {
    return (
        <svg viewBox="4 6 152 124" className="dash-dial" aria-hidden="true">
            {segments.map(({ level, path }) => (
                <path key={level} d={path} data-level={level} data-active={level === gauge.level || undefined} />
            ))}
            <g className="dash-needle" style={{ transform: `rotate(${round((gauge.score - 0.5) * (SWEEP - 12))}deg)` }}>
                <line x1="80" y1="80" x2="80" y2="26" />
                <circle cx="80" cy="80" r="6.5" />
            </g>
        </svg>
    );
}

export default function HealthPanel({ summary, previousExpense, trendData, days }: Props) {
    const elapsed = trendData.filter((point) => !point.isFuture);
    const gauges = moneyHealth({
        balance: elapsed[elapsed.length - 1]?.balance ?? summary.total_balance,
        income: summary.current_income,
        expense: summary.current_expense,
        previousExpense,
        days,
    });

    return (
        <section className="dash-panel dash-health">
            <header className="dash-head">
                <h2>Money check</h2>
            </header>

            <ul className="dash-gauges">
                {gauges.map((gauge) => (
                    <li key={gauge.key}>
                        <Dial gauge={gauge} />
                        <span className="dash-gauge-label">{gauge.label}</span>
                        <strong>
                            <Money value={gauge.value} sign={gauge.key === 'flow' && gauge.value > 0 ? '+' : 'auto'} />
                        </strong>
                        <small>{gauge.reason}</small>
                    </li>
                ))}
            </ul>
        </section>
    );
}
