import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { dayTitle, Money } from './format';

export interface Transaction {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    category?: { name: string; category_icon?: string; color?: string } | null;
    subcategory?: { name: string } | null;
    account?: { name: string } | null;
}

export default function RecentActivity({ transactions }: { transactions: Transaction[] }) {
    const days: Array<{ date: string; items: Transaction[] }> = [];
    for (const item of transactions.slice(0, 6)) {
        const date = item.transaction_date.slice(0, 10);
        const last = days[days.length - 1];
        if (last?.date === date) last.items.push(item);
        else days.push({ date, items: [item] });
    }

    return (
        <section className="dash-panel dash-activity">
            <header className="dash-head">
                <h2>Latest transactions</h2>
                <Link href="/wallet/records">See all</Link>
            </header>

            {days.length > 0 ? (
                <div className="dash-days">
                    {days.map(({ date, items }) => (
                        <div key={date} className="dash-day">
                            <h3>{dayTitle(date)}</h3>
                            <ul>
                                {items.map((item) => (
                                    <li key={item.id} style={{ '--row-color': item.category?.color || '#6b7f76' } as CSSProperties}>
                                        <IconDisplay
                                            iconName={item.type === 'transfer' ? 'ArrowRightLeft' : item.category?.category_icon || 'Wallet'}
                                            size="sm"
                                            showTooltip={false}
                                        />
                                        <span className="dash-row-name">
                                            {item.category?.name || (item.type === 'transfer' ? 'Transfer' : 'Uncategorised')}
                                            <small>{[item.subcategory?.name, item.account?.name].filter(Boolean).join(', ')}</small>
                                        </span>
                                        <span className={item.type === 'income' ? 'is-good' : undefined}>
                                            <Money value={item.amount} sign={item.type === 'income' ? '+' : item.type === 'expense' ? '−' : 'none'} />
                                        </span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
            ) : (
                <p className="dash-empty">Your transactions will show up here once you add one.</p>
            )}
        </section>
    );
}
