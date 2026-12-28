import ProgressBar from '@/components/ui/progress';
import Segmented from '@/components/ui/segmented';
import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { formatDate, formatRange, preferences } from '@/lib/preferences';
import type { BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router } from '@inertiajs/react';
import { ArrowRight, ChevronLeft, FileSpreadsheet, FileUp, Undo2, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/records.css';
import '../../../../css/import.css';
import { Money } from '../Dashboard/format';
import TransactionSelect from '../Records/components/Form/TransactionSelect';
import '../Records/components/Modals/transaction-modal.css';
import { CollectionDropdown, ItemIcon, plural } from '../WalletCollection';
import '../WalletFormUI.css';
import { FIELDS, formData, send, type Check, type Choices, type Column, type Status, type Type } from './fields';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Transactions', href: '/wallet/records' }, { title: 'Import', href: '/wallet/records/import' }];

interface Account { id: number; name: string; icon: string | null; color: string | null; status: string }
interface Category { id: number; name: string; type: Type; category_icon: string | null; color: string | null; status: string }
interface Past { id: number; file: string; date: string; count: number; left: number }

const TABS: { key: Status; label: string }[] = [{ key: 'ready', label: 'Ready' }, { key: 'duplicate', label: 'Already here' }, { key: 'problem', label: 'Left out' }];
const START: Omit<Choices, 'columns' | 'account_id'> = {
    expense_category_id: '', income_category_id: '', transfer_category_id: '', accounts: {}, categories: {}, date_order: '', positive: '', duplicates: false, keep_balances: false,
};

function Field({ label, hint, children }: { label: ReactNode; hint?: ReactNode; children: ReactNode }) {
    return <div className="wallet-form-field"><div className="wallet-form-label">{label}</div>{children}{hint && <p className="wallet-form-hint">{hint}</p>}</div>;
}

export default function Index({ accounts, categories, imports }: { accounts: Account[]; categories: Category[]; imports: Past[] }) {
    const [file, setFile] = useState<File | null>(null);
    const [columns, setColumns] = useState<Column[]>([]);
    const [choices, setChoices] = useState<Choices | null>(null);
    const [check, setCheck] = useState<Check | null>(null);
    const [error, setError] = useState('');
    const [busy, setBusy] = useState(false);
    const [saving, setSaving] = useState(false);
    const [over, setOver] = useState(false);
    const [tab, setTab] = useState<Status>('ready');
    const [undoing, setUndoing] = useState<Past | null>(null);

    const active = accounts.filter(({ status }) => status === 'active');
    const change = (patch: Partial<Choices>) => setChoices((current) => current && { ...current, ...patch });

    const open = async (next?: File) => {
        if (!next) return;
        setError('');
        if (next.size > 5 * 1024 * 1024) { setError('This file is too large. It can be up to 5 MB.'); return; }
        setBusy(true);
        try {
            const { columns: found } = await send<{ columns: Column[] }>('/wallet/records/import/columns', formData(next));
            const preferred = active.find(({ id }) => id === preferences().default_account_id) ?? (active.length === 1 ? active[0] : undefined);
            setFile(next);
            setColumns(found);
            setCheck(null);
            setTab('ready');
            setChoices({ ...START, columns: found.map(({ field }) => field ?? ''), account_id: preferred ? String(preferred.id) : '' });
        } catch (reason) {
            setError((reason as Error).message);
        } finally {
            setBusy(false);
        }
    };
    const reset = () => { setFile(null); setChoices(null); setCheck(null); setError(''); };

    const has = (...fields: string[]) => !!choices && fields.some((field) => choices.columns.includes(field));
    const complete = has('date') && has('amount', 'expense', 'income');

    // Every choice shows its result. The pause lets several quick ones go together.
    useEffect(() => {
        if (!file || !choices || !complete) return;
        const request = new AbortController();
        setBusy(true);
        const timer = window.setTimeout(async () => {
            try {
                setCheck(await send<Check>('/wallet/records/import/check', formData(file, choices), request.signal));
                setError('');
                setBusy(false);
            } catch (reason) {
                if (request.signal.aborted) return;
                setError((reason as Error).message);
                setBusy(false);
            }
        }, 250);
        return () => { window.clearTimeout(timer); request.abort(); };
    }, [file, choices, complete]);

    const pickField = (index: number, field: string) => {
        if (!choices) return;
        // A field belongs to one column.
        change({ columns: choices.columns.map((current, at) => (at === index ? field : field && current === field ? '' : current)) });
    };

    const save = () => {
        if (!file || !choices || !check) return;
        const count = check.counts.ready;
        router.post('/wallet/records/import', formData(file, choices), {
            onStart: () => setSaving(true),
            onFinish: () => setSaving(false),
            onSuccess: () => { notify.success(`${plural(count, 'transaction')} imported`); reset(); },
            onError: (messages) => notify.error('The file was not imported', Object.values(messages)[0]),
        });
    };
    const undo = (past: Past) => router.delete(`/wallet/records/import/${past.id}`, {
        preserveScroll: true,
        onStart: () => setSaving(true),
        onFinish: () => setSaving(false),
        onSuccess: () => { notify.success(`${past.file} undone`); setUndoing(null); },
        onError: () => notify.error('That did not work', 'Please try again.'),
    });

    const accountOptions = active.map(({ id, name, icon, color }) => ({ value: id, label: name, icon: icon ?? undefined, color: color ?? undefined }));
    const categoryOptions = (type: Type) => categories.filter((item) => item.status === 'active' && (type === 'transfer' || item.type === type))
        .map(({ id, name, category_icon, color }) => ({ value: String(id), label: name, icon: category_icon ?? 'Tag', color: color ?? undefined }));
    const accountName = (id: number | null) => accounts.find((item) => item.id === id)?.name;
    const rows = check?.rows[tab] ?? [];

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Import transactions" />
        <div className="dash imp-page">
            <header className="imp-title">
                <Link href="/wallet/records" className="account-back" aria-label="Back to transactions"><ChevronLeft aria-hidden="true" /></Link>
                <div><h1>Import transactions</h1><p>From a bank, another app, or a file you exported here. CSV or Excel, up to 2,000 rows.</p></div>
            </header>

            {!file || !choices ? <>
                <label className="dash-panel imp-drop" data-over={over || undefined} aria-busy={busy}
                    onDragOver={(event) => { event.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
                    onDrop={(event) => { event.preventDefault(); setOver(false); void open(event.dataTransfer.files[0]); }}>
                    <input type="file" accept=".csv,.xlsx,.txt,.tsv" disabled={busy} onChange={(event) => { void open(event.target.files?.[0]); event.target.value = ''; }} />
                    <FileUp aria-hidden="true" />
                    <strong>{busy ? 'Reading the file…' : 'Choose a file or drop it here'}</strong>
                    <span>Nothing is saved until you have seen the result.</span>
                    {error && <em role="alert">{error}</em>}
                </label>
                {imports.length > 0 && <section className="dash-panel imp-past">
                    <header className="dash-head"><h2>Earlier imports</h2></header>
                    <ul>{imports.map((past) => <li key={past.id}>
                        <FileSpreadsheet aria-hidden="true" />
                        <span>{past.file}<small>{formatDate(past.date)}, {plural(past.count, 'transaction')}{past.left < past.count && `, ${past.count - past.left} deleted since`}</small></span>
                        <button type="button" className="account-button" onClick={() => setUndoing(past)}><Undo2 aria-hidden="true" />Undo</button>
                    </li>)}</ul>
                </section>}
            </> : <>
                <div className="dash-panel imp-file">
                    <FileSpreadsheet aria-hidden="true" />
                    <span>{file.name}<small>{check ? plural(check.counts.ready + check.counts.duplicate + check.counts.problem, 'row') : plural(columns.length, 'column')}</small></span>
                    <button type="button" className="account-button" onClick={reset}><X aria-hidden="true" />Other file</button>
                </div>

                <div className="imp-layout">
                    <section className="dash-panel imp-columns">
                        <header className="dash-head"><h2>Columns</h2><span className="dash-share">What each one holds</span></header>
                        <ul>{columns.map(({ name, samples }, index) => <li key={index} data-off={!choices.columns[index] || undefined}>
                            <span>{name}<small>{samples.join(', ') || 'Empty'}</small></span>
                            <CollectionDropdown label={`Column ${name}`} value={choices.columns[index]} onChange={(field) => pickField(index, field)} options={FIELDS} />
                        </li>)}</ul>
                    </section>

                    <section className="dash-panel imp-choices">
                        <header className="dash-head"><h2>Choices</h2></header>
                        <Field label={has('account') ? 'Account when a row has none' : 'Account'}>
                            <TransactionSelect label="Account" value={choices.account_id} onChange={(account_id) => change({ account_id })} options={accountOptions} placeholder="Choose" searchPlaceholder="Search accounts..." emptyMessage="No accounts found" />
                        </Field>
                        {(check?.types ?? ['expense', 'income'] as Type[]).map((type) => {
                            const key = `${type}_category_id` as const;
                            return <Field key={type} label={`Category for ${type === 'expense' ? 'expenses' : type} without one`} hint={type === 'transfer' ? undefined : <>Your <Link href="/wallet/rules">category rules</Link> go first.</>}>
                                <TransactionSelect label={`Category for ${type}`} value={choices[key]} onChange={(value) => change({ [key]: value })} onClear={() => change({ [key]: '' })} options={categoryOptions(type)} placeholder="Choose" searchPlaceholder="Search categories..." />
                            </Field>;
                        })}
                        {check?.date_unsure && <Field label="Dates are written as">
                            <CollectionDropdown label="Dates are written as" value={check.date_order} onChange={(date_order) => change({ date_order })} options={[{ value: 'dmy', label: 'Day first, 31/12/2026' }, { value: 'mdy', label: 'Month first, 12/31/2026' }]} />
                        </Field>}
                        {check?.signed && <Field label="Amounts without a minus are">
                            <CollectionDropdown label="Amounts without a minus are" value={check.positive} onChange={(positive) => change({ positive })} options={[{ value: 'expense', label: 'Expenses' }, { value: 'income', label: 'Income' }]} />
                        </Field>}
                        <Field label="Balance of your accounts" hint={choices.keep_balances ? 'For older transactions that today’s balance already includes.' : 'Each account goes up or down with its new transactions.'}>
                            <CollectionDropdown label="Balance of your accounts" value={choices.keep_balances ? 'keep' : 'change'} onChange={(value) => change({ keep_balances: value === 'keep' })}
                                options={[{ value: 'change', label: 'Changes with them' }, { value: 'keep', label: 'Stays as it is now' }]} />
                        </Field>
                        {!!check && (check.counts.duplicate > 0 || choices.duplicates) && <label className="imp-check"><input type="checkbox" checked={choices.duplicates} onChange={(event) => change({ duplicates: event.target.checked })} />Also import those already here</label>}
                    </section>
                </div>

                {check && (check.unknown.accounts.length > 0 || check.unknown.categories.length > 0) && <section className="dash-panel imp-names">
                    <header className="dash-head"><h2>New names in the file</h2><span className="dash-share">Say what they are in this app</span></header>
                    <ul>
                        {check.unknown.accounts.map(({ key, name, count }) => <li key={`a${key}`}>
                            <span>{name}<small>Account, {plural(count, 'time')}</small></span><ArrowRight aria-hidden="true" />
                            <TransactionSelect label={`Account for ${name}`} value={choices.accounts[key] ?? ''} onChange={(value) => change({ accounts: { ...choices.accounts, [key]: value } })} options={accountOptions} placeholder="Choose account" searchPlaceholder="Search accounts..." />
                        </li>)}
                        {check.unknown.categories.map(({ key, name, type, count }) => <li key={`c${key}`}>
                            <span>{name}<small>{type[0].toUpperCase() + type.slice(1)} category, {plural(count, 'time')}</small></span><ArrowRight aria-hidden="true" />
                            <TransactionSelect label={`Category for ${name}`} value={choices.categories[key] ?? 'new'} onChange={(value) => change({ categories: { ...choices.categories, [key]: value } })}
                                options={[{ value: 'new', label: 'Add as a new category' }, ...categoryOptions(type)]} placeholder="Choose" searchPlaceholder="Search categories..." />
                        </li>)}
                    </ul>
                </section>}

                <section className="dash-panel imp-result" aria-busy={busy}>
                    {!complete ? <p className="dash-empty">Choose which column has the {has('date') ? 'amount' : 'date'} to see the result.</p> : !check ? error ? <p className="dash-empty" role="alert">{error}</p> : <div className="imp-wait"><ProgressBar label="Reading the rows" /><p>Reading the rows…</p></div> : <>
                        <header className="dash-head">
                            <Segmented label="Rows to show" value={tab} onChange={setTab} options={TABS.map(({ key, label }) => ({ value: key, label: `${label} ${check.counts[key]}` }))} />
                            {check.from && check.to && <span className="dash-share">{formatRange(check.from, check.to)}</span>}
                        </header>
                        {error && <p className="imp-error" role="alert">{error}</p>}
                        {rows.length === 0 ? <p className="dash-empty">{tab === 'ready' ? choices.account_id ? 'No row is ready yet. See why under Left out.' : 'Choose the account these transactions belong to.' : tab === 'duplicate' ? 'None of these are in your transactions yet.' : 'No row has a problem.'}</p> : <ul>
                            {rows.map((row) => {
                                const category = categories.find(({ id }) => id === row.category_id);
                                return <li key={row.line}>
                                    <ItemIcon icon={category?.category_icon ?? 'Tag'} color={category?.color ?? undefined} small />
                                    <div>
                                        <strong>{category?.name ?? row.new_category ?? 'No category'}{row.new_category && <small>New</small>}{row.by_rule && <small>By rule</small>}{row.state !== 'completed' && <small>{row.state === 'pending' ? 'Pending' : 'Cancelled'}</small>}</strong>
                                        <p>{[row.date ? formatDate(row.date) : null, [accountName(row.account_id), accountName(row.to_account_id)].filter(Boolean).join(' to '), row.note].filter(Boolean).join(', ')}</p>
                                        {row.message && tab === 'problem' && <em>Line {row.line}: {row.message}</em>}
                                    </div>
                                    {row.amount > 0 && <b className={row.type === 'income' ? 'is-good' : row.type === 'expense' ? 'is-bad' : undefined}><Money value={row.amount} sign={row.type === 'income' ? '+' : row.type === 'expense' ? '−' : 'none'} exact /></b>}
                                </li>;
                            })}
                        </ul>}
                        {check.counts[tab] > rows.length && <p className="imp-more">And {plural(check.counts[tab] - rows.length, 'more row')}</p>}
                    </>}
                </section>

                {check && complete && <footer className="dash-panel imp-save">
                    <p>{check.counts.ready > 0 ? <><Money value={check.income} sign="+" /> income and <Money value={check.expense} sign="−" /> expenses</> : 'Nothing to import yet'}</p>
                    <button type="button" className="rec-button" data-primary disabled={busy || saving || !check.counts.ready || !!error} onClick={save}>{saving ? 'Importing…' : `Import ${plural(check.counts.ready, 'transaction')}`}</button>
                </footer>}
            </>}
        </div>

        {undoing && <ConfirmDialog title={`Undo ${undoing.file}?`} confirmLabel="Undo import" processing={saving} onConfirm={() => undo(undoing)} onClose={() => setUndoing(null)}>
            <p><strong>{plural(undoing.left, 'transaction')}</strong> from this file will be deleted, also the ones you changed since. Your balances go back with them. Categories that were added stay.</p>
        </ConfirmDialog>}
    </AppLayout>;
}
