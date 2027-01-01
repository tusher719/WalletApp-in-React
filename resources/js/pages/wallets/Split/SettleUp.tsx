import { Check, Trash2 } from 'lucide-react';
import { Money, dayTitle } from '../Dashboard/format';
import { Avatar, memberName, taka, transferText, type Member, type Payment, type Transfer } from './split';

interface Props { members: Member[]; colors: Map<string, string> }

const sum = (list: Transfer[]) => list.reduce((total, { amount }) => total + Math.round(amount * 100), 0) / 100;

/** Who still has to give, under the one who gets it, so that the name of that one is there once. The user comes first. */
export function Transfers({ members, colors, transfers, onPay }: Props & { transfers: Transfer[]; onPay: (transfer: Transfer) => void }) {
    const groups = members.map((getter) => ({ getter, list: transfers.filter(({ to }) => to === getter.id) })).filter(({ list }) => list.length);
    return groups.map(({ getter, list }) => <div key={getter.id} className="split-group">
        <h3><Avatar name={getter.name} colors={colors} /><span>{memberName(getter)} {getter.is_me ? 'get' : 'gets'} <strong className="is-good"><Money value={sum(list)} exact /></strong></span></h3>
        <ul className="split-tiles">{members.flatMap((giver) => list.filter(({ from }) => from === giver.id).map((transfer) => <li key={giver.id}>
            <Avatar name={giver.name} colors={colors} />
            <p>{memberName(giver)}<small>{giver.is_me ? 'give' : 'gives'} <b><Money value={transfer.amount} exact /></b></small></p>
            <button type="button" className="account-button" aria-label={`Mark as paid: ${transferText(members, transfer)} ${taka(transfer.amount)}`} onClick={() => onPay(transfer)}><Check aria-hidden="true" />Mark paid</button>
        </li>))}</ul>
    </div>);
}

/** How much of the money between friends has changed hands. */
export function Progress({ transfers, payments }: { transfers: Transfer[]; payments: Payment[] }) {
    const paid = sum(payments);
    const all = sum([...payments, ...transfers]);
    return <div className="split-progress">
        <div role="progressbar" aria-label="Paid so far" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((paid / all) * 100)}><span style={{ width: `${(paid / all) * 100}%` }} /></div>
        <small><Money value={paid} exact /> of <Money value={all} exact /> paid</small>
    </div>;
}

export function Payments({ members, colors, payments, onUndo }: Props & { payments: Payment[]; onUndo: (payment: Payment) => void }) {
    return <ul className="split-tiles">{payments.map((payment) => <li key={payment.id}>
        <Avatar name={members.find(({ id }) => id === payment.from)?.name ?? ''} colors={colors} />
        <p>{transferText(members, payment, true)}<small><b><Money value={payment.amount} exact /></b>, {dayTitle(payment.date)}</small></p>
        <button type="button" className="split-undo" aria-label={`Delete payment: ${transferText(members, payment, true)} ${taka(payment.amount)}`} title="Delete" onClick={() => onUndo(payment)}><Trash2 aria-hidden="true" /></button>
    </li>)}</ul>;
}
