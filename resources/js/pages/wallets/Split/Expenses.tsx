import { ReceiptMark, ReceiptPhoto } from '@/components/Receipt';
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { notify } from '@/utils/toast';
import { Copy, EllipsisVertical, Eye, EyeOff, ListPlus, MessageSquareText, Pencil, Trash2, Users, type LucideIcon } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Money, dayTitle } from '../Dashboard/format';
import { plural } from '../WalletCollection';
import { Avatar, expenseText, memberName, type Expense, type Member, type Payment } from './split';

/** As many avatars as fit in a row. */
const FACES = 6;

/** Guests can't change anything: they have no `onEdit` and `onDelete`. */
interface Props { members: Member[]; payments: Payment[]; colors: Map<string, string>; onEdit?: (expense: Expense, how?: { items?: boolean; copy?: boolean }) => void; onDelete?: (expense: Expense) => void }

/** All expenses, under the day they were made, so that the day is there once. */
export default function Expenses({ expenses, ...rest }: Props & { expenses: Expense[] }) {
    const days = [...new Set(expenses.map(({ date }) => date))];
    return days.map((day) => {
        const list = expenses.filter(({ date }) => date === day);
        return <div key={day} className="split-day">
            <h3>{dayTitle(day)}{list.length > 1 && <span><Money value={list.reduce((sum, { amount }) => sum + Math.round(amount * 100), 0) / 100} exact /></span>}</h3>
            <ul>{list.map((expense) => <Row key={expense.id} expense={expense} {...rest} />)}</ul>
        </div>;
    });
}

