import { Link } from '@inertiajs/react';
import { useState } from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer } from 'recharts';
import { Money, shareText } from './format';

export interface Category {
    id: number;
    name: string;
    color: string;
    total: number;
    percentage: number;
}

interface Props {
    categories: Category[];
    totalExpense: number;
    range: { start: string; end: string };
}

export default function CategoryPanel({ categories, totalExpense, range }: Props) {
    const [activeId, setActiveId] = useState<number | null>(null);

    const rest = Number(totalExpense) - categories.reduce((sum, item) => sum + Number(item.total), 0);
    const slices: Category[] =
        rest > 0.5
            ? [
                  ...categories,
                  { id: -1, name: 'Everything else', color: '#82918a', total: rest, percentage: Math.round((rest / totalExpense) * 1000) / 10 },
              ]
            : categories;
    const active = slices.find((item) => item.id === activeId);
    const recordsUrl = (id: number) =>
        `/wallet/records?category_id=${id}&type=expense&status=completed&start_date=${range.start.slice(0, 10)}&end_date=${range.end.slice(0, 10)}`;

    return (
        <section className="dash-panel dash-categories">
            <header className="dash-head">
                <h2>Where it went</h2>
                <Link href="/walletcat">Categories</Link>
            </header>

            {slices.length > 0 ? (
                <div className="dash-category-body">
                    <div className="dash-donut">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={slices.map((item) => ({ ...item }))}
                                    dataKey="total"
                                    nameKey="name"
                                    innerRadius="74%"
                                    outerRadius="100%"
                                    startAngle={90}
                                    endAngle={-270}
                                    paddingAngle={slices.length > 1 ? 2 : 0}
                                    stroke="none"
                                    animationDuration={400}
                                    onMouseEnter={(_, index) => setActiveId(slices[index]?.id ?? null)}
                                    onMouseLeave={() => setActiveId(null)}
                                >
                                    {slices.map((item) => (
                                        <Cell
                                            key={item.id}
                                            fill={item.color || '#16856b'}
                                            opacity={activeId === null || activeId === item.id ? 1 : 0.3}
                                        />
                                    ))}
                                </Pie>
                            </PieChart>
                        </ResponsiveContainer>
                        <p>
                            <span>{active?.name ?? 'Spent'}</span>
                            <strong>
                                <Money value={active?.total ?? totalExpense} />
                            </strong>
                        </p>
                    </div>
                    <ul className="dash-category-list">
                        {slices.map((item) => {
                            const row = (
                                <>
                                    <i style={{ backgroundColor: item.color || '#16856b' }} />
                                    <span className="dash-row-name">{item.name}</span>
                                    <span className="dash-share">{shareText((Number(item.total) / Number(totalExpense)) * 100)}</span>
                                    <Money value={item.total} />
                                </>
                            );
                            return (
                                <li
                                    key={item.id}
                                    data-dim={activeId !== null && activeId !== item.id}
                                    onMouseEnter={() => setActiveId(item.id)}
                                    onMouseLeave={() => setActiveId(null)}
                                    onFocus={() => setActiveId(item.id)}
                                    onBlur={() => setActiveId(null)}
                                >
                                    {item.id > 0 ? (
                                        <Link href={recordsUrl(item.id)} title={`See the ${item.name} transactions`}>
                                            {row}
                                        </Link>
                                    ) : (
                                        <div>{row}</div>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </div>
            ) : (
                <p className="dash-empty">No spending in this period.</p>
            )}
        </section>
    );
}
