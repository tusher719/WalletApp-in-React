import AmountInput from '@/components/AmountInput';
import Segmented from '@/components/ui/segmented';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { ItemIcon, plural } from '../WalletCollection';
import { WalletField, WalletFormDialog, WalletSelect } from '../WalletFormUI';
import { FALLBACK, accountOptions, sources, taka, today, type Goal, type SavingsAccount } from './goals';

type Mode = 'split' | 'one';

/** Percentages in hundredths, so that they add up exactly. */
export const hundredths = (value: string) => Math.round((Number(value) || 0) * 100);
const percent = (value: number) => String(value / 100);

function equal(count: number) {
    const each = Math.floor(10000 / count);
    return Array.from({ length: count }, (_, index) => percent(each + (index < 10000 - each * count ? 1 : 0)));
}

/** The same rounding as GoalService::divide(): what is left over goes to the largest shares, one paisa each. */
export function divide(amount: number, shares: number[]) {
    const total = Math.round(amount * 100);
    const parts = shares.map((share) => Math.floor((total * share) / 10000));
    if (shares.reduce((sum, share) => sum + share, 0) === 10000) {
        const left = total - parts.reduce((sum, part) => sum + part, 0);
        shares.map((share, index) => ({ share, index })).sort((a, b) => b.share - a.share).slice(0, left).forEach(({ index }) => { parts[index] += 1; });
    }
    return parts.map((part) => part / 100);
}

/** Puts one amount into goals: divided by percent, or all of it into one. The percentages are kept for the next time. */
export default function SplitForm({ goals, accounts, onClose }: { goals: Goal[]; accounts: SavingsAccount[]; onClose: () => void }) {
    const from = sources(accounts);
    const start = goals.some(({ share }) => share > 0) ? goals.map(({ share }) => (share > 0 ? String(share) : '')) : equal(goals.length);
    const [mode, setMode] = useState<Mode>(goals.length > 1 ? 'split' : 'one');
    const [shares, setShares] = useState(start);
    const [pick, setPick] = useState(0);
    const { data, setData, errors, clearErrors, post, transform, processing, reset } = useForm({ amount: '', account_id: String(from[0]?.id ?? ''), entry_date: today(), note: '' });
    const failed = errors as Record<string, string | undefined>;
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData(key, value); };

    const amount = Number(data.amount) || 0;
    const values = shares.map(hundredths);
    const total = values.reduce((sum, value) => sum + value, 0);
    const parts = divide(amount, mode === 'one' ? goals.map((_, index) => (index === pick ? 10000 : 0)) : values);
    const over = (index: number) => { const { remaining } = goals[index]; return remaining === null ? 0 : parts[index] - remaining; };
    const setShare = (index: number, value: string) => { clearErrors(); setShares(shares.map((share, at) => (at === index ? value : share))); };
    const state = total === 10000 ? 'Adds up to 100%' : total < 10000 ? `${percent(10000 - total)}% left to divide` : `${percent(total - 10000)}% too much`;

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        if (mode === 'split' && total !== 10000) {
            notify.error('Not saved yet', state);
            return;
        }
        const options = {
            preserveScroll: true,
            onSuccess: () => { notify.success(`${taka(amount)} saved`, mode === 'one' ? goals[pick].name : `Divided over ${plural(values.filter(Boolean).length, 'goal')}`); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('That was not saved', Object.values(messages)[0]),
        };
        if (mode === 'one') {
            transform((form) => ({ ...form, kind: 'add' }));
            post(`/wallet/goals/${goals[pick].id}/entries`, options);
        } else {
            transform((form) => ({ ...form, shares: goals.map(({ id }, index) => ({ id, share: values[index] / 100 })).filter(({ share }) => share > 0) }));
            post('/wallet/goals/split', options);
        }
    };

    return <WalletFormDialog open onClose={onClose} title="Add savings" description="It stays in the balance of the account, but is not free to spend."
        onSubmit={save} onReset={() => { reset(); clearErrors(); setShares(start); setPick(0); }} processing={processing} submitLabel="Save">
        <div className="goal-pair">
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" data-autofocus required aria-label="Amount" placeholder="0" value={data.amount} onChange={(value) => change('amount', value)} />
            </WalletField>
            {from.length > 0 && <WalletSelect label="Account" value={data.account_id} onChange={(value) => change('account_id', value)} options={accountOptions(from)} error={errors.account_id} />}
        </div>

        {goals.length > 1 && <Segmented wide label="Where it goes" value={mode} onChange={(value) => { clearErrors(); setMode(value); }}
            options={[{ value: 'split', label: 'Divide by percent' }, { value: 'one', label: 'All in one goal' }]} />}

        <div className="goal-split">
            {mode === 'split' && <div className="goal-split-bar" aria-hidden="true">
                {goals.map(({ id, color }, index) => values[index] > 0 && <span key={id} style={{ flexGrow: values[index], background: color ?? FALLBACK.color }} />)}
                {total < 10000 && <span style={{ flexGrow: 10000 - total }} />}
            </div>}
            <ul>{goals.map((goal, index) => <li key={goal.id}>
                <label>
                    {mode === 'one' && <input type="radio" name="goal" checked={pick === index} onChange={() => setPick(index)} />}
                    <ItemIcon small icon={goal.icon ?? FALLBACK.icon} color={goal.color ?? FALLBACK.color} />
                    <span>{goal.name}<small data-over={over(index) > 0 || undefined}>{over(index) > 0 ? `${taka(over(index))} over the target` : goal.target === null ? `${taka(goal.saved)} saved` : `${taka(goal.saved)} of ${taka(goal.target)}`}</small></span>
                </label>
                {mode === 'split' && <span className="goal-share"><AmountInput className="wallet-form-input" aria-label={`Percent for ${goal.name}`} placeholder="0" value={shares[index]} onChange={(value) => setShare(index, value)} />%</span>}
                <b>৳{parts[index].toLocaleString('en-BD', { minimumFractionDigits: parts[index] % 1 ? 2 : 0, maximumFractionDigits: 2 })}</b>
            </li>)}</ul>
            {mode === 'split' && <p className="goal-split-total">
                <span data-bad={total !== 10000 || undefined} aria-live="polite">{state}</span>
                <button type="button" onClick={() => { clearErrors(); setShares(equal(goals.length)); }}>Divide equally</button>
            </p>}
            {failed.shares && <p className="wallet-form-error">{failed.shares}</p>}
        </div>

        <div className="goal-pair">
            <WalletField label="Date" error={errors.entry_date}>
                <input className="wallet-form-input" type="date" required max={today()} aria-label="Date" value={data.entry_date} onChange={(event) => change('entry_date', event.target.value)} />
            </WalletField>
            <WalletField label="Note" error={errors.note}>
                <input className="wallet-form-input" aria-label="Note" maxLength={255} placeholder="Optional" value={data.note} onChange={(event) => change('note', event.target.value)} />
            </WalletField>
        </div>
    </WalletFormDialog>;
}
