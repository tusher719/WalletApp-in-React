import { useState } from 'react';
import { PieChart } from 'lucide-react';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { Cell, Pie, PieChart as Chart, ResponsiveContainer } from 'recharts';

interface Category {
    id: number;
    name: string;
    color: string;
    total: number;
    percentage: number;
    count: number;
    icon?: string;
}

interface Props {
    topCategories: Category[];
    totalExpense: number;
    totalIncome: number;
}

const money = (value: number) => `৳${Math.abs(value).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;

export default function CategorySpendingChart({ topCategories, totalExpense }: Props) {
    const [view, setView] = useState<'chart' | 'list'>('chart');
    const [hoveredId, setHoveredId] = useState<number | null>(null);
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const otherAmount = Math.max(0, Number(totalExpense) - topCategories.reduce((sum, item) => sum + Number(item.total), 0));
    const chartCategories = otherAmount > 0
        ? [...topCategories, { id: -1, name: 'Other', color: '#82918a', total: otherAmount, count: 0, percentage: Math.round(otherAmount / totalExpense * 1000) / 10 }]
        : topCategories;
    const activeId = hoveredId ?? selectedId;
    const activeCategory = chartCategories.find((item) => item.id === activeId);
    return (
        <section className="dashboard-panel detail-panel rounded-xl">
            <div className="detail-header">
                <div className="detail-title">
                    <span className="detail-icon"><PieChart size={17} /></span>
                    <div><h3>Spending by category</h3><p>Expense breakdown · {topCategories.length} categories</p></div>
                </div>
                <div className="detail-tabs" aria-label="Category view">
                    {(['chart', 'list'] as const).map((tab) => (
                        <button key={tab} type="button" aria-pressed={view === tab} onClick={() => setView(tab)}>{tab === 'chart' ? 'Chart' : 'List'}</button>
                    ))}
                </div>
            </div>
            <div className="detail-body">
                {topCategories.length ? (
                    view === 'list' ? (
                        <div className="category-ranked-list">
                            <div className="category-list-total"><span>Total expenses</span><strong>{money(totalExpense)}</strong></div>
                            {topCategories.map((item) => (
                                <div key={item.id} className="category-ranked-row" style={{ '--category-color': item.color || '#16856b' } as React.CSSProperties}>
                                    <span className="category-ranked-icon" aria-hidden="true">
                                        <IconDisplay iconName={item.icon || 'Wallet'} size="sm" showTooltip={false} />
                                    </span>
                                    <div className="category-ranked-content">
                                        <div className="category-ranked-heading">
                                            <strong>{item.name}</strong>
                                            <span>{money(item.total)}</span>
                                        </div>
                                        <div className="category-ranked-meta">
                                            <div className="category-ranked-track" aria-hidden="true">
                                                <span style={{ width: `${Math.min(100, Math.max(0, item.percentage))}%` }} />
                                            </div>
                                            <span>{item.percentage}%</span>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : <div className="category-chart-layout">
                        {view === 'chart' && (
                            <div className="category-donut" aria-label="Category spending chart">
                                <ResponsiveContainer width="100%" height={190}>
                                    <Chart>
                                        <Pie
                                            data={chartCategories.map((item) => ({ ...item }))}
                                            dataKey="total"
                                            nameKey="name"
                                            innerRadius="72%"
                                            outerRadius="94%"
                                            paddingAngle={3}
                                            stroke="none"
                                            onMouseEnter={(_, index) => setHoveredId(chartCategories[index]?.id ?? null)}
                                            onMouseLeave={() => setHoveredId(null)}
                                        >
                                            {chartCategories.map((item) => (
                                                <Cell key={item.id} fill={item.color || '#16856b'} opacity={activeId === null || activeId === item.id ? 1 : 0.35} />
                                            ))}
                                        </Pie>
                                    </Chart>
                                </ResponsiveContainer>
                                <div className="category-donut-center">
                                    <span>{activeCategory?.name ?? 'Total expenses'}</span>
                                    <strong>{money(activeCategory?.total ?? totalExpense)}</strong>
                                </div>
                            </div>
                        )}
                        <div className="category-legend">
                            {chartCategories.map((item) => (
                                <button
                                    key={item.id}
                                    type="button"
                                    className="category-legend-row"
                                    data-active={activeId === item.id}
                                    aria-pressed={selectedId === item.id}
                                    onMouseEnter={() => setHoveredId(item.id)}
                                    onMouseLeave={() => setHoveredId(null)}
                                    onFocus={() => setHoveredId(item.id)}
                                    onBlur={() => setHoveredId(null)}
                                    onClick={() => setSelectedId(selectedId === item.id ? null : item.id)}
                                    onKeyDown={(event) => {
                                        if (event.key === 'Escape') {
                                            setSelectedId(null);
                                            setHoveredId(null);
                                        }
                                    }}
                                >
                                    <span className="category-dot" style={{ backgroundColor: item.color || '#16856b' }} />
                                    <span className="category-name">{item.name}<small>{money(item.total)}</small></span>
                                    <strong className="category-legend-percent">{item.percentage}%</strong>
                                </button>
                            ))}
                        </div>
                    </div>
                ) : <p className="detail-empty">No category spending in this period.</p>}
            </div>
        </section>
    );
}