/** Opens to what was bought and what it comes to for each one. */
function Row({ expense, members, payments, colors, onEdit, onDelete }: Props & { expense: Expense }) {
    /** What is open under the row: everything, or only who it is for. */
    const [view, setView] = useState<'all' | 'members' | null>(null);
    const open = view !== null;
    const show = (next: 'all' | 'members') => setView(view === next ? null : next);
    /** A dialog takes the focus, so the menu must not take it back. */
    const dialog = useRef(false);
    const id = useId();
    const { title, amount, items, shares, method, receipt } = expense;
    /** What others gave the one who paid, as a part of it. */
    const given = payments.filter((payment) => payment.expense === expense.id);
    const payer = members.find((member) => member.id === expense.paid_by);
    const sharing = members.flatMap((member) => shares.filter((share) => share.member_id === member.id).map((share) => ({ member, share })));
    const mine = sharing.find(({ member }) => member.is_me)?.share.amount;
    const names = sharing.map(({ member }) => (member.is_me ? 'you' : member.name));
    const who = names.length === members.length ? 'everyone' : names.length > 3 ? `${names.length} of ${members.length} people` : names.join(', ');

    const left = members.filter(({ id: member }) => !shares.some((share) => share.member_id === member));
    const copyText = async () => {
        const text = expenseText(expense, members, payments);
        try {
            await navigator.clipboard.writeText(text);
        } catch {
            // Without https the browser only copies what is selected.
            const field = document.body.appendChild(Object.assign(document.createElement('textarea'), { value: text }));
            field.select();
            const copied = document.execCommand('copy');
            field.remove();
            if (!copied) {
                notify.error('It could not be copied', 'Use Share at the top of the page.');
                return;
            }
        }
        notify.success('Copied', 'Paste it in the chat with your friends.');
    };
    const people = left.length ? `${sharing.length} of ${members.length} people` : plural(members.length, 'person', 'people');
    const faces = sharing.length > FACES ? FACES - 1 : FACES;
    /** What belongs together is a group, with a line between the groups. */
    const actions = [
        [
            { label: view === 'all' ? 'Hide details' : 'View details', icon: view === 'all' ? EyeOff : Eye, dialog: false, run: () => show('all') },
            { label: view === 'members' ? 'Hide members' : 'Members', hint: String(sharing.length), icon: Users, dialog: false, run: () => show('members') },
        ],
        onEdit ? [
            { label: items.length ? 'Change items' : 'Add items', hint: items.length ? String(items.length) : undefined, icon: ListPlus, dialog: true, run: () => onEdit(expense, { items: true }) },
            { label: 'Edit expense', icon: Pencil, dialog: true, run: () => onEdit(expense) },
        ] : [],
        [
            ...(onEdit ? [{ label: 'Add a copy', icon: Copy, dialog: true, run: () => onEdit(expense, { copy: true }) }] : []),
            { label: 'Copy as text', icon: MessageSquareText, dialog: false, run: copyText },
        ],
        onDelete ? [{ label: 'Delete', icon: Trash2, dialog: true, run: () => onDelete(expense) }] : [],
    ].filter((group) => group.length);

    return <li data-open={open || undefined}>
        <div className="split-cost">
            <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setView(open ? null : 'all')}>
                <Avatar name={payer?.name ?? ''} colors={colors} />
                <span className="split-cost-name">{title}{receipt && <> <ReceiptMark /></>}<small>{payer && memberName(payer)} paid<span> for {who}</span>{items.length > 0 && <em>{plural(items.length, 'item')}</em>}</small></span>
                <span className="split-cost-items">{items.length ? <><span>{items.map(({ name }) => name).join(', ')}</span><small>{plural(items.length, 'item')}</small></> : <small>No items yet</small>}</span>
                <span className="split-cost-for"><span>{sharing.slice(0, faces).map(({ member }) => <Avatar key={member.id} name={member.name} colors={colors} />)}{sharing.length > faces && <i>+{sharing.length - faces}</i>}</span><small>{people}, {method === 'equal' ? 'equally' : `by ${method}`}</small></span>
                {members.some(({ is_me: me }) => me) && <span className="split-cost-mine">{mine === undefined ? 'None' : <Money value={mine} exact />}<small>your share</small></span>}
                <span className="split-cost-sum"><b><Money value={amount} exact /></b>{mine !== undefined && <small>yours <Money value={mine} exact /></small>}</span>
            </button>
            <div className="split-tools">
                <DropdownMenu modal={false}>
                    <DropdownMenuTrigger asChild><button type="button" aria-label={`More for ${title}`} title="More"><EllipsisVertical aria-hidden="true" /></button></DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="wallet-filter-menu split-menu" collisionPadding={12} onCloseAutoFocus={(event) => { if (dialog.current) event.preventDefault(); dialog.current = false; }}>
                        <DropdownMenuLabel><span>{title}</span><Money value={amount} exact /></DropdownMenuLabel>
                        {actions.map((group) => <DropdownMenuGroup key={group[group.length - 1].label}>{group.map(({ label, hint, icon: Icon, dialog: opens, run }: { label: string; hint?: string; icon: LucideIcon; dialog: boolean; run: () => void }) => <DropdownMenuItem key={label} data-delete={label === 'Delete' || undefined} onSelect={() => { dialog.current = opens; run(); }}>
                            <Icon aria-hidden="true" />{label}{hint && <small>{hint}</small>}
                        </DropdownMenuItem>)}</DropdownMenuGroup>)}
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </div>
        <div id={id} className="split-more" hidden={!open}>
            {view !== 'members' && items.length === 0 && <p className="split-none">No items written down yet. {onEdit && <button type="button" onClick={() => onEdit(expense, { items: true })}>Add items</button>}</p>}
            {view !== 'members' && items.length > 0 && <table aria-label={`What was bought for ${title}`}>
                <thead><tr><th scope="col">Item</th><th scope="col">Qty</th><th scope="col">Rate</th><th scope="col">Amount</th></tr></thead>
                <tbody>{items.map((item, index) => <tr key={index}>
                    <td>{item.name}</td>
                    <td>{item.qty === null ? '' : `${item.qty} ${item.unit ?? ''}`}</td>
                    <td>{item.rate === null ? '' : <Money value={item.rate} exact />}</td>
                    <td><Money value={item.amount} exact /></td>
                </tr>)}</tbody>
            </table>}
            {view !== 'members' && receipt && <div className="split-receipt"><h4>Bill</h4><ReceiptPhoto url={receipt} title={title} /></div>}
            <div>
                <h4>{method === 'equal' ? 'Divided equally' : `Divided by ${method}`}</h4>
                <ul>{sharing.map(({ member, share }) => <li key={member.id}><Avatar name={member.name} colors={colors} /><span>{memberName(member)}{member.id === expense.paid_by && <em>paid</em>}{share.percent !== null && <small>{share.percent}%</small>}</span><b><Money value={share.amount} exact /></b></li>)}</ul>
                {given.map((payment) => <p key={payment.id}>{members.filter(({ id: member }) => member === payment.from).map(memberName)} gave {payer?.is_me ? 'you' : payer?.name} <b><Money value={payment.amount} exact /></b> of it.</p>)}
                {left.length > 0 && <p>Not in this: {left.map(({ is_me: me, name }) => (me ? 'you' : name)).join(', ')}</p>}
                {payer && !sharing.some(({ member }) => member === payer) && <p>{memberName(payer)} paid, without a share in it.</p>}
            </div>
        </div>
    </li>;
}
