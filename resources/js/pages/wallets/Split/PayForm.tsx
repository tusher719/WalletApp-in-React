import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { hundredths } from '../Goals/SplitForm';
import { WalletChoice, WalletField, WalletFormDialog } from '../WalletFormUI';
import Effect from './Effect';
import { eventUrl, memberName, taka, today, transferText, withTaka, type SplitEvent } from './split';

/** Marks what someone owes as paid, to whoever really got it. When less was given, the rest stays open or is forgiven. */
export default function PayForm({ event, from, to, onClose }: { event: SplitEvent; from: number; to?: number; onClose: () => void }) {
    const { members, transfers } = event;
    const giver = members.find(({ id }) => id === from)!;
    const owes = Math.max(0, -Math.round(giver.balance * 100));
    /** What the plan says they give this one. */
    const planned = (id: number) => transfers.find((transfer) => transfer.from === from && transfer.to === id)?.amount ?? 0;
    // Who is not in the plan most likely got all of it.
    const start = (id: number) => String(planned(id) || owes / 100);
    const first = to ?? transfers.find((transfer) => transfer.from === from)?.to ?? members.find(({ id }) => id !== from)!.id;

    const [forgive, setForgive] = useState(false);
    const { data, setData, errors, clearErrors, post, transform, processing, reset } = useForm({ to_id: String(first), amount: start(first), paid_on: today() });
    const getter = members.find(({ id }) => String(id) === data.to_id)!;
    const plan = planned(getter.id);
    const left = plan ? Math.round(plan * 100 - hundredths(data.amount)) / 100 : 0;
    const waived = forgive && left > 0 ? left : 0;
    /** What one can give the other without turning it around, in paisa. */
    const open = Math.min(owes, Math.max(0, Math.round(getter.balance * 100)));

    const save = (form: React.FormEvent) => {
        form.preventDefault();
        // What is open is checked again on the server, so that a second click does not pay it twice.
        transform((values) => ({ ...values, from_id: from, amount: values.amount || '0', waived, free: hundredths(values.amount) > open }) as never);
        post(`${eventUrl(event)}/payments`, {
            preserveScroll: true,
            onSuccess: () => { notify.success('Payment saved', waived ? `${taka(waived)} is forgiven` : transferText(members, { from, to: getter.id, amount: 0 }, true)); onClose(); },
            onError: (messages) => notify.error('The payment was not saved', Object.values(messages)[0]),
        });
    };

    const inPlan = transfers.filter((transfer) => transfer.from === from).map((transfer) => transfer.to);
    return <WalletFormDialog open onClose={onClose} title="Mark as paid" description={`${memberName(giver)} ${giver.is_me ? 'owe' : 'owes'} ${taka(owes / 100)}`}
        onSubmit={save} onReset={() => { reset(); setForgive(false); clearErrors(); }} processing={processing} submitLabel="Mark as paid">
        <WalletChoice label="Paid to" value={data.to_id} error={errors.to_id} onChange={(value) => { clearErrors(); setForgive(false); setData({ ...data, to_id: value, amount: start(Number(value)) }); }}
            options={members.filter(({ id }) => id !== from).sort((a, b) => Number(inPlan.includes(b.id)) - Number(inPlan.includes(a.id))).map((member) => ({ value: String(member.id), label: memberName(member) }))}
            hint={plan ? undefined : `Not in the plan, and that is fine: ${getter.balance > 0 ? 'who gives whom is worked out again.' : `${getter.is_me ? 'you then pass' : `${getter.name} then passes`} it on.`}`} />
        <div className="goal-pair">
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" required={!forgive} aria-label="Amount" value={data.amount} onChange={(value) => { clearErrors('amount'); setData('amount', value); }} />
            </WalletField>
            <WalletField label="Date" error={errors.paid_on}>
                <input className="wallet-form-input" type="date" required max={today()} aria-label="Date" value={data.paid_on} onChange={(input) => { clearErrors('paid_on'); setData('paid_on', input.target.value); }} />
            </WalletField>
        </div>
        {hundredths(data.amount) !== owes && <p className="split-fill"><button type="button" onClick={() => { clearErrors(); setData('amount', String(owes / 100)); }}>{withTaka(`All that ${giver.is_me ? 'you owe' : `${giver.name} owes`}, ${taka(owes / 100)}`)}</button></p>}
        {left > 0 && <label className="split-forgive">
            <input type="checkbox" checked={forgive} onChange={(input) => { clearErrors('amount'); setForgive(input.target.checked); }} />
            <span>{getter.is_me ? 'Forgive' : `${getter.name} forgives`} the other {withTaka(taka(left))}
                <small>{!forgive ? 'If not, it stays open.' : `Nothing of it stays open.${getter.is_me ? ' It counts as your cost.' : giver.is_me ? ' It comes off your cost.' : ''}`}</small></span>
        </label>}
        <Effect members={members} from={giver} to={getter} amount={data.amount} waived={waived} />
    </WalletFormDialog>;
}
