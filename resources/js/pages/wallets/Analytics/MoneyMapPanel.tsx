import { useElementSize } from '@mantine/hooks';
import { useState } from 'react';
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
    const [active, setActive] = useState<number | null>(null);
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
    const height = Math.max(left.length, right.length) * 48 + 40;
    // As wide as the longest name or amount on the left needs.
    const sourceRoom = Math.max(60, ...left.map(({ name, total: amount }) => Math.max(short(name, 21).length * 7.4, taka(amount).length * 8))) + 12;
    // Every flow ends at one name, so both light up together. The nodes left of the middle have the same number as their flow.
    const flowOf = (node: number) => (node < left.length ? node : node > left.length ? node - 1 : null);
    const faded = (flow: number | null) => active !== null && flow !== active;

    return <section className="dash-panel an-body">
        <header className="dash-head"><h2>Where the money went</h2></header>
        <p className="an-map-text">{income >= expense ? `${taka(expense)} of ${taka(income)} income was spent, ${taka(income - expense)} is left over.` : `${taka(expense)} was spent, ${taka(expense - income)} more than the income of ${taka(income)}.`}</p>
        <div ref={ref} className="an-map" style={{ height }} role="img" aria-label={`Spending by category: ${right.map(({ name, total: amount }) => `${name} ${taka(amount)}`).join(', ')}`}>
            {width > 0 && <Sankey width={width} height={height} data={{ nodes, links }} nodeWidth={10} nodePadding={32} iterations={0} sort={false}
                margin={{ top: 28, right: wide ? 215 : 118, bottom: 8, left: wide ? sourceRoom : 1 }}
                link={({ sourceX, sourceY, sourceControlX, targetX, targetY, targetControlX, linkWidth, index }) => {
                    const item = index < left.length ? left[index] : right[index - left.length];
                    return <path className="an-map-flow" data-faded={faded(index) || undefined} data-active={active === index || undefined}
                        d={`M${sourceX},${sourceY}C${sourceControlX},${sourceY} ${targetControlX},${targetY} ${targetX},${targetY}`} fill="none" stroke={item.color} strokeWidth={Math.max(1.5, linkWidth)}
                        onMouseEnter={() => setActive(index)} onMouseLeave={() => setActive(null)} />;
                }}
                node={({ x, y, width: nodeWidth, height: nodeHeight, index }) => {
                    const { name, total: amount, color, side, share } = nodes[index];
                    const flow = flowOf(index);
                    const middleY = y + nodeHeight / 2;
                    const label = short(name, side === 'in' ? 21 : 17);
                    return <g className="an-map-node" data-faded={(flow !== null && faded(flow)) || undefined} onMouseEnter={() => setActive(flow)} onMouseLeave={() => setActive(null)}>
                        <rect x={x} y={y} width={nodeWidth} height={Math.max(3, nodeHeight)} rx={Math.min(3, nodeHeight / 2)} fill={color} />
                        {side === 'middle' ? <text x={wide ? x + nodeWidth / 2 : x} y={y - 10} textAnchor={wide ? 'middle' : 'start'}><tspan className="an-map-name">{name}</tspan><tspan dx={7}>{taka(amount)}</tspan></text>
                            : side === 'out' && wide ? <text x={x + nodeWidth + 10} y={middleY} dominantBaseline="central"><tspan className="an-map-name">{label}</tspan><tspan dx={7}>{taka(amount)}</tspan><tspan dx={7} className="an-map-share">{shareText(share ?? 0)}</tspan></text>
                                : <text textAnchor={side === 'in' ? 'end' : 'start'} dominantBaseline="central">
                                    <tspan x={side === 'in' ? x - 10 : x + nodeWidth + 8} y={middleY - 8} className="an-map-name">{label}</tspan>
                                    <tspan x={side === 'in' ? x - 10 : x + nodeWidth + 8} y={middleY + 8} className="an-map-share">{taka(amount)}{share !== undefined && ` · ${shareText(share)}`}</tspan>
                                </text>}
                    </g>;
                }} />}
        </div>
    </section>;
}
