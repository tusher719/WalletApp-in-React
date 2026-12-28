import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { RowsSkeleton } from '@/components/ui/skeleton';
import { Link } from '@inertiajs/react';
import { useCallback, useEffect, useState } from 'react';
import { Money, dayTitle } from '../Dashboard/format';
import { timeText } from '../Records/types';
import { ItemIcon, plural } from '../WalletCollection';

/** One amount of the report. */
export interface Figure {
    name: string; type: 'income' | 'expense'; when: string; query: string;
    /** The Records page can show the same transactions. */
    page: boolean;
}

interface Row {
    id: number; date: string; time: string | null; amount: number; note: string | null;
    category: string | null; subcategory: string | null; icon: string | null; color: string | null;
    account: string | null; account_color: string | null;
}

interface Result { count: number; total: number; days: Record<string, number>; next: number | null; records: Row[] }

/** The transactions behind an amount, without leaving the report. */
export default function RecordsDialog({ figure, onClose }: { figure: Figure; onClose: () => void }) {
    const { name, type, when, query, page } = figure;
    const [result, setResult] = useState<Result | null>(null);
    const [state, setState] = useState<'loading' | 'failed' | 'ready'>('loading');
    const sign = type === 'income' ? '+' : '−';

    const load = useCallback(async (number: number, signal?: AbortSignal) => {
        setState('loading');
        try {
            const response = await fetch(`/wallet/analytics/records?${query}&page=${number}`, { headers: { Accept: 'application/json' }, signal });
            if (!response.ok) throw new Error(String(response.status));
            const next: Result = await response.json();
            setResult((before) => (before && number > 1 ? { ...next, records: [...before.records, ...next.records] } : next));
            setState('ready');
        } catch {
            if (!signal?.aborted) setState('failed');
        }
    }, [query]);

    useEffect(() => {
        const request = new AbortController();
        void load(1, request.signal);
        return () => request.abort();
    }, [load]);

    const days: { date: string; rows: Row[] }[] = [];
    for (const row of result?.records ?? []) {
        const last = days[days.length - 1];
        if (last?.date === row.date) last.rows.push(row);
        else days.push({ date: row.date, rows: [row] });
    }

    return <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="an-dialog">
            <header>
                <DialogTitle>{name}</DialogTitle>
                <DialogDescription>{type === 'income' ? 'Income' : 'Expenses'}, {when}</DialogDescription>
            </header>
            {result && <p className="an-found"><span>{plural(result.count, 'transaction')}</span><Money value={result.total} sign={sign} exact /></p>}
            <div className="an-records" aria-busy={state === 'loading'}>
                {days.map(({ date, rows }) => <section key={date}>
                    <h3><span>{dayTitle(date)}</span><Money value={result!.days[date] ?? 0} sign={sign} exact /></h3>
                    <ul>{rows.map((row) => <li key={row.id}>
                        <ItemIcon icon={row.icon ?? 'Wallet'} color={row.color ?? undefined} small />
                        <div>
                            <strong>{row.category ?? 'Uncategorised'}{row.subcategory && <small>{row.subcategory}</small>}</strong>
                            <p>{row.account && <span><i style={{ background: row.account_color ?? 'var(--primary)' }} aria-hidden="true" />{row.account}</span>}{row.note && <span title={row.note}>{row.note}</span>}</p>
                        </div>
                        <div data-type={type}><Money value={row.amount} sign={sign} exact /><time>{timeText(row.time)}</time></div>
                    </li>)}</ul>
                </section>)}
                {state === 'loading' && <div className="an-loading" role="status" aria-label="Loading transactions"><RowsSkeleton rows={result ? 2 : 5} /></div>}
                {state === 'failed' && <p className="an-wait" role="alert">Could not load the transactions. <button type="button" onClick={() => load(result?.next ?? 1)}>Try again</button></p>}
                {state === 'ready' && result?.next && <p className="an-wait"><button type="button" onClick={() => load(result.next!)}>Show more ({result.count - result.records.length})</button></p>}
            </div>
            {page && <footer><Link href={`/wallet/records?${query}`} className="rec-button">Open in Transactions</Link></footer>}
        </DialogContent>
    </Dialog>;
}
