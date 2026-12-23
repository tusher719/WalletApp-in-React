import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import dayjs from 'dayjs';
import { WalletAppearance, WalletField, WalletFormDialog, WalletName } from '../WalletFormUI';
import { FALLBACK, goalUrl, taka, today, type Goal } from './goals';

/** Adds a goal, or edits `goal`. `start` fills in an idea. */
export default function GoalForm({ goal, start, onClose }: { goal?: Goal; start?: { name: string; icon: string; color: string }; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, put, processing, reset } = useForm({
        name: goal?.name ?? start?.name ?? '', target: goal ? String(goal.target) : '', saved: '', target_date: goal?.target_date ?? '',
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

    return <WalletFormDialog open onClose={onClose} title={goal ? 'Edit goal' : 'New goal'} description="An amount to save, for something you want."
        icon={data.icon} color={data.color} name={data.name} onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={goal ? 'Save changes' : 'Add goal'}>
        <WalletName value={data.name} onChange={(name) => change('name', name)} error={errors.name} placeholder="e.g. New phone" />
        <div className="goal-pair">
            <WalletField label="Target amount" error={errors.target}>
                <input className="wallet-form-input" type="number" inputMode="decimal" min="0.01" step="0.01" required aria-label="Target amount" placeholder="0"
                    value={data.target} onChange={(event) => change('target', event.target.value)} />
            </WalletField>
            {!goal && <WalletField label="Saved already" error={errors.saved}>
                <input className="wallet-form-input" type="number" inputMode="decimal" min="0" step="0.01" aria-label="Saved already" placeholder="Optional"
                    value={data.saved} onChange={(event) => change('saved', event.target.value)} />
            </WalletField>}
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
