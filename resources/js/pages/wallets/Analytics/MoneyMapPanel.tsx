import { useElementSize } from '@mantine/hooks';
import { Sankey } from 'recharts';
import { shareText } from '../Dashboard/format';
import type { CategoryRow, Report } from './analytics';

interface MapNode { name: string; total: number; color: string; side: 'in' | 'middle' | 'out'; share?: number }

const WIDE = 620;
const taka = (value: number) => `৳${Math.round(value).toLocaleString('en-BD')}`;
const short = (name: string, length: number) => (name.length > length ? `${name.slice(0, length - 1).trimEnd()}…` : name);

/** The largest categories by themselves, the rest together. */
function largest(rows: CategoryRow[], count: number) {
    const used = rows.filter(({ totals }) => totals[0] > 0);
    const rest = used.slice(count).reduce((sum, { totals }) => sum + totals[0], 0);
    const shown = used.slice(0, count).map(({ name, totals, color }) => ({ name, total: totals[0], color: color || 'var(--dash-previous)' }));
    return rest > 0 ? [...shown, { name: `${used.length - count} more`, total: rest, color: 'var(--dash-previous)' }] : shown;
}

/** One picture of where the income came from and which categories it went to. */
export default function MoneyMapPanel({ report }: { report: Report }) {
    const { ref, width } = useElementSize();
    const { income, expense } = report.summary[0];
    const total = Math.max(income, expense);
    if (total <= 0) return null;

    const wide = width >= WIDE;
    const sources = largest(report.categories.income, 4);
    if (expense > income) sources.push({ name: 'Not covered by income', total: expense - income, color: 'var(--dash-out)' });
    const targets = largest(report.categories.expense, 7);
    if (income > expense) targets.push({ name: 'Left over', total: income - expense, color: 'var(--dash-in)' });

    // A phone has no room for three columns, so it starts at the total.
    const left: MapNode[] = wide ? sources.map((item) => ({ ...item, side: 'in' })) : [];
    const middle: MapNode = { name: expense > income ? 'Spent' : 'Income', total, color: 'var(--foreground)', side: 'middle' };
    const right: MapNode[] = targets.map((item) => ({ ...item, side: 'out', share: (item.total / total) * 100 }));
    const nodes = [...left, middle, ...right];
    const links = [
        ...left.map((item, index) => ({ source: index, target: left.length, value: item.total })),
        ...right.map((item, index) => ({ source: left.length, target: left.length + 1 + index, value: item.total })),
    ];
    const height = Math.max(240, Math.max(left.length, right.length) * 44 + 40);
    const letters = wide ? 24 : 15;

    return <section className="dash-panel an-body">
        <header className="dash-head"><h2>Where the money went</h2></header>
        <p className="an-map-text">{income >= expense ? `${taka(expense)} of ${taka(income)} income was spent, ${taka(income - expense)} is left over.` : `${taka(expense)} was spent, ${taka(expense - income)} more than the income of ${taka(income)}.`}</p>
        <div ref={ref} className="an-map" style={{ height }} role="img" aria-label={`Spending by category: ${right.map(({ name, total: amount }) => `${name} ${taka(amount)}`).join(', ')}`}>
            {width > 0 && <Sankey width={width} height={height} data={{ nodes, links }} nodeWidth={10} nodePadding={24} iterations={0} sort={false} margin={{ top: 28, right: 1, bottom: 8, left: 1 }}
                link={({ sourceX, sourceY, sourceControlX, targetX, targetY, targetControlX, linkWidth, index }) => {
                    const item = index < left.length ? left[index] : right[index - left.length];
                    return <path d={`M${sourceX},${sourceY}C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`} fill="none" stroke={item.color} strokeOpacity={0.24} strokeWidth={Math.max(1, linkWidth)} />;
                }}
                node={({ x, y, width: nodeWidth, height: nodeHeight, index }) => {
                    const { name, total: amount, color, side, share } = nodes[index];
                    const text = side === 'middle' ? { x: wide ? x + nodeWidth / 2 : x, y: y - 10, textAnchor: wide ? 'middle' as const : 'start' as const }
                        : { x: side === 'in' ? x + nodeWidth + 8 : x - 8, y: y + nodeHeight / 2, dominantBaseline: 'central' as const, textAnchor: side === 'in' ? 'start' as const : 'end' as const };
                    return <g>
                        <rect x={x} y={y} width={nodeWidth} height={Math.max(2, nodeHeight)} rx={2} fill={color} />
                        <text {...text}><tspan className="an-map-name">{short(name, letters)}</tspan><tspan dx={7} className="an-map-amount">{taka(amount)}</tspan>{share !== undefined && wide && <tspan dx={7} className="an-map-share">{shareText(share)}</tspan>}</text>
                    </g>;
                }} />}
        </div>
    </section>;
}
