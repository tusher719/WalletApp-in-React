import { Link } from '@inertiajs/react';
import { Check, HandCoins, Trash2, Undo2 } from 'lucide-react';
import { Money, dayTitle } from '../Dashboard/format';
import { Avatar, memberName, paymentNote, taka, transferText, type Expense, type Member, type Payment, type Transfer } from './split';

interface Props { members: Member[]; colors: Map<string, string> }

const sum = (list: Transfer[]) => list.reduce((total, { amount }) => total + Math.round(amount * 100), 0) / 100;

/** Who gets, and under it a row for everyone who still has to give. A press on a person shows how their amount comes about. */
export function Transfers({ members, colors, transfers, onShow, onPay, onLoan }: Props & { transfers: Transfer[]; onShow: (id: number) => void; onPay?: (from: number) => void; onLoan?: (transfers: Transfer[]) => void }) {
    const me = members.find(({ is_me: mine }) => mine)?.id;
    const getters = members.filter(({ balance }) => balance > 0);
    const givers = members.filter(({ balance }) => balance < 0);
    const even = members.filter(({ balance }) => balance === 0);
    return <div className="split-settle">
        <div>
            <h3>{getters.length > 1 ? 'Get money' : 'Gets money'}</h3>
            <ul className="split-getters">{getters.map((getter) => <li key={getter.id}><button type="button" onClick={() => onShow(getter.id)}>
                <Avatar name={getter.name} colors={colors} />
                <span>{memberName(getter)}<small>from {transfers.filter(({ to }) => to === getter.id).map(({ from }) => members.find(({ id }) => id === from)).map((giver) => (giver?.is_me ? 'you' : giver?.name)).join(', ')}</small></span>
                <b><Money value={getter.balance} exact /></b>
            </button></li>)}</ul>
        </div>
        <div>
            <h3>Still to give</h3>
            <ul className="split-givers">{givers.map((giver) => {
                const list = transfers.filter(({ from }) => from === giver.id);
                // Loans is only about the user's own debts.
                const own = list.filter(({ from, to }) => me && (from === me || to === me));
                return <li key={giver.id}>
                    <button type="button" onClick={() => onShow(giver.id)} aria-label={`Details of ${memberName(giver)}`}>
                        <Avatar name={giver.name} colors={colors} />
                        <span>{memberName(giver)}<small>{list.map(({ to, amount }, index) => <span key={to}>{index > 0 && ', '}to {members.filter(({ id }) => id === to).map((getter) => (getter.is_me ? 'you' : getter.name))}{list.length > 1 && <> <Money value={amount} exact /></>}</span>)}</small></span>
                        <b><Money value={-giver.balance} exact /></b>
                    </button>
                    {onLoan && own.length > 0 && <button type="button" className="split-undo" data-loan aria-label={`Move to Loans: ${own.map((transfer) => `${transferText(members, transfer)} ${taka(transfer.amount)}`).join(', ')}`} title="Move to Loans" onClick={() => onLoan(own)}><HandCoins aria-hidden="true" /></button>}
                    {onPay && <button type="button" className="account-button" aria-label={`Mark as paid: ${memberName(giver)} ${taka(-giver.balance)}`} onClick={() => onPay(giver.id)}><Check aria-hidden="true" />Mark paid</button>}
                </li>;
            })}</ul>
            {even.length > 0 && <p className="split-note">Even: {even.map((member) => (member.is_me ? 'you' : member.name)).join(', ')}</p>}
        </div>
    </div>;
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
