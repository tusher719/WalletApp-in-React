import { useForm } from '@inertiajs/react';
import { WalletFields, WalletFormDialog, WalletName, WalletStatus, WalletAppearance, WalletField } from '../WalletFormUI';
import { type Color, type Transaction } from './types';

const defaults = {
    name: '', icon: 'Wallet', color_id: '#10b981',
    status: 'active' as 'active' | 'inactive',
    target_amount: '', saved_amount: '', target_date: '', current_date: '', note: '',
};

export default function TransactionFormModal({ open, onClose, transaction, colors = [] }: {
    open: boolean; onClose: () => void; transaction?: Transaction; colors?: Color[];
}) {
    const initial = transaction ? {
        name: transaction.name || '',
        icon: transaction.icon || defaults.icon,
        color_id: transaction.color?.color_code
            || (/^#[0-9a-f]{6}$/i.test(String(transaction.color_id)) ? String(transaction.color_id) : '')
            || colors.find(color => String(color.id) === String(transaction.color_id))?.color_code
            || defaults.color_id,
        status: transaction.status || 'active',
        target_amount: transaction.target_amount || '',
        saved_amount: transaction.saved_amount || '',
        target_date: transaction.target_date?.split('T')[0] || '',
        current_date: transaction.current_date?.split('T')[0] || '',
        note: transaction.note || '',
    } : defaults;
    const { data, setData, setDefaults, reset, clearErrors, errors, post, put, processing } = useForm(initial);
    const restore = () => { setDefaults(initial); setData(initial); clearErrors(); };
    const submit = (event: React.FormEvent<HTMLFormElement>, another = false) => {
        event.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                if (another) { setData(defaults); clearErrors(); }
                else onClose();
            },
        };
        if (transaction) put(route('transactions.update', transaction.id), options);
        else post(route('transactions.store'), options);
    };

    return <WalletFormDialog open={open} onClose={onClose}
        title={transaction ? 'Edit transaction' : 'Create transaction'}
        description="Set up your savings goal, dates and appearance."
        icon={data.icon} color={data.color_id} name={data.name} status={data.status}
        onSubmit={submit} onReset={restore} processing={processing}
        submitLabel={transaction ? 'Save changes' : 'Create transaction'}
        onCreateAnother={transaction ? undefined : event => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.name} onChange={value => setData('name', value)} error={errors.name} placeholder="e.g. New car fund" />
            <WalletStatus value={data.status} onChange={value => setData('status', value as typeof data.status)} error={errors.status} />
        </WalletFields>
        <div className="wallet-form-section-title">Goal details</div>
        <div className="wallet-form-grid">
            {([
                ['target_amount', 'Target amount', 'number'],
                ['saved_amount', 'Saved amount', 'number'],
                ['target_date', 'Target date', 'date'],
                ['current_date', 'Current date', 'date'],
            ] as const).map(([field, label, type]) => (
                <WalletField key={field} label={label} error={errors[field]}>
                    <input className="wallet-form-input" aria-label={label} type={type}
                        min={type === 'number' ? 0 : undefined} step={type === 'number' ? '0.01' : undefined}
                        placeholder={type === 'number' ? '0.00' : undefined} value={data[field]}
                        onChange={event => setData(field, event.target.value)} />
                </WalletField>
            ))}
        </div>
        <WalletField label="Notes" error={errors.note}>
            <textarea className="wallet-form-input resize-y" aria-label="Notes" rows={3} value={data.note}
                placeholder="Add a note" onChange={event => setData('note', event.target.value)} />
        </WalletField>
        <WalletAppearance icon={data.icon} color={data.color_id} onIcon={value => setData('icon', value)}
            onColor={value => setData('color_id', value)} recentColors={colors.map(color => color.color_code)}
            iconError={errors.icon} colorError={errors.color_id} />
    </WalletFormDialog>;
}
