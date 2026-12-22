import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { dayTitle } from '../Dashboard/format';
import { AccountMoney, type Account } from './accounts';

interface Row {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    date: string;
    /** What it did to this account's balance, fee included. */
    change: number;
    note: string | null;
    category: string | null;
    subcategory: string | null;
    icon: string | null;
    color: string | null;
    from: string | null;
    to: string | null;
    incoming: boolean;
}

export interface Page {
    data: Row[];
    total: number;
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
}

const rowTitle = (row: Row) => {
    if (row.type !== 'transfer') return row.category ?? 'Uncategorised';
    return row.incoming ? `From ${row.from ?? 'another account'}` : `To ${row.to ?? 'another account'}`;
};

export default function TransactionsPanel({ records, account }: { records: Page; account: Account }) {
    const days: Array<{ date: string; rows: Row[] }> = [];
    for (const row of records.data) {
        const last = days[days.length - 1];
        if (last?.date === row.date) last.rows.push(row);
        else days.push({ date: row.date, rows: [row] });
    }

    return <section className="account-list">
        <header className="dash-head">
            <h2>Transactions</h2>
            <Link href={`/wallet/records?account_id=${account.id}`}>Open in records</Link>
        </header>
        <div className="dash-days">
            {days.map(({ date, rows }) => <div key={date} className="dash-day">
                <h3>{dayTitle(date)}</h3>
                <ul>{rows.map((row) => <li key={row.id} style={{ '--row-color': row.color || '#6b7f76' } as CSSProperties}>
                    <IconDisplay iconName={row.type === 'transfer' ? 'ArrowRightLeft' : row.icon || 'Wallet'} size="sm" showTooltip={false} />
                    <span className="dash-row-name">{rowTitle(row)}<small>{[row.subcategory, row.note].filter(Boolean).join(', ')}</small></span>
                    <span className={row.change > 0 ? 'is-good' : undefined}>{row.change > 0 && '+'}<AccountMoney value={row.change} currency={account.currency} /></span>
                </li>)}</ul>
            </div>)}
        </div>
        {records.last_page > 1 && <nav className="account-pages" aria-label="Pages">
            {records.prev_page_url ? <Link href={records.prev_page_url} preserveState preserveScroll className="account-button">Newer</Link> : <span />}
            <span>Page {records.current_page} of {records.last_page}</span>
            {records.next_page_url ? <Link href={records.next_page_url} preserveState preserveScroll className="account-button">Older</Link> : <span />}
        </nav>}
    </section>;
}
