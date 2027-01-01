import AmountInput from '@/components/AmountInput';
import { ReceiptField, receiptData, type ReceiptChange } from '@/components/Receipt';
import { preferences } from '@/lib/preferences';
import { currentQuery } from '@/hooks/useFilters';
import { reportResult } from '@/hooks/useRecords';
import { matchRule, type CategoryRule } from '@/lib/category-rules';
import type { SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { router, usePage } from '@inertiajs/react';
import { DatePickerInput } from '@mantine/dates';
import dayjs from 'dayjs';
import { ArrowDownLeft, ArrowRight, ArrowRightLeft, ArrowUpRight, Calendar } from 'lucide-react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { Money, dayTitle } from '../../../Dashboard/format';
import type { Category, Named, WalletRecord } from '../../types';
import Calculator from './Calculator';
import TransactionSelect from './TransactionSelect';

type Type = WalletRecord['type'];
type WithStatus<T> = T & { status?: string };
type FormAccount = Named & { amount: number | string; account_type: string };
type FormCategory = WithStatus<Omit<Category, 'subcategories'>> & { subcategories?: WithStatus<NonNullable<Category['subcategories']>[number]>[] };

export interface FormLists {
    accounts: FormAccount[];
    categories: FormCategory[];
    tags: WithStatus<Named>[];
    noteSuggestions?: string[];
}

export interface Template {
    id: number; name: string; icon?: string; color?: string; type: string; default_amount?: number | string | null;
    account?: { id: number } | null; to_account?: { id: number } | null; category?: { id: number } | null; subcategory?: { id: number } | null;
    default_note?: string | null; payment_method?: string | null; is_favorite: boolean; usage_count: number; tags?: { id: number }[];
}

interface Values {
    type: Type; amount: string; account_id: string; to_account_id: string; category_id: string; subcategory_id: string;
    transaction_date: string; transaction_time: string; note: string; payment_method: string; reference_number: string;
    transfer_fee: string; status: string; tags: number[];
}

const TYPES = [
    { value: 'expense', label: 'Expense', icon: ArrowUpRight },
    { value: 'income', label: 'Income', icon: ArrowDownLeft },
    { value: 'transfer', label: 'Transfer', icon: ArrowRightLeft },
] as const;
export const PAYMENT_METHODS = [
    { value: 'cash', label: 'Cash' }, { value: 'card', label: 'Card' }, { value: 'bank_transfer', label: 'Bank transfer' },
    { value: 'mobile_banking', label: 'Mobile banking' }, { value: 'check', label: 'Check' }, { value: 'other', label: 'Other' },
];
const STATUSES = [{ value: 'completed', label: 'Completed' }, { value: 'pending', label: 'Pending' }, { value: 'cancelled', label: 'Cancelled' }];
const WITH_FEE = ['bank', 'card', 'mobile', 'investment', 'other'];
const REMEMBERED = { account_id: 'record_last_account_id', category_id: 'record_last_category_id', payment_method: 'record_last_payment_method' } as const;

const text = (value: unknown) => (value === null || value === undefined ? '' : String(value));
const now = () => ({ transaction_date: dayjs().format('YYYY-MM-DD'), transaction_time: dayjs().format('HH:mm') });

/** `again`: for a new transaction like this one, so with today's date and without its reference. */
export const recordValues = (record: WalletRecord, again = false): Values => ({
    type: record.type,
    amount: text(Number(record.amount)),
    account_id: text(record.account?.id),
    to_account_id: text(record.to_account?.id),
    category_id: text(record.category?.id),
    subcategory_id: text(record.subcategory?.id),
    transaction_date: record.transaction_date,
    transaction_time: record.transaction_time?.slice(0, 5) || '00:00',
    note: text(record.note),
    payment_method: text(record.payment_method),
    reference_number: text(record.reference_number),
    transfer_fee: Number(record.transfer_fee) ? text(Number(record.transfer_fee)) : '',
    status: record.status,
    tags: record.tags.map(({ id }) => id),
    ...(again && { ...now(), reference_number: '', status: 'completed' }),
});

const templateValues = (template: Template): Partial<Values> => ({
    type: (template.type as Type) || 'expense',
    amount: Number(template.default_amount) ? text(Number(template.default_amount)) : '',
    account_id: text(template.account?.id),
    to_account_id: text(template.to_account?.id),
    category_id: text(template.category?.id),
    subcategory_id: text(template.subcategory?.id),
    note: text(template.default_note),
    payment_method: text(template.payment_method),
    tags: (template.tags ?? []).map(({ id }) => id),
});

/** What a transaction does to each account. The same rules as RecordService::updateAccountBalances(). */
function effects(values?: Values): Record<string, number> {
    if (values?.status !== 'completed') return {};
    const amount = Number(values.amount) || 0;
    if (values.type === 'income') return { [values.account_id]: amount };
    const change = { [values.account_id]: -(amount + (Number(values.transfer_fee) || 0)) };
    return values.type === 'transfer' && values.to_account_id ? { ...change, [values.to_account_id]: amount } : change;
}

function Field({ label, error, wide, children }: { label: string; error?: string; wide?: boolean; children: ReactNode }) {
    return <div className="tm-field" data-wide={wide || undefined} data-invalid={!!error || undefined}>
        <span>{label}</span>
        {children}
        {error && <p role="alert">{error}</p>}
    </div>;
}

export default function RecordForm({ accounts, categories, tags, noteSuggestions = [], template, initial, recordId, receipt, onSuccess, onCancel }: FormLists & {
    template?: Template | null;
    /** The transaction to change or to copy. */
    initial?: Values;
    recordId?: number;
    /** The photo of the bill it has already. */
    receipt?: string | null;
    onSuccess: () => void;
    onCancel: () => void;
}) {
    const editing = recordId !== undefined;
    /** Archived and inactive items stay out of the menus, unless the transaction already uses them. */
    const usable = (item: { id: number; status?: string }, ...current: (string | number | undefined)[]) =>
        !item.status || item.status === 'active' || current.map(String).includes(String(item.id));
    const fits = (category: FormCategory, type: Type) => type === 'transfer' || category.type === type;

    const [values, setValues] = useState<Values>(() => {
        if (initial) return initial;
        const last = (key: keyof typeof REMEMBERED) => localStorage.getItem(REMEMBERED[key]) ?? '';
        // The account chosen in Settings, or else the one used last.
        const preferred = accounts.find((item) => item.id === preferences().default_account_id && usable(item));
        return {
            type: 'expense', amount: '', to_account_id: '', subcategory_id: '', note: '', reference_number: '', transfer_fee: '', status: 'completed', tags: [], ...now(),
            account_id: preferred ? String(preferred.id) : accounts.some(({ id }) => String(id) === last('account_id')) ? last('account_id') : '',
            category_id: categories.some((category) => String(category.id) === last('category_id') && usable(category) && fits(category, 'expense')) ? last('category_id') : '',
            payment_method: last('payment_method'),
            ...(template && templateValues(template)),
        };
    });
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [photo, setPhoto] = useState<ReceiptChange>();
    const [saving, setSaving] = useState(false);
    const [suggesting, setSuggesting] = useState(false);
    const rules = (usePage<SharedData>().props.globalTransactionData as { rules?: CategoryRule[] } | null)?.rules ?? [];
    /** A category from the user, a template or an old transaction stays; the one used last may be replaced by a rule. */
    const [chosen, setChosen] = useState(!!initial || !!template?.category);
    const [byRule, setByRule] = useState(false);
    const form = useRef<HTMLFormElement>(null);

    // Choosing a template fills in its values and keeps the date.
    const [applied, setApplied] = useState(template?.id);
    if (template?.id !== applied) {
        setApplied(template?.id);
        if (template) {
            setValues({ ...values, ...templateValues(template) });
            setChosen(!!template.category);
            setByRule(false);
        }
    }

    const change = <K extends keyof Values>(key: K, value: Values[K]) => {
        if (key in REMEMBERED && value) localStorage.setItem(REMEMBERED[key as keyof typeof REMEMBERED], String(value));
        const next = { ...values, [key]: value };
        const rule = !chosen && (key === 'note' || key === 'type') && next.type !== 'transfer'
            ? matchRule(rules, next.note, ({ category_id }) => categories.some((item) => item.id === category_id && item.type === next.type && usable(item))) : undefined;
        if (key === 'category_id') setChosen(true);
        if (key === 'category_id' || key === 'subcategory_id' || key === 'type' || rule) setByRule(!!rule);
        setErrors((current) => ({ ...current, [key]: '', ...(rule && { category_id: '' }) }));
        setValues((current) => {
            const next = { ...current, [key]: value };
            if (key === 'category_id') next.subcategory_id = '';
            if (key === 'account_id' && value === current.to_account_id) next.to_account_id = '';
            if (key === 'payment_method' && value === 'cash') next.reference_number = '';
            if (key === 'type') {
                if (value !== 'transfer') Object.assign(next, { to_account_id: '', transfer_fee: '' });
                const category = categories.find(({ id }) => String(id) === current.category_id);
                if (category && !fits(category, value as Type)) Object.assign(next, { category_id: '', subcategory_id: '' });
            }
            if (rule) Object.assign(next, { category_id: text(rule.category_id), subcategory_id: text(rule.subcategory_id) });
            return next;
        });
    };

    const transfer = values.type === 'transfer';
    const account = accounts.find(({ id }) => String(id) === values.account_id);
    const byBank = !!values.payment_method && values.payment_method !== 'cash';
    const hasFee = !!account && WITH_FEE.includes(account.account_type) && (transfer || byBank);
    const sent: Values = hasFee ? values : { ...values, transfer_fee: '' };
    const subcategories = (categories.find(({ id }) => String(id) === values.category_id)?.subcategories ?? [])
        .filter((item) => usable(item, initial?.subcategory_id, values.subcategory_id));
    const typed = values.note.trim().toLowerCase();
    const suggestions = suggesting && typed ? noteSuggestions.filter((note) => note.toLowerCase().includes(typed) && note.toLowerCase() !== typed).slice(0, 5) : [];

    const accountOptions = accounts.map(({ id, name, color, icon, amount }) => ({ value: id, label: name, color, icon, description: `৳${Number(amount).toLocaleString('en-BD')}` }));

    // The balance shown is the current one, so an edited transaction is already part of it.
    const before = editing ? effects(initial) : {};
    const after = effects(sent);
    const balances = accounts.filter(({ id }) => id === account?.id || String(id) === values.to_account_id || before[id])
        .sort((a, b) => Number(b.id === account?.id) - Number(a.id === account?.id))
        .map((item) => ({ ...item, amount: Number(item.amount), next: Number(item.amount) - (before[item.id] ?? 0) + (after[item.id] ?? 0) }));

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const missing = {
            amount: Number(values.amount) > 0 ? '' : 'Enter an amount above 0',
            account_id: values.account_id ? '' : 'Choose an account',
            to_account_id: !transfer || values.to_account_id ? '' : 'Choose where the money goes',
            category_id: values.category_id ? '' : 'Choose a category',
            transaction_time: values.transaction_time ? '' : 'Enter the time',
        };
        setErrors(missing);
        if (Object.values(missing).some(Boolean)) {
            if (missing.amount) form.current?.querySelector<HTMLInputElement>('#amount')?.focus();
            return;
        }

        const data = {
            ...Object.fromEntries(Object.entries(sent).map(([key, value]) => [key, value === '' ? null : value])),
            template_id: template?.id ?? null,
            _filters: currentQuery(),
            ...receiptData(photo),
            // A file can only be sent with POST, and an empty list not at all.
            ...(photo && { ...(editing && { _method: 'put' }), ...(!sent.tags.length && { tags: null }) }),
        };
        // A failed save keeps the form open with everything typed in it.
        const failed = (page: { props: { errors?: object; flash?: unknown } }) =>
            Object.keys(page.props.errors ?? {}).length > 0 || !!(page.props.flash as { error?: string } | undefined)?.error;
        router[editing && !photo ? 'put' : 'post'](editing ? route('record.update', recordId) : route('record.store'), data as never, {
            preserveState: failed,
            preserveScroll: (page) => editing || failed(page),
            onStart: () => setSaving(true),
            onSuccess: (page) => { if (reportResult(page, editing ? 'Transaction updated' : 'Transaction added')) onSuccess(); },
            onError: (messages) => {
                setErrors(messages);
                notify.error('The transaction was not saved', Object.values(messages)[0]);
            },
            onFinish: () => setSaving(false),
        });
    };

    return <form ref={form} className="tm-form" data-type={values.type} onSubmit={submit} noValidate>
        <div className="tm-body">
            <div className="tm-types" role="group" aria-label="Type">
                {TYPES.map(({ value, label, icon: Icon }) => <button key={value} type="button" data-type={value} aria-pressed={values.type === value} onClick={() => change('type', value)}>
                    <Icon aria-hidden="true" />{label}
                </button>)}
            </div>

            <div className="tm-amount" data-invalid={!!errors.amount || undefined}>
                <label htmlFor="amount">Amount</label>
                <div>
                    <span aria-hidden="true">৳</span>
                    <AmountInput id="amount" placeholder="0" value={values.amount}
                        autoFocus={!editing && matchMedia('(hover: hover)').matches} onChange={(value) => change('amount', value)} />
                    <Calculator amount={values.amount} onInsert={(amount) => change('amount', amount)} />
                </div>
                {errors.amount && <p role="alert">{errors.amount}</p>}
                {values.status !== 'completed' && <p>{values.status === 'pending' ? 'Not counted in your balance until it is completed' : 'Cancelled, so not counted in your balance'}</p>}
                {!errors.amount && (values.status === 'completed' || Object.keys(before).length > 0) && balances.map((item) => <p key={item.id}>
                        {item.name} <Money value={item.amount} exact />
                        {Math.abs(item.next - item.amount) > 0.004 && <><ArrowRight aria-label="becomes" /><strong data-low={item.next < 0 || undefined}><Money value={item.next} exact /></strong></>}
                    </p>)}
            </div>

            <div className="tm-fields">
                <Field label={transfer ? 'From' : 'Account'} error={errors.account_id}>
                    <TransactionSelect label="Account" value={values.account_id} onChange={(id) => change('account_id', id)} options={accountOptions}
                        placeholder="Choose" searchPlaceholder="Search accounts..." emptyMessage="No accounts found" />
                </Field>
                {transfer && <Field label="To" error={errors.to_account_id}>
                    <TransactionSelect label="Destination account" value={values.to_account_id} onChange={(id) => change('to_account_id', id)}
                        options={accountOptions.filter(({ value }) => String(value) !== values.account_id)}
                        placeholder="Choose" searchPlaceholder="Search accounts..." emptyMessage="No other accounts" />
                </Field>}
                <Field label="Category" error={errors.category_id} wide={transfer && !subcategories.length}>
                    <TransactionSelect label="Category" value={values.category_id} onChange={(id) => change('category_id', id)}
                        options={categories.filter((category) => usable(category, initial?.category_id, values.category_id) && fits(category, values.type))
                            .map(({ id, name, category_icon, color }) => ({ value: id, label: name, icon: category_icon || 'Tag', color }))}
                        placeholder="Choose" searchPlaceholder="Search categories..." emptyMessage="No categories found" />
                    {byRule && <small className="tm-rule">Chosen from your note</small>}
                </Field>
                {subcategories.length > 0 && <Field label="Subcategory" error={errors.subcategory_id} wide={!transfer}>
                    <TransactionSelect label="Subcategory" value={values.subcategory_id} onChange={(id) => change('subcategory_id', id)} onClear={() => change('subcategory_id', '')}
                        options={subcategories.map(({ id, name, subcat_icon, color }) => ({ value: id, label: name, icon: subcat_icon || 'Tag', color }))}
                        placeholder="Optional" searchPlaceholder="Search subcategories..." />
                </Field>}
                <Field label="Date" error={errors.transaction_date}>
                    {/* Inside the dialog, because everything beside it is switched off while it is open. */}
                    <DatePickerInput aria-label="Date" value={values.transaction_date} maxDate={dayjs().format('YYYY-MM-DD')} firstDayOfWeek={preferences().week_start}
                        onChange={(date) => date && change('transaction_date', date)} valueFormatter={({ date }) => (typeof date === 'string' ? dayTitle(date) : '')}
                        leftSection={<Calendar size={16} aria-hidden="true" />} popoverProps={{ withinPortal: false }} />
                </Field>
                <Field label="Time" error={errors.transaction_time}>
                    <input type="time" aria-label="Time" value={values.transaction_time} onChange={(event) => change('transaction_time', event.target.value)} />
                </Field>
                <Field label="Status" error={errors.status}>
                    <TransactionSelect label="Status" value={values.status} onChange={(status) => change('status', status)} options={STATUSES} placeholder="Choose" />
                </Field>
                <Field label="Payment method" error={errors.payment_method}>
                    <TransactionSelect label="Payment method" value={values.payment_method} onChange={(method) => change('payment_method', method)} onClear={() => change('payment_method', '')}
                        options={PAYMENT_METHODS} placeholder="Optional" />
                </Field>
                {hasFee && <Field label={transfer ? 'Transfer fee' : 'Transaction fee'} error={errors.transfer_fee} wide={!byBank}>
                    <AmountInput aria-label="Fee" placeholder="Optional" value={values.transfer_fee} onChange={(value) => change('transfer_fee', value)} />
                </Field>}
                {byBank && <Field label="Reference number" error={errors.reference_number} wide={!hasFee}>
                    <input aria-label="Reference number" placeholder="Optional" maxLength={100} value={values.reference_number} onChange={(event) => change('reference_number', event.target.value)} />
                </Field>}
                {tags.length > 0 && <Field label="Tags" error={errors.tags} wide>
                    <TransactionSelect label="Tags" multiple value={values.tags.map(String)} onClear={() => change('tags', [])}
                        onChange={(id) => change('tags', values.tags.includes(Number(id)) ? values.tags.filter((tag) => tag !== Number(id)) : [...values.tags, Number(id)])}
                        options={tags.filter((tag) => usable(tag, ...(initial?.tags ?? []), ...values.tags)).map(({ id, name, color }) => ({ value: id, label: name, color }))}
                        placeholder="Optional" searchPlaceholder="Search tags..." />
                </Field>}
                <Field label="Note" error={errors.note} wide>
                    <textarea aria-label="Note" rows={2} maxLength={1000} placeholder="Optional" value={values.note} onBlur={() => setSuggesting(false)}
                        onChange={(event) => { change('note', event.target.value); setSuggesting(true); }} />
                    {suggestions.length > 0 && <div className="tm-notes" role="group" aria-label="Notes used before">
                        {/* Pressing would first take the focus from the note and close this list. */}
                        {suggestions.map((note) => <button key={note} type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { change('note', note); setSuggesting(false); }}>{note}</button>)}
                    </div>}
                </Field>
                <Field label="Bill" error={errors.receipt} wide>
                    <ReceiptField saved={receipt} photo={photo} title={values.note.trim() || 'this transaction'} onChange={(next) => { setPhoto(next); setErrors((current) => ({ ...current, receipt: '' })); }} />
                </Field>
            </div>
        </div>

        <footer className="tm-footer">
            <button type="button" onClick={onCancel}>Cancel</button>
            <button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Save changes' : `Add ${values.type}`}</button>
        </footer>
    </form>;
}
