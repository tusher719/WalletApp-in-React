import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import dayjs from 'dayjs';
import { WalletAppearance, WalletField, WalletFormDialog, WalletName, WalletSelect } from '../WalletFormUI';
import { FALLBACK, accountOptions, goalUrl, sources, taka, today, type Goal, type SavingsAccount } from './goals';

/** Adds a goal, or edits `goal`. `start` fills in an idea. */
export default function GoalForm({ goal, accounts, start, onClose }: { goal?: Goal; accounts: SavingsAccount[]; start?: { name: string; icon: string; color: string }; onClose: () => void }) {
    const from = sources(accounts);
    const { data, setData, errors, clearErrors, post, put, processing, reset } = useForm({
        name: goal?.name ?? start?.name ?? '', target: String(goal?.target ?? ''), saved: '', account_id: String(from[0]?.id ?? ''), target_date: goal?.target_date ?? '',
        icon: goal?.icon ?? start?.icon ?? FALLBACK.icon, color: goal?.color ?? start?.color ?? FALLBACK.color, note: goal?.note ?? '',
    });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData(key, value); };

    const left = (Number(data.target) || 0) - (goal?.saved ?? (Number(data.saved) || 0));
    const months = data.target_date ? dayjs(data.target_date).diff(dayjs(), 'day') / 30.4 : 0;
    const hint = left > 0 && months > 0 ? months >= 2 ? `That is ${taka(left / months)} a month.` : `That is ${taka(left / Math.max(months * 4.35, 1))} a week.` : 'Optional. It shows how much to save each month.';

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        const visit = {
            preserveScroll: true,
            onSuccess: () => { notify.success(`${data.name} ${goal ? 'saved' : 'added'}`); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The goal was not saved', Object.values(messages)[0]),
        };
        if (goal) put(goalUrl(goal), visit);
        else post('/wallet/goals', visit);
    };

    return <WalletFormDialog open onClose={onClose} title={goal ? 'Edit goal' : 'New goal'} description="Something you want, or just a place to save in."
        icon={data.icon} color={data.color} name={data.name} onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={goal ? 'Save changes' : 'Add goal'}>
        <WalletName value={data.name} onChange={(name) => change('name', name)} error={errors.name} placeholder="e.g. New phone or Emergency" />
        <div className="goal-pair">
            <WalletField label="Target amount" error={errors.target}>
                <AmountInput className="wallet-form-input" aria-label="Target amount" placeholder="Optional"
                    value={data.target} onChange={(value) => change('target', value)} />
            </WalletField>
            {!goal && <WalletField label="Saved already" error={errors.saved}>
                <AmountInput className="wallet-form-input" aria-label="Saved already" placeholder="Optional"
                    value={data.saved} onChange={(value) => change('saved', value)} />
            </WalletField>}
            {!goal && Number(data.saved) > 0 && from.length > 0 && <WalletSelect label="Account" value={data.account_id} onChange={(value) => change('account_id', value)} options={accountOptions(from)} error={errors.account_id} />}
            <WalletField label="Target date" error={errors.target_date}>
                <input className="wallet-form-input" type="date" aria-label="Target date" min={goal ? undefined : today()}
                    value={data.target_date} onChange={(event) => change('target_date', event.target.value)} />
                <p className="wallet-form-hint">{hint}</p>
            </WalletField>
        </div>
        <WalletField label="Note" error={errors.note}>
            <textarea className="wallet-form-input" aria-label="Note" rows={2} maxLength={1000} placeholder="Optional" value={data.note} onChange={(event) => change('note', event.target.value)} />
        </WalletField>
        <WalletAppearance icon={data.icon} color={data.color} onIcon={(icon) => change('icon', icon)} onColor={(color) => change('color', color)} iconError={errors.icon} colorError={errors.color} />
    </WalletFormDialog>;
}
