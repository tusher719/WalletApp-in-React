import { Link } from '@inertiajs/react';
import { ItemIcon } from '../WalletCollection';
import { whenText } from '../Recurring/recurring';
import { Money } from './format';

export interface Upcoming {
    /** How many wait until the user adds or skips them. */
    due: number;
    /** In the next 30 days, those that wait included. `items` has the first six. */
    count: number;
    items: { id: number; name: string; type: 'income' | 'expense'; amount: number; date: string; icon: string | null; color: string | null; account: string | null }[];
}

export default function UpcomingPanel({ data: { due, count, items } }: { data: Upcoming }) {
    return (
        <section className="dash-panel dash-tasks">
            <header className="dash-head">
                <h2>Coming up {due > 0 ? <small>{due} to confirm</small> : count > 0 && <small>next 30 days</small>}</h2>
                <Link href="/wallet/recurring">{count > items.length ? `See ${count - items.length} more` : 'All recurring'}</Link>
            </header>
            {items.length > 0 ? (
                <ul>
                    {items.map((item) => {
                        const when = whenText(item.date);
                        return (
                            <li key={item.id}>
                                <Link href="/wallet/recurring" className="dash-coming">
                                    <ItemIcon icon={item.icon ?? undefined} color={item.color ?? undefined} small />
                                    <span className="dash-row-name" title={item.name}>
                                        <span>{item.name}</span>
                                        <small data-late={when.late || undefined}>{when.text}</small>
                                    </span>
                                    <Money value={item.amount} sign={item.type === 'income' ? '+' : '−'} exact />
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            ) : <p>Nothing in the next 30 days.</p>}
        </section>
    );
}
