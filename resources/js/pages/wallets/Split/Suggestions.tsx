import { ReceiptPhoto } from '@/components/Receipt';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { Check, Pencil, X } from 'lucide-react';
import { useState } from 'react';
import { Money, dayTitle } from '../Dashboard/format';
import { plural } from '../WalletCollection';
import { Avatar, eventUrl, memberName, taka, type Expense, type Member, type SplitEvent, type Suggestion } from './split';

const inText = (day: string) => day.replace(/^(Today|Yesterday)/, (word) => word.toLowerCase());

/** Expenses that guests sent. They don't count until the user approves them. Without `onEdit` they are only shown. */
export default function Suggestions({ event, suggestions, expenses, members, colors, onEdit, onReject }: {
    event: SplitEvent; suggestions: Suggestion[]; expenses: Expense[]; members: Member[]; colors: Map<string, string>; onEdit?: (suggestion: Suggestion) => void; onReject?: (suggestion: Suggestion) => void;
}) {
    const [busy, setBusy] = useState<number | null>(null);
    const nameOf = (id: number, inside = false) => { const member = members.find((item) => item.id === id); return !member ? 'Someone' : inside && member.is_me ? 'you' : memberName(member); };
    const approve = (suggestion: Suggestion) => router.post(`${eventUrl(event)}/suggestions/${suggestion.id}/approve`, {}, {
        preserveScroll: true,
        onStart: () => setBusy(suggestion.id),
        onFinish: () => setBusy(null),
        onSuccess: () => notify.success(`${suggestion.title} added`, 'It counts for everyone now.'),
        onError: (messages) => notify.error('It was not approved', Object.values(messages)[0]),
    });

    return <ul className="split-asks">{suggestions.map((suggestion) => {
        const { id, title, amount, shares, items, method, date, receipt } = suggestion;
        /** Maybe the user wrote it down already. */
        const same = onEdit && expenses.find((expense) => expense.amount === amount);
        const parts = shares.map((share) => share.amount);
        const sharing = shares.length === members.length ? 'Everyone' : shares.map((share, index) => nameOf(share.member_id, index > 0)).join(', ');
        return <li key={id}>
            <Avatar name={members.find((member) => member.id === suggestion.sent_by)?.name ?? ''} colors={colors} />
            <div className="split-ask">
                <p><strong>{title}</strong><b><Money value={amount} exact /></b></p>
                <dl>
                    <div><dt>Sent by</dt><dd>{nameOf(suggestion.sent_by)}, {inText(dayTitle(suggestion.sent_on))}</dd></div>
                    <div><dt>Paid by</dt><dd>{nameOf(suggestion.paid_by)}, {inText(dayTitle(date))}</dd></div>
                    <div><dt>For</dt><dd>{sharing}, {method === 'equal' ? `${taka(Math.min(...parts))} each` : `by ${method}`}</dd></div>
                    {items.length > 0 && <div><dt>{plural(items.length, 'item')}</dt><dd>{items.map((item) => `${item.name} ${taka(item.amount)}`).join(', ')}</dd></div>}
                    {receipt && <div><dt>Bill</dt><dd><ReceiptPhoto url={receipt} title={title} /></dd></div>}
                </dl>
                {method !== 'equal' && <p className="split-ask-parts">{shares.map((share) => `${nameOf(share.member_id)} ${taka(share.amount)}`).join(', ')}</p>}
                {same && <p className="split-ask-same">{same.title} ({inText(dayTitle(same.date))}) has the same amount. Check that it is not the same expense.</p>}
                {onEdit && onReject && <div className="split-ask-do">
                    <button type="button" className="account-button" data-primary disabled={busy !== null} onClick={() => approve(suggestion)}><Check aria-hidden="true" />{busy === id ? 'Adding…' : 'Approve'}</button>
                    <button type="button" className="account-button" disabled={busy !== null} onClick={() => onEdit(suggestion)}><Pencil aria-hidden="true" />Change first</button>
                    <button type="button" className="account-button" data-danger disabled={busy !== null} onClick={() => onReject(suggestion)}><X aria-hidden="true" />Reject</button>
                </div>}
            </div>
        </li>;
    })}</ul>;
}
