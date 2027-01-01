import AmountInput from '@/components/AmountInput';
import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { WalletField, WalletFormDialog } from '../WalletFormUI';
import { eventUrl, taka, today, transferText, type SplitEvent, type Transfer } from './split';

/** Marks a transfer as paid. The amount can be lowered when only a part was given. */
export default function PayForm({ event, transfer, onClose }: { event: SplitEvent; transfer: Transfer; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, processing, reset } = useForm({ from_id: transfer.from, to_id: transfer.to, amount: String(transfer.amount), paid_on: today() });
    const left = Math.round((transfer.amount - (Number(data.amount) || 0)) * 100) / 100;

    const save = (form: React.FormEvent) => {
        form.preventDefault();
        post(`${eventUrl(event)}/payments`, {
            preserveScroll: true,
            onSuccess: () => { notify.success('Payment saved', transferText(event.members, transfer, true)); onClose(); },
            onError: (messages) => notify.error('The payment was not saved', Object.values(messages)[0]),
        });
    };

    return <WalletFormDialog open onClose={onClose} title="Mark as paid" description={`${transferText(event.members, transfer)} ${taka(transfer.amount)}`}
        onSubmit={save} onReset={() => { reset(); clearErrors(); }} processing={processing} submitLabel="Mark as paid">
        <div className="goal-pair">
            <WalletField label="Amount" error={errors.amount}>
                <AmountInput className="wallet-form-input" required aria-label="Amount" value={data.amount} onChange={(value) => { clearErrors('amount'); setData('amount', value); }} />
            </WalletField>
            <WalletField label="Date" error={errors.paid_on}>
                <input className="wallet-form-input" type="date" required max={today()} aria-label="Date" value={data.paid_on} onChange={(input) => { clearErrors('paid_on'); setData('paid_on', input.target.value); }} />
            </WalletField>
        </div>
        {left > 0 && <p className="wallet-form-hint goal-hint">{taka(left)} stays open.</p>}
    </WalletFormDialog>;
}
