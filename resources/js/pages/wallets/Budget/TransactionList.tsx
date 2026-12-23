import { useState } from 'react';
import { Money, dayTitle } from '../Dashboard/format';
import { ItemIcon } from '../WalletCollection';

export interface Row {
    id: number;
    date: string;
    amount: number;
    note: string | null;
    category: string | null;
    subcategory: string | null;
    icon: string | null;
    color: string | null;
    account: string | null;
}

const STEP = 10;

export default function TransactionList({ rows }: { rows: Row[] }) {
    const [limit, setLimit] = useState(STEP);
    if (!rows.length) return <p className="dash-empty">No transactions in this period.</p>;

    const days: Array<{ date: string; rows: Row[] }> = [];
    for (const row of rows.slice(0, limit)) {
        const last = days[days.length - 1];
        if (last?.date === row.date) last.rows.push(row);
        else days.push({ date: row.date, rows: [row] });
    }
    const totalOf = (date: string) => rows.filter((row) => row.date === date).reduce((sum, row) => sum + row.amount, 0);
    return <>
        <div className="dash-days bud-days">
            {days.map(({ date, rows }) => <div key={date} className="dash-day">
                <h3><span>{dayTitle(date)}</span>{rows.length > 1 && <Money value={totalOf(date)} sign="−" />}</h3>
                <ul>{rows.map((row) => <li key={row.id}>
                    <ItemIcon icon={row.icon ?? 'Wallet'} color={row.color ?? undefined} small />
                    <span className="dash-row-name">{row.category ?? 'Uncategorised'}<small>{[row.subcategory, row.account, row.note].filter(Boolean).join(', ')}</small></span>
                    <Money value={row.amount} sign="−" exact />
                </li>)}</ul>
            </div>)}
        </div>
        {rows.length > limit && <div className="bud-more"><button type="button" className="account-button" onClick={() => setLimit(limit + 30)}>Show more ({rows.length - limit})</button></div>}
    </>;
}
