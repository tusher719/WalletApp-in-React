import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { WalletAppearance, WalletChoice, WalletField, WalletFields, WalletFormDialog, WalletName, WalletStatus } from '../WalletFormUI';
import { ENTRY_LABEL, methodOptions, today, type Person } from './loans';

const blank = () => ({
    name: '', icon: 'User', color: '#10b981', status: 'active', due_date: '', note: '',
    type: 'expense', amount: '', date: today(), payment_method: 'cash',
});

/** Mount it only while open; it starts from the given person. A new person can start with a first entry. */
export default function PersonForm({ person, onClose }: { person?: Person; onClose: () => void }) {
    const initial = person ? {
        ...blank(), name: person.name, icon: person.icon || 'Wallet', color: person.color || '#10b981',
        status: person.status, due_date: person.due_date ?? '', note: person.note ?? '',
    } : blank();
    const { data, setData, errors, post, put, clearErrors, processing } = useForm(initial);

    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(person ? `${data.name} saved` : `${data.name} added`);
                if (another) setData(blank());
                else onClose();
            },
        };
        if (person) put(`/transactions/${person.id}`, options);
        else post('/transactions', options);
    };

    const dueDate = <WalletField label="Due date (optional)" error={errors.due_date}>
        <input className="wallet-form-input" type="date" aria-label="Due date" value={data.due_date} onChange={(event) => setData('due_date', event.target.value)} />
    </WalletField>;

    const note = <WalletField label="Note (optional)" error={errors.note}>
        <input className="wallet-form-input" aria-label="Note" maxLength={255} value={data.note} onChange={(event) => setData('note', event.target.value)} />
    </WalletField>;

    return <WalletFormDialog open onClose={onClose} title={person ? 'Edit person' : 'Add person'}
        description={person ? 'To record money, add an entry instead.' : 'Someone you lent money to, or borrowed from.'}
        icon={data.icon} color={data.color} name={data.name} status={data.status} onSubmit={submit}
        onReset={() => { clearErrors(); setData(initial); }} processing={processing}
        submitLabel={person ? 'Save changes' : 'Add person'} onCreateAnother={person ? undefined : (event) => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.name} onChange={(value) => setData('name', value)} error={errors.name} placeholder="e.g. Rahim" />
            {person ? <>
                {dueDate}
                <WalletStatus value={data.status} onChange={(value) => setData('status', value)} error={errors.status} hint="Left out of the totals." />
            </> : <>
                <WalletChoice label="First entry" value={data.type} onChange={(value) => setData('type', value)} error={errors.type}
                    options={(['expense', 'income'] as const).map((value) => ({ value, label: ENTRY_LABEL[value] }))} />
                <WalletField label="Amount (optional)" error={errors.amount}>
                    <input className="wallet-form-input" type="number" inputMode="decimal" min="0.01" step="0.01" placeholder="0" aria-label="Amount"
                        value={data.amount} onChange={(event) => setData('amount', event.target.value)} />
                </WalletField>
                <WalletField label="Date" error={errors.date}>
                    <input className="wallet-form-input" type="date" aria-label="Date" required={!!data.amount} value={data.date} onChange={(event) => setData('date', event.target.value)} />
                </WalletField>
                <WalletChoice label="Method" value={data.payment_method} onChange={(value) => setData('payment_method', value)} options={methodOptions} error={errors.payment_method} />
            </>}
        </WalletFields>
        {person ? note : <WalletFields>{dueDate}{note}</WalletFields>}
        <WalletAppearance icon={data.icon} color={data.color} onIcon={(value) => setData('icon', value)}
            onColor={(value) => setData('color', value)} iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
