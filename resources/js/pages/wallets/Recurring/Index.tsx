import ConfirmDialog from '@/components/ui/confirm-dialog';
import { reportResult } from '@/hooks/useRecords';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import type { BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { Pause, Pencil, Play, Trash2 } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/budgets.css';
import '../../../../css/recurring.css';
import { Money } from '../Dashboard/format';
import { CollectionDropdown, ItemIcon, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import RecurringForm from './RecurringForm';
import { everyText, perMonth, whenText, type Recurring } from './recurring';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Recurring', href: '/wallet/recurring' }];

function Card({ item, busy, onSettle, onPause, onEdit, onDelete }: {
    item: Recurring; busy: boolean; onSettle: (add: boolean) => void; onPause: () => void; onEdit: () => void; onDelete: () => void;
}) {
    const { name, type, amount, category, subcategory, account, status, due, end } = item;
    const when = whenText(item.next);
    const line = status === 'completed' ? `Ended${item.last ? `, last on ${formatDate(item.last)}` : ''}` : status === 'paused' ? 'Paused, nothing is added' : `${when.text}${item.auto_create || due ? '' : ', asks first'}`;
    return <article className="col-item recur-card" data-retired={status !== 'active' || undefined}>
        <div className="col-item-main">
            <ItemIcon icon={category?.category_icon ?? undefined} color={category?.color ?? undefined} />
            <div className="col-item-text">
                <h3 title={name}>{name}</h3>
                <p>{[subcategory ?? category?.name, account?.name].filter(Boolean).join(', ')}</p>
            </div>
            <div className="col-item-actions">
                {status !== 'completed' && <button type="button" aria-label={`${status === 'paused' ? 'Resume' : 'Pause'} ${name}`} title={status === 'paused' ? 'Resume' : 'Pause'} disabled={busy} onClick={onPause}>{status === 'paused' ? <Play aria-hidden="true" /> : <Pause aria-hidden="true" />}</button>}
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>
        <p className="recur-amount"><Money value={amount} sign={type === 'income' ? '+' : '−'} exact /><span>{everyText(item.frequency, item.interval)}</span></p>
        <footer>
            <p data-late={(status === 'active' && when.late) || undefined}>{line}{status === 'active' && end && <small>Until {formatDate(end)}</small>}
                {due && account?.status !== 'active' && <small>{account?.name} is not in use any more</small>}</p>
            {due && <div>
                <button type="button" className="rec-skip" disabled={busy} onClick={() => onSettle(false)}>Skip</button>
                <button type="button" className="rec-add" disabled={busy} onClick={() => onSettle(true)}>{type === 'income' ? 'Received' : 'Paid'}</button>
            </div>}
        </footer>
    </article>;
}

export default function Index({ items }: { items: Recurring[] }) {
    const [search, setSearch] = useState('');
    const [type, setType] = useState('all');
    const [busy, setBusy] = useState(false);
    const [open, setOpen] = useState<{ mode: 'new' } | { mode: 'edit' | 'delete'; item: Recurring } | null>(null);
    const close = () => setOpen(null);

    const query = search.trim().toLowerCase();
    const shown = items.filter((item) => (type === 'all' || item.type === type)
        && (!query || [item.name, item.category?.name, item.subcategory, item.account?.name, item.note].join(' ').toLowerCase().includes(query)));
    const groups = [
        { title: 'Waiting for you', items: shown.filter(({ due }) => due) },
        { title: 'Coming up', items: shown.filter(({ due, status }) => !due && status === 'active') },
        { title: 'Paused', items: shown.filter(({ status }) => status === 'paused') },
        { title: 'Ended', items: shown.filter(({ status }) => status === 'completed') },
    ].filter((group) => group.items.length);

    const active = items.filter(({ status }) => status === 'active');
    const times = (kind: string) => active.filter((item) => item.type === kind).length;
    const month = (kind: string) => active.filter((item) => item.type === kind).reduce((total, item) => total + perMonth(item), 0);

    const visit = (success: string, error: string) => ({
        preserveScroll: true,
        preserveState: true,
        onStart: () => setBusy(true),
        onSuccess: (page: { props: Record<string, unknown> }) => { if (reportResult(page, success)) close(); },
        onError: () => notify.error(error),
        onFinish: () => setBusy(false),
    });
    const settle = (item: Recurring, add: boolean) => router.post(`/wallet/recurring/${item.id}/${add ? 'add' : 'skip'}`, { due: item.next }, visit(add ? `${item.name} added to your records` : `${item.name} skipped`, 'It could not be changed'));
    const pause = (item: Recurring) => router.put(`/wallet/recurring/${item.id}/status`, { status: item.status === 'paused' ? 'active' : 'paused' }, visit(`${item.name} ${item.status === 'paused' ? 'resumed' : 'paused'}`, 'It could not be changed'));

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Recurring" />
        <div className="bud-page">
            {items.length === 0 ? <>
                <h1 className="col-heading">Recurring</h1>
                <WalletEmpty label="Rent, internet, salary: add it once, and it is in your records every time." createLabel="Add a recurring transaction" onCreate={() => setOpen({ mode: 'new' })} />
            </> : <>
                <WalletCollectionToolbar title="Recurring" description={plural(items.length, 'income or expense', 'incomes and expenses')} item="recurring transaction" onCreate={() => setOpen({ mode: 'new' })}
                    controls={{ search, setSearch }} placeholder="Search recurring" filters={<CollectionDropdown label="Type" prefix="Type" value={type} onChange={setType} options={[
                        { value: 'all', label: 'Any' }, { value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' },
                    ]} />} />
                {active.length > 0 && <dl className="bud-totals recur-totals">
                    <div><dt>In a month<small>{plural(times('income'), 'income')}</small></dt><dd><Money value={month('income')} sign="+" /></dd></div>
                    <div><dt>Out a month<small>{plural(times('expense'), 'expense')}</small></dt><dd><Money value={month('expense')} sign="−" /></dd></div>
                    <div><dt>Left a month<small>In minus out</small></dt><dd><Money value={month('income') - month('expense')} /></dd></div>
                </dl>}
                {groups.length === 0 && <WalletEmpty label="Nothing matches these filters." />}
                {groups.map((group) => <section key={group.title} className="bud-group">
                    <h2>{group.title} <span>{group.items.length}</span></h2>
                    <div className="col-grid recur-grid">{group.items.map((item) => <Card key={item.id} item={item} busy={busy} onSettle={(add) => settle(item, add)} onPause={() => pause(item)}
                        onEdit={() => setOpen({ mode: 'edit', item })} onDelete={() => setOpen({ mode: 'delete', item })} />)}</div>
                </section>)}
            </>}
        </div>

        {open?.mode === 'new' && <RecurringForm onClose={close} />}
        {open?.mode === 'edit' && <RecurringForm item={open.item} onClose={close} />}
        {open?.mode === 'delete' && <ConfirmDialog title={`Delete ${open.item.name}?`} confirmLabel="Delete" processing={busy} onClose={close}
            onConfirm={() => router.delete(`/wallet/recurring/${open.item.id}`, visit(`${open.item.name} deleted`, 'It could not be deleted'))}>
            <p>No new transactions will be added. The ones already in your records stay.</p>
        </ConfirmDialog>}
    </AppLayout>;
}
