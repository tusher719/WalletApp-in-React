import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { WalletAppearance, WalletChoice, WalletField, WalletFields, WalletFormDialog, WalletName, WalletStatus } from '../WalletFormUI';
import { AccountMoney, TYPES, typeOptions, type Account } from './accounts';

const blank = { name: '', account_type: 'cash', amount: '', currency: 'BDT', icon: TYPES.cash.icon, color: '#10b981', status: 'active' };
const currencies = ['BDT', 'USD', 'EUR'];

/** Mount it only while open; it starts from the given account. */
export default function AccountForm({ account, onClose }: { account?: Account; onClose: () => void }) {
    const initial = account ? {
        name: account.name, account_type: account.account_type, amount: String(account.amount), currency: account.currency,
        icon: account.icon || TYPES[account.account_type].icon, color: account.color || blank.color, status: account.status as string,
    } : blank;
    const { data, setData, errors, post, put, transform, clearErrors, processing } = useForm(initial);
    const amount = Number(data.amount) || 0;

    const submit = (event: React.FormEvent, another = false) => {
        event.preventDefault();
        transform((values) => ({ ...values, amount: values.amount || '0' }));
        const options = {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                notify.success(account ? `${data.name} saved` : `${data.name} created`);
                if (another) setData(blank);
                else onClose();
            },
        };
        if (account) put(`/account/update/${account.slug}`, options);
        else post('/account/store', options);
    };

    // The icon follows the type until another one is chosen.
    const setType = (type: string) => setData((values) => ({
        ...values, account_type: type, icon: values.icon === TYPES[values.account_type].icon ? TYPES[type].icon : values.icon,
    }));

    return <WalletFormDialog open onClose={onClose} title={account ? 'Edit account' : 'New account'}
        description={account ? 'Changes also show wherever the account is used.' : 'A place where you keep money.'}
        icon={data.icon} color={data.color} name={data.name} caption={<AccountMoney value={amount} currency={data.currency} />} status={data.status}
        onSubmit={submit} onReset={() => { clearErrors(); setData(initial); }} processing={processing}
        submitLabel={account ? 'Save changes' : 'Create account'} onCreateAnother={account ? undefined : (event) => submit(event, true)}>
        <WalletFields>
            <WalletName value={data.name} onChange={(value) => setData('name', value)} error={errors.name} placeholder={TYPES[data.account_type].example} />
            <WalletChoice label="Type" value={data.account_type} onChange={setType} options={typeOptions} error={errors.account_type} />
            <WalletField label={account ? 'Balance' : 'Balance now'} error={errors.amount}>
                <AmountInput negative className="wallet-form-input" placeholder="0" aria-label="Balance" required={!!account}
                    value={data.amount} onChange={(value) => setData('amount', value)} />
                {account && amount !== account.amount && <p className="wallet-form-hint">Corrects the balance without adding a transaction.</p>}
            </WalletField>
            <WalletChoice label="Currency" value={data.currency} onChange={(value) => setData('currency', value)} error={errors.currency}
                options={[...new Set([...currencies, initial.currency])].map((value) => ({ value, label: value }))} />
            {account && <WalletStatus value={data.status} onChange={(value) => setData('status', value)} error={errors.status} hint="Left out of the total balance." />}
        </WalletFields>
        <WalletAppearance icon={data.icon} color={data.color} onIcon={(value) => setData('icon', value)}
            onColor={(value) => setData('color', value)} iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
