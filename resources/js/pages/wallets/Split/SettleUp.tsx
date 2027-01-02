import { Link } from '@inertiajs/react';
import { Check, HandCoins, Trash2, Undo2 } from 'lucide-react';
import { Money, dayTitle } from '../Dashboard/format';
import { Avatar, memberName, paymentNote, taka, transferText, type Expense, type Member, type Payment, type Transfer } from './split';

interface Props { members: Member[]; colors: Map<string, string> }

const sum = (list: Transfer[]) => list.reduce((total, { amount }) => total + Math.round(amount * 100), 0) / 100;

/** A card for everyone who gets money, with a row for each payment to them. A press on a person shows how their amount comes about. */
export function Transfers({ members, colors, transfers, onShow, onPay, onLoan }: Props & { transfers: Transfer[]; onShow: (id: number) => void; onPay?: (from: number, to: number) => void; onLoan?: (transfers: Transfer[]) => void }) {
    const even = members.filter(({ balance }) => balance === 0);
    return <>
        <div className="split-settle">{members.filter(({ id }) => transfers.some(({ to }) => to === id)).map((getter) => {
            const list = transfers.filter(({ to }) => to === getter.id);
            return <section key={getter.id} data-me={getter.is_me || undefined} aria-label={`Payments to ${getter.is_me ? 'you' : getter.name}`}>
                <button type="button" className="split-getter" onClick={() => onShow(getter.id)}>
                    <Avatar name={getter.name} colors={colors} />
                    <span>{getter.is_me ? 'You get' : `${getter.name} gets`}<small>from {list.length} {list.length === 1 ? 'person' : 'people'}</small></span>
                    <b><Money value={sum(list)} exact /></b>
                </button>
                <ul>{list.map((transfer) => {
                    const giver = members.find(({ id }) => id === transfer.from);
                    if (!giver) return null;
                    const all = transfers.filter(({ from }) => from === giver.id);
                    const text = `${transferText(members, transfer)} ${taka(transfer.amount)}`;
                    return <li key={giver.id} data-me={giver.is_me || undefined}>
                        <button type="button" className="split-giver" onClick={() => onShow(giver.id)}>
                            <Avatar name={giver.name} colors={colors} />
                            <span>{memberName(giver)}{all.length > 1 && <small>of <Money value={sum(all)} exact /> in all</small>}</span>
                            <b><Money value={transfer.amount} exact /></b>
                        </button>
                        {/* Loans is only about the user's own debts. */}
                        {onLoan && (giver.is_me || getter.is_me) && <button type="button" className="split-undo" data-loan aria-label={`Move to Loans: ${text}`} title="Move to Loans" onClick={() => onLoan([transfer])}><HandCoins aria-hidden="true" /></button>}
                        {onPay && <button type="button" className="account-button" aria-label={`Mark as paid: ${text}`} onClick={() => onPay(giver.id, getter.id)}><Check aria-hidden="true" />Mark paid</button>}
                    </li>;
                })}</ul>
            </section>;
        })}</div>
        {even.length > 0 && <p className="split-even"><Check aria-hidden="true" />{even.map((member) => (member.is_me ? 'You' : member.name)).join(', ')} {even.length > 1 || even[0].is_me ? 'are' : 'is'} even</p>}
    </>;
}

/** What is still to give, and how much of the money between friends has changed hands. */
export function Progress({ transfers, payments }: { transfers: Transfer[]; payments: Payment[] }) {
    const done = payments.map((payment) => ({ ...payment, amount: payment.amount + payment.waived }));
    const paid = sum(done);
    const all = sum([...done, ...transfers]);
    return <div className="split-progress">
        <p><span><strong><Money value={sum(transfers)} exact /></strong> still to give, in {transfers.length} {transfers.length === 1 ? 'payment' : 'payments'}</span>
            {paid > 0 && <small><Money value={paid} exact /> of <Money value={all} exact /> {payments.some(({ waived, loan }) => waived > 0 || loan !== null) ? 'settled' : 'paid'}</small>}</p>
        {paid > 0 && <div role="progressbar" aria-label="Paid so far" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((paid / all) * 100)}><span style={{ width: `${(paid / all) * 100}%` }} /></div>}
    </div>;
}

export function Payments({ members, colors, payments, expenses, onUndo }: Props & { payments: Payment[]; expenses: Expense[]; onUndo?: (payment: Payment) => void }) {
    return <ul className="split-tiles">{payments.map((payment) => <li key={payment.id}>
        <Avatar name={members.find(({ id }) => id === payment.from)?.name ?? ''} colors={colors} />
        <p>{transferText(members, payment, payment.loan === null && payment.amount > 0)}<small>{payment.amount > 0 && payment.waived > 0 && <><Money value={payment.waived} exact /> forgiven, </>}{payment.amount === 0 && 'forgiven, '}{payment.loan === null ? dayTitle(payment.date) : onUndo ? <>later, <Link href="/transactions">in Loans</Link></> : 'to be paid later'}{paymentNote(members, expenses, payment)}</small></p>
        <b><Money value={payment.amount || payment.waived} exact /></b>
        {onUndo && <button type="button" className="split-undo" aria-label={`${payment.loan === null ? 'Delete payment' : 'Take back from Loans'}: ${transferText(members, payment, true)} ${taka(payment.amount)}`} title={payment.loan === null ? 'Delete' : 'Take back from Loans'} onClick={() => onUndo(payment)}>{payment.loan === null ? <Trash2 aria-hidden="true" /> : <Undo2 aria-hidden="true" />}</button>}
    </li>)}</ul>;
}
