import type { SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { useForm, usePage } from '@inertiajs/react';
import dayjs from 'dayjs';
import { formatDate, preferences } from '@/lib/preferences';
import TransactionSelect from '../Records/components/Form/TransactionSelect';
import { WalletChoice, WalletField, WalletFields, WalletFormDialog, WalletName } from '../WalletFormUI';
import { UNITS, type Frequency, type Recurring } from './recurring';

interface Named { id: number; name: string; status: string; icon?: string | null; color?: string | null; type?: string; category_icon?: string | null; subcat_icon?: string | null; subcategories?: Named[] }

/** Adds a recurring transaction, or edits `item`. */
export default function RecurringForm({ item, onClose }: { item?: Recurring; onClose: () => void }) {
    const { accounts = [], categories = [] } = (usePage<SharedData>().props.globalTransactionData ?? {}) as { accounts?: Named[]; categories?: Named[] };
    const today = dayjs().format('YYYY-MM-DD');
    const usual = accounts.find(({ id, status }) => id === preferences().default_account_id && status === 'active');
    const { data, setData, errors, clearErrors, post, put, processing, reset, transform } = useForm({
        name: item?.name ?? '', type: item?.type ?? 'expense' as string, amount: item ? String(item.amount) : '',
        account_id: String(item?.account_id ?? usual?.id ?? ''), category_id: String(item?.category_id ?? ''), subcategory_id: String(item?.subcategory_id ?? ''),
        frequency: item?.frequency ?? 'monthly' as Frequency, frequency_interval: String(item?.interval ?? 1),
        next_occurrence: item?.next ?? today, end_date: item?.end ?? '', auto_create: item?.auto_create === false ? 'ask' : 'auto', note: item?.note ?? '',
    });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData((current) => ({ ...current, [key]: value })); };

    const usable = ({ id, status }: Named, current: string) => status === 'active' || String(id) === current;
    const options = (list: Named[], current: string) => list.filter((one) => usable(one, current))
        .map(({ id, name, icon, category_icon, subcat_icon, color }) => ({ value: id, label: name, icon: icon ?? category_icon ?? subcat_icon ?? undefined, color: color ?? undefined }));
    const subcategories = options(categories.find(({ id }) => String(id) === data.category_id)?.subcategories ?? [], data.subcategory_id);
    const count = Number(data.frequency_interval) || 1;

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        transform((values) => ({ ...values, auto_create: values.auto_create === 'auto' }) as never);
        const added = !item && data.auto_create === 'auto' && data.next_occurrence === today;
        const visit = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { notify.success(`${data.name} ${item ? 'saved' : 'added'}`, added ? 'The transaction for today is in your records.' : undefined); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('It was not saved', Object.values(messages)[0]),
        };
        if (item) put(`/wallet/recurring/${item.id}`, visit);
        else post('/wallet/recurring', visit);
    };

    return <WalletFormDialog open onClose={onClose} title={item ? 'Edit recurring' : 'New recurring'} description="An income or expense that comes back, like rent or salary."
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={item ? 'Save changes' : 'Add recurring'}>
        <WalletName value={data.name} onChange={(name) => change('name', name)} error={errors.name} placeholder="e.g. House rent" />
        <WalletFields>
            <WalletField label="Amount" error={errors.amount}>
                <input className="wallet-form-input" type="number" inputMode="decimal" min="0.01" max="9999999999" step="0.01" required aria-label="Amount" placeholder="0" value={data.amount} onChange={(event) => change('amount', event.target.value)} />
            </WalletField>
            <WalletChoice label="Type" value={data.type} error={errors.type} options={[{ value: 'expense', label: 'Expense' }, { value: 'income', label: 'Income' }]}
                onChange={(type) => { clearErrors(); if (type !== data.type) setData((current) => ({ ...current, type, category_id: '', subcategory_id: '' })); }} />
            <WalletField label="Account" error={errors.account_id}>
                <TransactionSelect label="Account" value={data.account_id} options={options(accounts, data.account_id)} placeholder="Choose" searchPlaceholder="Search accounts..." onChange={(value) => change('account_id', value)} />
            </WalletField>
            <WalletField label="Category" error={errors.category_id}>
                <TransactionSelect label="Category" value={data.category_id} options={options(categories.filter(({ type }) => type === data.type), data.category_id)} placeholder="Choose" searchPlaceholder="Search categories..."
                    onChange={(value) => { clearErrors('category_id'); setData((current) => ({ ...current, category_id: value, subcategory_id: '' })); }} />
            </WalletField>
        </WalletFields>
        {subcategories.length > 0 && <WalletField label="Subcategory" error={errors.subcategory_id}>
            <TransactionSelect label="Subcategory" value={data.subcategory_id} options={subcategories} placeholder="None" searchPlaceholder="Search subcategories..." onChange={(value) => change('subcategory_id', value)} onClear={() => change('subcategory_id', '')} />
        </WalletField>}
        <div className="wallet-form-pairs">
            <WalletField label="Comes back every" error={errors.frequency_interval ?? errors.frequency}>
                <div className="recur-every">
                    <input className="wallet-form-input" type="number" inputMode="numeric" min="1" max="99" required aria-label="How many" value={data.frequency_interval} onChange={(event) => change('frequency_interval', event.target.value)} />
                    <WalletChoice label="Unit" value={data.frequency} onChange={(value) => change('frequency', value)}
                        options={Object.entries(UNITS).map(([value, unit]) => ({ value, label: count === 1 ? unit : `${unit}s` }))} />
                </div>
            </WalletField>
            <WalletChoice label="On the day" value={data.auto_create} onChange={(value) => change('auto_create', value)} error={errors.auto_create}
                options={[{ value: 'auto', label: 'Add it for me' }, { value: 'ask', label: 'Ask me first' }]} />
            <WalletField label={item ? 'Next one' : 'First one'} error={errors.next_occurrence}>
                <input className="wallet-form-input" type="date" required aria-label={item ? 'Next one' : 'First one'} min={item && item.next < today ? item.next : today} value={data.next_occurrence} onChange={(event) => change('next_occurrence', event.target.value)} />
            </WalletField>
            <WalletField label="Last day" error={errors.end_date}>
                <input className="wallet-form-input" type="date" aria-label="Last day" min={data.next_occurrence} value={data.end_date} onChange={(event) => change('end_date', event.target.value)} />
            </WalletField>
        </div>
        <p className="wallet-form-hint">{data.end_date ? `It stops after ${formatDate(data.end_date)}.` : 'Leave the last day empty if it has no end.'}</p>
        <WalletField label="Note" error={errors.note}>
            <input className="wallet-form-input" aria-label="Note" maxLength={1000} placeholder="Optional, the name is used without one" value={data.note} onChange={(event) => change('note', event.target.value)} />
        </WalletField>
    </WalletFormDialog>;
}
