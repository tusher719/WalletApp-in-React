import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { WalletField, WalletFormDialog, WalletSelect } from '../WalletFormUI';
import { eventUrl, taka, today, type Option, type SplitEvent } from './split';

const options = (items: Option[], icon: string) => items.map((item) => ({ value: item.id, label: item.name, icon: item.icon ?? icon, color: item.color ?? '#6b7f76' }));

/** Adds the user's own share to Records as one expense. */
export default function RecordForm({ event, accounts, categories, onClose }: { event: SplitEvent; accounts: Option[]; categories: Option[]; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, processing, reset } = useForm({ account_id: String(accounts[0]?.id ?? ''), category_id: '', transaction_date: event.date < today() ? event.date : today() });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData(key, value); };

    const save = (form: React.FormEvent) => {
        form.preventDefault();
        post(`${eventUrl(event)}/record`, {
            preserveScroll: true,
            onSuccess: () => { notify.success(`${taka(event.my_share)} added to Records`); onClose(); },
            onError: (messages) => notify.error('It was not added', Object.values(messages)[0]),
        });
    };

    return <WalletFormDialog open onClose={onClose} title="Add my share to Records" description={`One expense of ${taka(event.my_share)}. It leaves the balance of the account.`}
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel="Add to Records">
        <WalletSelect label="Account" value={data.account_id} onChange={(value) => change('account_id', value)} options={options(accounts, 'Wallet')} error={errors.account_id} />
        <WalletSelect label="Category" value={data.category_id} onChange={(value) => change('category_id', value)} options={options(categories, 'Tag')} error={errors.category_id} />
        <WalletField label="Date" error={errors.transaction_date}>
            <input className="wallet-form-input" type="date" required max={today()} aria-label="Date" value={data.transaction_date} onChange={(input) => change('transaction_date', input.target.value)} />
        </WalletField>
    </WalletFormDialog>;
}
