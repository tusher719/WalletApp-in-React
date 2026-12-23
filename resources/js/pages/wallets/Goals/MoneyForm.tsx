import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { Minus, Plus } from 'lucide-react';
import { WalletField, WalletFormDialog } from '../WalletFormUI';
import { FALLBACK, goalUrl, needed, taka, today, type Goal } from './goals';

export type Kind = 'add' | 'take';

/** Adds money to a goal, or takes it out. */
export default function MoneyForm({ goal, kind, onClose }: { goal: Goal; kind: Kind; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, processing, reset } = useForm({ kind, amount: '', entry_date: today(), note: '' });
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData((current) => ({ ...current, [key]: value })); };

    const adding = data.kind === 'add';
    const after = goal.saved + (Number(data.amount) || 0) * (adding ? 1 : -1);
    const plan = needed(goal);
    const quick = [...new Set((adding ? [plan ? Math.ceil(plan.value) : 500, 1000, 5000, goal.remaining] : [500, 1000, goal.saved]).filter((value) => value > 0 && value <= (adding ? goal.remaining : goal.saved)))].sort((a, b) => a - b);

    const save = (event: React.FormEvent) => {
        event.preventDefault();
        const done = adding && goal.saved < goal.target && after >= goal.target;
        post(`${goalUrl(goal)}/entries`, {
            preserveScroll: true,
            onSuccess: () => { notify.success(done ? `You reached ${goal.name}` : `${taka(Number(data.amount))} ${adding ? 'added' : 'taken out'}`); onClose(); },
            onError: (messages) => notify.error('That was not saved', Object.values(messages)[0]),
        });
    };

    return <WalletFormDialog open onClose={onClose} title={adding ? 'Add money' : 'Take money out'} description="Counted for this goal only. Your account balance stays the same."
        icon={goal.icon ?? FALLBACK.icon} color={goal.color ?? FALLBACK.color} name={goal.name} caption={after < 0 ? `Only ${taka(goal.saved)} is saved` : `${taka(after)} of ${taka(goal.target)}`}
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={adding ? 'Add money' : 'Take out'}>
        {goal.saved > 0 && <div className="goal-kind" role="group" aria-label="What to do">
            <button type="button" aria-pressed={adding} onClick={() => change('kind', 'add')}><Plus aria-hidden="true" />Add</button>
            <button type="button" aria-pressed={!adding} onClick={() => change('kind', 'take')}><Minus aria-hidden="true" />Take out</button>
        </div>}
        <WalletField label="Amount" error={errors.amount}>
            <input className="wallet-form-input" data-autofocus type="number" inputMode="decimal" min="0.01" step="0.01" max={adding ? undefined : goal.saved} required aria-label="Amount" placeholder="0"
                value={data.amount} onChange={(event) => change('amount', event.target.value)} />
            {quick.length > 0 && <div className="goal-quick">{quick.map((value) => <button key={value} type="button" aria-pressed={Number(data.amount) === value} onClick={() => change('amount', String(value))}>
                {adding ? value === goal.remaining ? `All of it, ${taka(value)}` : taka(value) : value === goal.saved ? `Everything, ${taka(value)}` : taka(value)}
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
