import AmountInput from '@/components/AmountInput';
import Segmented from '@/components/ui/segmented';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { Minus, Plus } from 'lucide-react';
import { WalletField, WalletFormDialog, WalletSelect } from '../WalletFormUI';
import { FALLBACK, accountName, accountOptions, goalUrl, needed, sources, taka, today, type Goal, type SavingsAccount } from './goals';

export type Kind = 'add' | 'take';

/** Moves money from an account to a goal, or back to the account. */
export default function MoneyForm({ goal, accounts, kind, onClose }: { goal: Goal; accounts: SavingsAccount[]; kind: Kind; onClose: () => void }) {
    const from = sources(accounts);
    const held = [...goal.held].sort((a, b) => b.amount - a.amount);
    const first = (which: Kind) => String((which === 'add' ? from[0]?.id : held[0]?.account_id) ?? '');
    const { data, setData, errors, clearErrors, post, processing, reset } = useForm({ kind, account_id: first(kind), amount: '', entry_date: today(), note: '' });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData((current) => ({ ...current, [key]: value })); };

    const adding = data.kind === 'add';
    const inAccount = held.find(({ account_id: id }) => String(id ?? '') === data.account_id)?.amount ?? 0;
    const free = from.find(({ id }) => String(id) === data.account_id)?.free;
    const most = adding ? Math.min(goal.remaining ?? Infinity, free ?? Infinity) : inAccount;
    const after = goal.saved + (Number(data.amount) || 0) * (adding ? 1 : -1);
    const plan = needed(goal);
    const quick = [...new Set((adding ? [plan ? Math.ceil(plan.value) : 500, 1000, 5000, goal.remaining ?? 0] : [500, 1000, inAccount]).filter((value) => value > 0 && value <= most))].sort((a, b) => a - b);

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        const done = adding && goal.target !== null && goal.saved < goal.target && after >= goal.target;
        post(`${goalUrl(goal)}/entries`, {
            preserveScroll: true,
            onSuccess: () => { notify.success(done ? `You reached ${goal.name}` : `${taka(Number(data.amount))} ${adding ? 'added' : 'taken out'}`); onClose(); },
            onError: (messages) => notify.error('That was not saved', Object.values(messages)[0]),
        });
    };

    return <WalletFormDialog open onClose={onClose} title={adding ? 'Add money' : 'Take money out'} description={adding ? 'It stays in the balance of the account, but is not free to spend.' : 'It is free to spend in the account again.'}
        icon={goal.icon ?? FALLBACK.icon} color={goal.color ?? FALLBACK.color} name={goal.name} caption={after < 0 ? `Only ${taka(goal.saved)} is saved` : goal.target === null ? `${taka(after)} saved` : `${taka(after)} of ${taka(goal.target)}`}
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={adding ? 'Add money' : 'Take out'}>
        {goal.saved > 0 && <Segmented wide label="What to do" value={data.kind} onChange={(value) => { clearErrors(); setData((current) => ({ ...current, kind: value, account_id: first(value) })); }}
            options={[{ value: 'add', label: <><Plus aria-hidden="true" />Add</> }, { value: 'take', label: <><Minus aria-hidden="true" />Take out</> }]} />}
        {adding ? from.length > 0 && <WalletSelect label="Account" value={data.account_id} onChange={(value) => change('account_id', value)} options={accountOptions(from)} error={errors.account_id} />
            : <WalletSelect label="Account" value={data.account_id} onChange={(value) => change('account_id', value)} error={errors.account_id}
                options={held.map(({ account_id: id, amount }) => {
                    const account = accounts.find((item) => item.id === id);
                    return { value: id ?? '', label: accountName(accounts, id), description: `${taka(amount)} of this goal`, icon: account?.icon ?? 'Wallet', color: account?.color ?? '#6b7f76' };
                })} />}
        <WalletField label="Amount" error={errors.amount}>
            <AmountInput className="wallet-form-input" data-autofocus required aria-label="Amount" placeholder="0"
                value={data.amount} onChange={(value) => change('amount', value)} />
            {quick.length > 0 && <div className="goal-quick">{quick.map((value) => <button key={value} type="button" aria-pressed={Number(data.amount) === value} onClick={() => change('amount', String(value))}>
                {adding ? value === goal.remaining ? `All of it, ${taka(value)}` : taka(value) : value === inAccount ? `Everything, ${taka(value)}` : taka(value)}
            </button>)}</div>}
        </WalletField>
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
