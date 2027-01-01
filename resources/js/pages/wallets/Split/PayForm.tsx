import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { WalletField, WalletFormDialog } from '../WalletFormUI';
import { eventUrl, taka, today, transferText, type SplitEvent, type Transfer } from './split';

/** Marks a transfer as paid. When less was given, the rest stays open or is forgiven. */
export default function PayForm({ event, transfer, onClose }: { event: SplitEvent; transfer: Transfer; onClose: () => void }) {
    const [forgive, setForgive] = useState(false);
    const { data, setData, errors, clearErrors, post, transform, processing, reset } = useForm({ from_id: transfer.from, to_id: transfer.to, amount: String(transfer.amount), paid_on: today() });
    const left = Math.round((transfer.amount - (Number(data.amount) || 0)) * 100) / 100;

    const waived = forgive && left > 0 ? left : 0;
    const [giver, getter] = [transfer.from, transfer.to].map((id) => event.members.find((member) => member.id === id));

    const save = (form: React.FormEvent) => {
        form.preventDefault();
        transform((values) => ({ ...values, amount: values.amount || '0', waived }));
        post(`${eventUrl(event)}/payments`, {
            preserveScroll: true,
            onSuccess: () => { notify.success('Payment saved', waived ? `${taka(waived)} is forgiven` : transferText(event.members, transfer, true)); onClose(); },
            onError: (messages) => notify.error('The payment was not saved', Object.values(messages)[0]),
        });
    };

    return <WalletFormDialog open onClose={onClose} title="Mark as paid" description={`${transferText(event.members, transfer)} ${taka(transfer.amount)}`}
        onSubmit={save} onReset={() => { reset(); setForgive(false); clearErrors(); }} processing={processing} submitLabel="Mark as paid">
        <div className="goal-pair">
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" required={!forgive} aria-label="Amount" value={data.amount} onChange={(value) => { clearErrors('amount'); setData('amount', value); }} />
            </WalletField>
            <WalletField label="Date" error={errors.paid_on}>
                <input className="wallet-form-input" type="date" required max={today()} aria-label="Date" value={data.paid_on} onChange={(input) => { clearErrors('paid_on'); setData('paid_on', input.target.value); }} />
            </WalletField>
        </div>
        {left > 0 && <label className="split-forgive">
            <input type="checkbox" checked={forgive} onChange={(input) => { clearErrors('amount'); setForgive(input.target.checked); }} />
            <span>{getter?.is_me ? 'Forgive' : `${getter?.name} forgives`} the other {taka(left)}
                <small>{!forgive ? 'If not, it stays open.' : `Nothing stays open here.${getter?.is_me ? ' It counts as your cost.' : giver?.is_me ? ' It comes off your cost.' : ''}`}</small></span>
        </label>}
    </WalletFormDialog>;
}
