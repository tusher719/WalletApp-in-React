import { Link } from '@inertiajs/react';
import { Check, HandCoins, Trash2, Undo2 } from 'lucide-react';
import { Money, dayTitle } from '../Dashboard/format';
import { Avatar, memberName, paymentNote, taka, transferText, type Expense, type Member, type Payment, type Transfer } from './split';

interface Props { members: Member[]; colors: Map<string, string> }

const sum = (list: Transfer[]) => list.reduce((total, { amount }) => total + Math.round(amount * 100), 0) / 100;

/** Who still has to give, and for the owner what to do about it, under the one who gets it, so that the name of that one is there once. The user comes first. */
export function Transfers({ members, colors, transfers, onPay, onLoan }: Props & { transfers: Transfer[]; onPay?: (transfer: Transfer) => void; onLoan?: (transfer: Transfer) => void }) {
    const groups = members.map((getter) => ({ getter, list: transfers.filter(({ to }) => to === getter.id) })).filter(({ list }) => list.length);
    return groups.map(({ getter, list }) => <div key={getter.id} className="split-group">
        <h3><Avatar name={getter.name} colors={colors} /><span>{memberName(getter)} {getter.is_me ? 'get' : 'gets'} <strong className="is-good"><Money value={sum(list)} exact /></strong></span></h3>
        <ul className="split-tiles">{members.flatMap((giver) => list.filter(({ from }) => from === giver.id).map((transfer) => <li key={giver.id}>
            <Avatar name={giver.name} colors={colors} />
            <p>{memberName(giver)}<small>{giver.is_me ? 'give' : 'gives'} <b><Money value={transfer.amount} exact /></b></small></p>
            {/* Loans is only about the user's own debts. */}
            {onLoan && (giver.is_me || getter.is_me) && <button type="button" className="split-undo" data-loan aria-label={`Move to Loans: ${transferText(members, transfer)} ${taka(transfer.amount)}`} title="Move to Loans" onClick={() => onLoan(transfer)}><HandCoins aria-hidden="true" /></button>}
            {onPay && <button type="button" className="account-button" aria-label={`Mark as paid: ${transferText(members, transfer)} ${taka(transfer.amount)}`} onClick={() => onPay(transfer)}><Check aria-hidden="true" />Mark paid</button>}
        </li>))}</ul>
    </div>);
}

/** How much of the money between friends has changed hands. */
export function Progress({ transfers, payments }: { transfers: Transfer[]; payments: Payment[] }) {
    const done = payments.map((payment) => ({ ...payment, amount: payment.amount + payment.waived }));
    const paid = sum(done);
    const all = sum([...done, ...transfers]);
    return <div className="split-progress">
        <div role="progressbar" aria-label="Paid so far" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((paid / all) * 100)}><span style={{ width: `${(paid / all) * 100}%` }} /></div>
        <small><Money value={paid} exact /> of <Money value={all} exact /> {payments.some(({ waived, loan }) => waived > 0 || loan !== null) ? 'settled' : 'paid'}</small>
    </div>;
}

export function Payments({ members, colors, payments, expenses, onUndo }: Props & { payments: Payment[]; expenses: Expense[]; onUndo?: (payment: Payment) => void }) {
    return <ul className="split-tiles">{payments.map((payment) => <li key={payment.id}>
        <Avatar name={members.find(({ id }) => id === payment.from)?.name ?? ''} colors={colors} />
        <p>{transferText(members, payment, payment.loan === null && payment.amount > 0)}<small>{payment.amount > 0 && <><b><Money value={payment.amount} exact /></b>, </>}{payment.waived > 0 && <><Money value={payment.waived} exact /> forgiven, </>}{payment.loan === null ? dayTitle(payment.date) : onUndo ? <>later, <Link href="/transactions">in Loans</Link></> : 'to be paid later'}{paymentNote(members, expenses, payment)}</small></p>
        {onUndo && <button type="button" className="split-undo" aria-label={`${payment.loan === null ? 'Delete payment' : 'Take back from Loans'}: ${transferText(members, payment, true)} ${taka(payment.amount)}`} title={payment.loan === null ? 'Delete' : 'Take back from Loans'} onClick={() => onUndo(payment)}>{payment.loan === null ? <Trash2 aria-hidden="true" /> : <Undo2 aria-hidden="true" />}</button>}
    </li>)}</ul>;
}
