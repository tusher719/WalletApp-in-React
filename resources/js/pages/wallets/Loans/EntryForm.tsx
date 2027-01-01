import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { Money } from '../Dashboard/format';
import { WalletChoice, WalletField, WalletFields, WalletFormDialog } from '../WalletFormUI';
import { ENTRY_LABEL, methodOptions, today, type Entry, type Person } from './loans';

const signed = (type: string, amount: number) => (type === 'expense' ? amount : -amount);

/** Mount it only while open. Shows what the balance will be, so a wrong direction is noticed before saving. */
export default function EntryForm({ person, entry, onClose }: { person: Person; entry?: Entry; onClose: () => void }) {
    const initial = {
        transaction_id: person.id,
        // With an open debt the next entry is most likely a repayment.
        type: entry?.type ?? (person.balance > 0 ? 'income' : 'expense'),
        amount: entry ? String(entry.amount) : '',
        date: entry ? entry.date ?? '' : today(),
        payment_method: entry?.payment_method ?? 'cash',
        charge: entry?.charge ?? '',
        transaction_ref: entry?.transaction_ref ?? '',
        note: entry?.note ?? '',
    };
    const { data, setData, errors, post, put, transform, clearErrors, processing } = useForm(initial);
    const cash = data.payment_method === 'cash';

    const submit = (event: React.FormEvent) => {
        event.preventDefault();
        transform((values) => (cash ? { ...values, charge: '', transaction_ref: '' } : values));
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => { notify.success(entry ? 'Entry saved' : 'Entry added'); onClose(); },
        };
        if (entry) put(`/transactions/history/${entry.id}`, options);
        else post('/transactions/history', options);
    };

    const counted = !entry || entry.status === 'completed';
    const before = person.balance - (entry && counted ? signed(entry.type, entry.amount) : 0);
    const after = Math.round((before + (counted ? signed(data.type, Number(data.amount) || 0) : 0)) * 100) / 100;

    return <WalletFormDialog open onClose={onClose} title={entry ? 'Edit entry' : 'Add entry'} description="Money you gave or received."
        icon={person.icon ?? 'Wallet'} color={person.color ?? ''} name={person.name} status="active" onSubmit={submit}
        caption={after === 0 ? 'Settled' : <>{after > 0 ? 'Owes you' : 'You owe'} <Money value={after} sign="none" exact />{Number(data.amount) > 0 && ' after this'}</>}
        onReset={() => { clearErrors(); setData(initial); }} processing={processing} submitLabel={entry ? 'Save changes' : 'Add entry'}>
        {entry?.split && <p className="wallet-form-hint">{ENTRY_LABEL[entry.type]} <Money value={entry.amount} exact />, from {entry.split.name} in Split. Change the amount there.</p>}
        {errors.amount && entry?.split && <p className="wallet-form-error">{errors.amount}</p>}
        <WalletFields>
            {!entry?.split && <><WalletChoice label="Type" value={data.type} onChange={(value) => setData('type', value as Entry['type'])} error={errors.type}
                options={(['expense', 'income', ...(entry?.type === 'gift' ? ['gift' as const] : [])] as const).map((value) => ({ value, label: ENTRY_LABEL[value] }))} />
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" required data-autofocus placeholder="0" aria-label="Amount"
                    value={data.amount} onChange={(value) => setData('amount', value)} />
            </WalletField></>}
            <WalletField label="Date" error={errors.date}>
                <input className="wallet-form-input" type="date" required aria-label="Date" value={data.date} onChange={(event) => setData('date', event.target.value)} />
            </WalletField>
            <WalletChoice label="Method" value={data.payment_method} onChange={(value) => setData('payment_method', value)} options={methodOptions} error={errors.payment_method} />
            {!cash && <>
                <WalletField label="Fee (not counted)" error={errors.charge}>
                    <AmountInput className="wallet-form-input" placeholder="0" aria-label="Fee"
                        value={data.charge} onChange={(value) => setData('charge', value)} />
                </WalletField>
                <WalletField label="Reference (optional)" error={errors.transaction_ref}>
                    <input className="wallet-form-input" aria-label="Reference" maxLength={255} placeholder="e.g. TrxID" value={data.transaction_ref}
                        onChange={(event) => setData('transaction_ref', event.target.value)} />
                </WalletField>
            </>}
        </WalletFields>
        <WalletField label="Note (optional)" error={errors.note}>
            <textarea className="wallet-form-input" aria-label="Note" rows={2} maxLength={2000} value={data.note} onChange={(event) => setData('note', event.target.value)} />
        </WalletField>
    </WalletFormDialog>;
}
