import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { hundredths } from '../Goals/SplitForm';
import { WalletChoice, WalletField, WalletFormDialog } from '../WalletFormUI';
import { eventUrl, memberName, paymentNote, taka, today, transferText, withTaka, type Member, type SplitEvent } from './split';

/** In paisa, what someone gets (above zero) or owes. */
const standing = (member: Member, balance: number) => {
    const [name, s] = [memberName(member), member.is_me ? '' : 's'];
    return balance === 0 ? `${name} ${member.is_me ? 'are' : 'is'} even` : `${name} ${balance > 0 ? `get${s}` : `owe${s}`} ${taka(Math.abs(balance) / 100)}`;
};

/** Money that went from anyone to anyone, also when they owe each other nothing, or when one passes on what another owes. */
export default function MoneyForm({ event, onClose }: { event: SplitEvent; onClose: () => void }) {
    const { members } = event;
    // Most often someone who owes gives it to who gets the most.
    const first = event.transfers.find(({ from }) => !members.find(({ id }) => id === from)?.is_me) ?? event.transfers[0];
    const { data, setData, errors, clearErrors, post, transform, processing, reset } = useForm({
        giver: String(first?.from ?? members[1].id), to_id: String(first?.to ?? members[0].id), owner: '', amount: '', paid_on: today(),
    });
    const find = (id: string) => members.find((member) => String(member.id) === id)!;
    const [giver, getter] = [find(data.giver), find(data.to_id)];
    /** Whose money it is. */
    const owner = data.owner ? find(data.owner) : giver;
    const via = owner === giver ? null : giver.id;
    const payment = { from: owner.id, to: getter.id, amount: Number(data.amount) || 0, via, expense: null };

    const change = (next: Partial<typeof data>) => {
        clearErrors();
        const all = { ...data, ...next };
        // Nobody gives to themselves: who was there takes the other place.
        if (all.giver === all.to_id) {
            if ('giver' in next) all.to_id = data.giver;
            else all.giver = data.to_id;
        }
        if (all.owner === all.giver || all.owner === all.to_id) all.owner = '';
        setData(all);
    };

    const given = hundredths(data.amount);
    const before = (member: Member) => Math.round(member.balance * 100);
    const owes = Math.max(0, -before(owner));

    const save = (form: React.FormEvent) => {
        form.preventDefault();
        transform(({ to_id, amount, paid_on }) => ({ from_id: owner.id, to_id, via_id: via, amount, paid_on, free: true }) as never);
        post(`${eventUrl(event)}/payments`, {
            preserveScroll: true,
            onSuccess: () => { notify.success('Money saved', `${transferText(members, payment, true)} ${taka(payment.amount)}`); onClose(); },
            onError: (messages) => notify.error('It was not saved', Object.values(messages)[0]),
        });
    };

    const options = (list: Member[]) => list.map((member) => ({ value: String(member.id), label: memberName(member) }));
    return <WalletFormDialog open onClose={onClose} title="Money given" description="Who gave money to whom. What everyone still gets or owes follows from it."
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel="Save">
        <div className="goal-pair">
            <WalletChoice label="Who gave it" value={data.giver} onChange={(value) => change({ giver: value })} options={options(members)} error={(errors as Record<string, string>).from_id} />
            <WalletChoice label="Who got it" value={data.to_id} onChange={(value) => change({ to_id: value })} options={options(members)} error={errors.to_id} />
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" data-autofocus required aria-label="Amount" value={data.amount} onChange={(value) => change({ amount: value })} />
            </WalletField>
            <WalletField label="Date" error={errors.paid_on}>
                <input className="wallet-form-input" type="date" required max={today()} aria-label="Date" value={data.paid_on} onChange={(input) => change({ paid_on: input.target.value })} />
            </WalletField>
        </div>
        {owes > 0 && given !== owes && <p className="split-fill"><button type="button" onClick={() => change({ amount: String(owes / 100) })}>{withTaka(`All that ${owner.is_me ? 'you owe' : `${owner.name} owes`}, ${taka(owes / 100)}`)}</button></p>}
        {members.length > 2 && <WalletChoice label="Whose money was it" value={data.owner} onChange={(value) => change({ owner: value })}
            options={[{ value: '', label: giver.is_me ? 'Your own' : `${giver.name}’s own` }, ...options(members.filter((member) => member !== giver && member !== getter))]}
            hint={via ? `It counts as given by ${owner.is_me ? 'you' : owner.name}. ${memberName(giver)} only passed it on.` : undefined} />}
        {given > 0 && <div className="split-after" aria-live="polite">
            <p>{transferText(members, payment, true)} <b>{withTaka(taka(payment.amount))}</b>{paymentNote(members, [], payment)}</p>
            <ul>{[[owner, before(owner) + given], [getter, before(getter) - given]].map(([member, after]) => <li key={(member as Member).id}>
                {withTaka(standing(member as Member, after as number))}<small>{withTaka(`Before: ${standing(member as Member, before(member as Member)).replace(`${memberName(member as Member)} `, '')}`)}</small>
            </li>)}</ul>
        </div>}
    </WalletFormDialog>;
}
