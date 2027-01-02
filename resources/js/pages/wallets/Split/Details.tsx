import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { useBackToClose } from '@/hooks/use-back-to-close';
import { Link } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { Money, dayTitle } from '../Dashboard/format';
import { Avatar, friendUrl, memberName, paymentNote, taka, transferText, withTaka, type Expense, type Member, type Payment, type Transfer } from './split';

interface Line { key: string; text: string; note?: string; amount: number }

const sum = (lines: Line[]) => lines.reduce((total, { amount }) => total + Math.round(amount * 100), 0) / 100;

/** One step of the sum, with what it is made of. */
function Part({ title, sign, lines, empty }: { title: string; sign: '+' | '−'; lines: Line[]; empty?: string }) {
    if (!lines.length && !empty) return null;
    return <section data-state={!lines.length ? undefined : sign === '+' ? 'gets' : 'owes'}>
        <h3>{title}<b>{lines.length > 0 && sign} <Money value={sum(lines)} exact /></b></h3>
        {lines.length ? <ul>{lines.map(({ key, text, note, amount }) => <li key={key}><span>{text}{note && <small>{withTaka(note)}</small>}</span><Money value={amount} exact /></li>)}</ul> : <p>{empty}</p>}
    </section>;
}

/** Everything about one person, next to the page: what they paid, what they used, and what they gave and got. It adds up to what they get or owe. */
export default function Details({ members, expenses, payments, transfers, colors, start, onPay, onClose }: { members: Member[]; expenses: Expense[]; payments: Payment[]; transfers: Transfer[]; colors: Map<string, string>; start: number; onPay?: (from: number, to: number) => void; onClose: () => void }) {
    useBackToClose(onClose);
    const [who, setWho] = useState(start);
    const member = members.find(({ id }) => id === who) ?? members[0];
    const { id, is_me: me, balance } = member;
    const name = (other: number) => { const found = members.find((item) => item.id === other); return !found ? '' : found.is_me ? 'you' : found.name; };
    const s = me ? '' : 's';

    const money = (side: 'from' | 'to'): Line[] => payments.filter((payment) => payment[side] === id).map((payment) => ({
        key: `${payment.id}`,
        text: `${side === 'from' ? 'To' : 'From'} ${name(payment[side === 'from' ? 'to' : 'from'])}${paymentNote(members, expenses, payment)}`,
        note: [payment.loan === null ? dayTitle(payment.date) : 'To be paid later', payment.waived > 0 && (payment.amount > 0 ? `${taka(payment.waived)} of it forgiven` : 'forgiven')].filter(Boolean).join(', '),
        amount: Math.round((payment.amount + payment.waived) * 100) / 100,
    }));
    const plan = transfers.filter(({ from, to }) => from === id || to === id);
    const state: ReactNode = balance === 0 ? (me ? 'You are even' : 'Is even') : <>{me ? 'You ' : ''}{balance > 0 ? (me ? 'get' : 'Gets') : me ? 'owe' : 'Owes'} <strong><Money value={Math.abs(balance)} exact /></strong></>;

    return <Sheet open onOpenChange={(open) => !open && onClose()}>
        <SheetContent className="split-sheet">
            <header><SheetTitle>Full details</SheetTitle><SheetDescription>How the amount of each person comes about.</SheetDescription></header>
            <div className="split-sheet-who" role="group" aria-label="Whose details">{members.map((other) => <button key={other.id} type="button" aria-pressed={other === member} aria-label={memberName(other)} title={memberName(other)} onClick={() => setWho(other.id)}><Avatar name={other.name} colors={colors} /></button>)}</div>
            <div className="split-sheet-body" key={id}>
                <div className="split-sheet-sum" data-state={balance > 0 ? 'gets' : balance < 0 ? 'owes' : undefined}>
                    <Avatar name={member.name} colors={colors} />
                    <p>{memberName(member)}<span>{state}</span></p>
                    {member.friend && <Link href={friendUrl({ id: member.friend })} replace>Profile</Link>}
                </div>
                {plan.length > 0 && <section>
                    <h3>To be even</h3>
                    <ul className="split-sheet-plan">{plan.map((transfer) => <li key={`${transfer.from}-${transfer.to}`} data-state={transfer.to === id ? 'gets' : 'owes'}>
                        <span>{transferText(members, transfer)}<small><Money value={transfer.amount} exact /></small></span>
                        {onPay && <button type="button" onClick={() => onPay(transfer.from, transfer.to)}><Check aria-hidden="true" />Mark paid</button>}
                    </li>)}</ul>
                </section>}
                <Part title="Paid for expenses" sign="+" empty="Nothing so far." lines={expenses.filter((expense) => expense.paid_by === id).map((expense) => ({ key: `${expense.id}`, text: expense.title, note: dayTitle(expense.date), amount: expense.amount }))} />
                <Part title={me ? 'Your share' : 'Own share'} sign="−" empty="Not in any expense." lines={expenses.flatMap((expense) => expense.shares.filter((share) => share.member_id === id).map((share) => ({ key: `${expense.id}`, text: expense.title, note: `of ${taka(expense.amount)}, ${expense.shares.length === 1 ? 'for one person' : `for ${expense.shares.length} people`}`, amount: share.amount })))} />
                <Part title="Gave to others" sign="+" lines={money('from')} />
                <Part title="Got from others" sign="−" lines={money('to')} />
                <p className="split-sheet-end" data-state={balance > 0 ? 'gets' : balance < 0 ? 'owes' : undefined}>{balance === 0 ? 'Comes to zero' : balance > 0 ? `Still get${s}` : `Still owe${s}`}<b><Money value={Math.abs(balance)} exact /></b></p>
            </div>
        </SheetContent>
    </Sheet>;
}
