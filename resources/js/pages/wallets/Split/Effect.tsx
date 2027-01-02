import { hundredths } from '../Goals/SplitForm';
import { memberName, paymentNote, taka, transferText, withTaka, type Member } from './split';

/** `balance` in paisa: above zero they get it, below zero they owe it. */
const standing = (member: Member, balance: number) => {
    const s = member.is_me ? '' : 's';
    return balance === 0 ? `${member.is_me ? 'are' : 'is'} even` : `${balance > 0 ? `get${s}` : `owe${s}`} ${taka(Math.abs(balance) / 100)}`;
};

/** What a payment changes for the two, before it is saved. */
export default function Effect({ members, from, to, amount, waived = 0, via = null }: { members: Member[]; from: Member; to: Member; amount: string; waived?: number; via?: number | null }) {
    const moved = hundredths(amount) + Math.round(waived * 100);
    if (!moved) return null;
    return <div className="split-after" aria-live="polite">
        {hundredths(amount) > 0 && <p>{transferText(members, { from: from.id, to: to.id, amount: 0 }, true)} <b>{withTaka(taka(hundredths(amount) / 100))}</b>{paymentNote(members, [], { via, expense: null })}</p>}
        <ul>{([[from, moved], [to, -moved]] as const).map(([member, change]) => {
            const before = Math.round(member.balance * 100);
            return <li key={member.id}>{memberName(member)} {withTaka(standing(member, before + change))}<small>Before: {withTaka(standing(member, before))}</small></li>;
        })}</ul>
    </div>;
}
