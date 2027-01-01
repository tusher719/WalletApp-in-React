import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { hundredths } from '../Goals/SplitForm';
import { CollectionDropdown, plural } from '../WalletCollection';
import { WalletField, WalletFormDialog } from '../WalletFormUI';
import { Avatar, eventUrl, taka, today, type LoanPerson, type SplitEvent, type Transfer } from './split';

/** Moves what is open between the user and friends to Loans, for who pays later. */
export default function LoanForm({ event, transfers, people, colors, onClose }: { event: SplitEvent; transfers: Transfer[]; people: LoanPerson[]; colors: Map<string, string>; onClose: () => void }) {
    const me = event.members.find(({ is_me: mine }) => mine)?.id;
    const nameOf = ({ from, to }: Transfer) => event.members.find(({ id }) => id === (from === me ? to : from))?.name ?? '';
    const { data, setData, errors, clearErrors, post, transform, processing, reset } = useForm({
        due_date: '',
        moves: transfers.map((transfer) => ({
            from_id: transfer.from, to_id: transfer.to, amount: String(transfer.amount),
            person_id: String(people.find(({ name }) => name.trim().toLowerCase() === nameOf(transfer).trim().toLowerCase())?.id ?? ''),
        })),
    });
    const change = (index: number, value: { amount?: string; person_id?: string }) => { clearErrors(); setData('moves', data.moves.map((move, at) => (at === index ? { ...move, ...value } : move))); };
    const moved = data.moves.filter(({ amount }) => hundredths(amount) > 0);
    const sum = moved.reduce((total, { amount }) => total + hundredths(amount), 0) / 100;
    const error = Object.entries(errors as Record<string, string>).find(([key]) => key !== 'due_date')?.[1];

    const save = (form: React.FormEvent) => {
        form.preventDefault();
        if (!moved.length) {
            notify.error('Nothing to move', 'Enter at least one amount.');
            return;
        }
        transform((values) => ({ ...values, moves: moved.map((move) => ({ ...move, person_id: move.person_id || null })) }) as never);
        post(`${eventUrl(event)}/loans`, {
            preserveScroll: true,
            onSuccess: () => { notify.success(`${taka(sum)} moved to Loans`); onClose(); },
            onError: (messages) => notify.error('It was not moved', Object.values(messages)[0]),
        });
    };

    return <WalletFormDialog open onClose={onClose} title="Move to Loans" description="For who pays later. Here it counts as settled, and in Loans you see it until it is paid back."
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel={`Move ${taka(sum)}`}>
        <ul className="split-loans">{transfers.map((transfer, index) => {
            const name = nameOf(transfer);
            const left = Math.round(transfer.amount * 100) - hundredths(data.moves[index].amount);
            return <li key={`${transfer.from}-${transfer.to}`}>
                <Avatar name={name} colors={colors} />
                <p>{name}<small data-bad={left < 0 || undefined}>{left < 0 ? `Only ${taka(transfer.amount)} is open` : left > 0 ? `${taka(left / 100)} stays open here` : transfer.to === me ? 'owes you' : 'you owe'}</small></p>
                <div><CollectionDropdown label={`${name} in Loans`} value={data.moves[index].person_id} onChange={(value) => change(index, { person_id: value })}
                    options={[{ value: '', label: 'New person' }, ...people.map((person) => ({ value: String(person.id), label: person.name }))]} /></div>
                <AmountInput className="wallet-form-input" aria-label={`Amount of ${name}`} placeholder="Skip" value={data.moves[index].amount} onChange={(amount) => change(index, { amount })} />
            </li>;
        })}</ul>
        {error && <p className="wallet-form-error">{error}</p>}
        <WalletField label="Pay back by (optional)" error={errors.due_date}>
            <input className="wallet-form-input" type="date" min={today()} aria-label="Pay back by" value={data.due_date} onChange={(input) => { clearErrors(); setData('due_date', input.target.value); }} />
        </WalletField>
        <p className="wallet-form-hint">{transfers.length > 1 ? `${plural(moved.length, 'person', 'people')}. Empty an amount to leave someone out. ` : ''}The balance of your accounts does not change.</p>
    </WalletFormDialog>;
}
