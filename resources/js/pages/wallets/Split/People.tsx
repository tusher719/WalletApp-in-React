import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { TooltipPortal } from '@radix-ui/react-tooltip';
import { useState } from 'react';
import { Money } from '../Dashboard/format';
import { Avatar, memberName, type Member, type Payment } from './split';

function Person({ member, payments, colors }: { member: Member; payments: Payment[]; colors: Map<string, string> }) {
    const [open, setOpen] = useState(false);
    const { id, name, is_me: me, paid, share, balance } = member;
    const sum = (side: 'from' | 'to', loans = false) => payments.reduce((total, payment) => total + (payment[side] === id && (payment.loan !== null) === loans ? payment.amount : 0), 0);
    const [gave, got] = [sum('from'), sum('to')];
    /** To give or to get later. */
    const [owes, lent] = [sum('from', true), sum('to', true)];
    const waived = (side: 'from' | 'to') => payments.reduce((total, payment) => total + (payment[side] === id ? payment.waived : 0), 0);
    const [forgave, forgiven] = [waived('to'), waived('from')];
    return <Tooltip open={open} onOpenChange={setOpen}>
        {/* A press would close the tooltip, but on a phone it is the only way to open it. */}
        <TooltipTrigger asChild><button type="button" aria-label={memberName(member)} onPointerDown={(event) => event.preventDefault()} onClick={(event) => { event.preventDefault(); setOpen(true); }}><Avatar name={name} colors={colors} /></button></TooltipTrigger>
        {/* On top of the page, so that the panel doesn't cut it off. */}
        <TooltipPortal><TooltipContent className="split-tip" side="bottom" align="start" sideOffset={8} collisionPadding={12}>
            <strong>{memberName(member)}{me && <small>{name}</small>}</strong>
            <dl>
                <div><dt>Paid</dt><dd><Money value={paid} exact /></dd></div>
                <div><dt>Share</dt><dd><Money value={share} exact /></dd></div>
                {gave > 0 && <div><dt>Gave to others</dt><dd><Money value={gave} exact /></dd></div>}
                {got > 0 && <div><dt>Got from others</dt><dd><Money value={got} exact /></dd></div>}
                {forgave > 0 && <div><dt>Forgave others</dt><dd><Money value={forgave} exact /></dd></div>}
                {forgiven > 0 && <div><dt>Forgiven by others</dt><dd><Money value={forgiven} exact /></dd></div>}
                {owes > 0 && <div><dt>Gives later, in Loans</dt><dd><Money value={owes} exact /></dd></div>}
                {lent > 0 && <div><dt>Gets later, in Loans</dt><dd><Money value={lent} exact /></dd></div>}
                <div data-state={balance > 0 ? 'gets' : balance < 0 ? 'owes' : undefined}>{balance ? <><dt>{balance > 0 ? 'Still get' : 'Still owe'}{!me && 's'}</dt><dd><Money value={Math.abs(balance)} exact /></dd></> : <><dt>Balance</dt><dd>Even</dd></>}</div>
            </dl>
        </TooltipContent></TooltipPortal>
    </Tooltip>;
}

/** Everyone as a row of avatars that overlap. The amounts of each are in a tooltip. */
export default function People({ members, payments, colors }: { members: Member[]; payments: Payment[]; colors: Map<string, string> }) {
    return <TooltipProvider delayDuration={100} disableHoverableContent>
        <ul className="split-people" aria-label="People">{members.map((member) => <li key={member.id}><Person member={member} payments={payments} colors={colors} /></li>)}</ul>
    </TooltipProvider>;
}
