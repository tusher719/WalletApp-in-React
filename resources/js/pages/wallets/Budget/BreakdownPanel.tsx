import { useState, type CSSProperties } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { Money } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';

export interface Slice {
    id: number;
    name: string;
    amount: number;
    percentage: number;
    color: string | null;
    icon: string | null;
    /** Ids of the transactions in it. The slice with id 0 holds those without a tag, category and so on. */
    records: number[];
}

const color = (slice: Slice) => slice.color || '#64748b';

/** `overlaps`: one transaction can be in several slices, so together they can pass 100%. */
export default function BreakdownPanel({ slices, total, overlaps, selected, onSelect }: {
    slices: Slice[]; total: number; overlaps: boolean; selected?: Slice; onSelect: (id: number) => void;
}) {
    const [hovered, setHovered] = useState<Slice | null>(null);
    const current = hovered ?? selected;

    return <div className="bud-breakdown">
        <div className="dash-donut">
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={slices.map((slice) => ({ ...slice }))} dataKey="amount" nameKey="name" innerRadius="74%" outerRadius="100%" startAngle={90} endAngle={-270}
                        paddingAngle={slices.length > 1 ? 2 : 0} stroke="none" animationDuration={400} onClick={(_, index) => onSelect(slices[index].id)}
                        onMouseEnter={(_, index) => setHovered(slices[index])} onMouseLeave={() => setHovered(null)}>
                        {slices.map((slice) => <Cell key={slice.id} cursor="pointer" fill={color(slice)} opacity={!current || current.id === slice.id ? 1 : 0.3} />)}
                    </Pie>
                </PieChart>
            </ResponsiveContainer>
            <p><span>{current?.name ?? 'Spent'}</span><strong><Money value={current?.amount ?? total} /></strong></p>
        </div>
        <div>
            <ul className="bud-slices">
                {slices.map((slice) => <li key={slice.id}>
                    <button type="button" aria-pressed={selected?.id === slice.id} data-dim={(selected && !hovered && selected.id !== slice.id) || undefined} title="Show its transactions"
                        onClick={() => onSelect(slice.id)} onMouseEnter={() => setHovered(slice)} onMouseLeave={() => setHovered(null)}>
                        <ItemIcon icon={slice.icon ?? undefined} color={slice.color ?? undefined} small />
                        <span><strong>{slice.name}</strong><small>{plural(slice.records.length, 'transaction')}</small></span>
                        <span><strong><Money value={slice.amount} /></strong><small>{slice.percentage < 0.1 ? '<0.1' : slice.percentage}%</small></span>
                        <i aria-hidden="true"><i style={{ width: `${Math.min(slice.percentage, 100)}%`, '--slice': color(slice) } as CSSProperties} /></i>
                    </button>
                </li>)}
            </ul>
            {overlaps && slices.filter((slice) => slice.id).length > 1 && <p className="bud-note">A transaction with two tags counts for both.</p>}
        </div>
    </div>;
}
