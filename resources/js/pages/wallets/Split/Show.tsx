import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ChevronLeft, Pencil, Plus, Share2, Trash2 } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import '../../../../css/split.css';
import { Money, dayTitle } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';
import EventForm from './EventForm';
import ExpenseForm from './ExpenseForm';
import PayForm from './PayForm';
import People from './People';
import RecordForm from './RecordForm';
import { Payments, Progress, Transfers } from './SettleUp';
import ShareDialog from './ShareDialog';
import { DeleteDialog, DeleteEvent, EventBadge, FALLBACK, colorsOf, eventUrl, memberName, taka, transferText, type Expense, type Option, type Payment, type SplitEvent, type Transfer } from './split';

type Open = 'edit' | 'delete' | 'share' | 'expense' | 'record' | { edit: Expense } | { remove: Expense } | { pay: Transfer } | { undo: Payment } | null;

export default function Show({ event, expenses, payments, known, accounts, categories }: { event: SplitEvent; expenses: Expense[]; payments: Payment[]; known: string[]; accounts: Option[]; categories: Option[] }) {
    const [open, setOpen] = useState<Open>(null);
    const [updating, setUpdating] = useState(false);
    const close = () => setOpen(null);
    const { members, transfers, record, my_share: share, my_balance: balance } = event;
    const mine = members.some(({ is_me: me }) => me);
    const { auth } = usePage<SharedData>().props;
    // The same names in the same order as in the form, so that everyone has the same colour there.
    const colors = colorsOf([auth.user.name, ...known, ...members.map(({ name }) => name)]);
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Split', href: '/wallet/split' }, { title: event.name, href: eventUrl(event) }];
    const nameOf = (id: number, inside = false) => { const member = members.find((item) => item.id === id); return !member ? '' : inside && member.is_me ? 'you' : memberName(member); };
    const sharedBy = ({ shares }: Expense) => (shares.length === members.length ? 'for everyone' : `for ${shares.map(({ member_id: id }) => nameOf(id, true)).join(', ')}`);

    const updateRecord = () => router.post(`${eventUrl(event)}/record`, {}, {
        preserveScroll: true,
        onStart: () => setUpdating(true),
        onFinish: () => setUpdating(false),
        onSuccess: () => notify.success('The record is up to date'),
        onError: (messages) => notify.error('The record was not changed', Object.values(messages)[0]),
    });

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title={event.name} />

        <div className="dash">
            <div className="dash-panel account-card">
                <header className="account-bar">
                    <Link href="/wallet/split" className="account-back" aria-label="Back to events"><ChevronLeft aria-hidden="true" /></Link>
                    <h2>Event Details</h2>
                    <div className="account-bar-actions">
                        <button type="button" className="account-button" onClick={() => setOpen('share')}><Share2 aria-hidden="true" />Share</button>
                        <button type="button" className="account-button" onClick={() => setOpen('edit')}><Pencil aria-hidden="true" />Edit</button>
                        <button type="button" className="account-button" data-danger onClick={() => setOpen('delete')}><Trash2 aria-hidden="true" />Delete</button>
                    </div>
                </header>
                <div className="account-info goal-info">
                    <ItemIcon icon={event.icon ?? FALLBACK.icon} color={event.color ?? FALLBACK.color} />
                    <div className="account-name">
                        <h1>{event.name}<EventBadge event={event} /></h1>
                        <p>{formatDate(event.date)}, {plural(members.length, 'person', 'people')}{event.note && `. ${event.note}`}</p>
                    </div>
                    <dl className="goal-figures split-figures">
                        <div><dt>Total</dt><dd><Money value={event.total} exact /></dd></div>
                        {mine && <div><dt>Your share</dt><dd><Money value={share} exact /></dd></div>}
                        {balance !== 0 && <div><dt>{balance > 0 ? 'You get' : 'You owe'}</dt><dd className={balance > 0 ? 'is-good' : 'is-bad'}><Money value={Math.abs(balance)} exact /></dd></div>}
                    </dl>
                </div>
                <People members={members} payments={payments} colors={colors} />
            </div>

            <section className="dash-panel account-list">
                <header className="dash-head"><h2>Settle up</h2>{transfers.length > 0 && <span className="dash-share">{plural(transfers.length, 'payment')} to go</span>}</header>
                {expenses.length === 0 ? <p className="split-note">Add the expenses first. Then you see here who gives whom how much.</p> : transfers.length > 0 ? <>
                    {payments.length > 0 && <Progress transfers={transfers} payments={payments} />}
                    <Transfers members={members} colors={colors} transfers={transfers} onPay={(transfer) => setOpen({ pay: transfer })} />
                    {mine && <p className="split-note">{record ? `${taka(record.amount)} is in your Records as your share.` : 'When everyone is even, you can add your share to Records.'}</p>}
                </> : <div className="split-done">
                    <p><strong>Everyone is even.</strong> {!mine ? '' : share <= 0 ? 'You had no share in this.' : !record ? <>Your share was <Money value={share} exact />. Add it to Records, so that your balance and budgets count it.</>
                        : record.amount === share ? <>Your share of <Money value={share} exact /> is in Records.</> : <>Your share is now <Money value={share} exact />, but Records has <Money value={record.amount} exact />.</>}</p>
                    {share > 0 && !record && <button type="button" className="account-button" data-primary onClick={() => setOpen('record')}><Plus aria-hidden="true" />Add to Records</button>}
                    {share > 0 && record && record.amount !== share && <button type="button" className="account-button" data-primary disabled={updating} onClick={updateRecord}>Update the record</button>}
                </div>}
                {payments.length > 0 && <>
                    <h3 className="split-sub">Paid</h3>
                    <Payments members={members} colors={colors} payments={payments} onUndo={(payment) => setOpen({ undo: payment })} />
                </>}
            </section>

            <section className="dash-panel account-list">
                <header className="dash-head"><h2>Expenses</h2><button type="button" className="account-button" data-primary onClick={() => setOpen('expense')}><Plus aria-hidden="true" />Add expense</button></header>
                {expenses.length === 0 ? <p className="dash-empty">Nothing paid yet. Add the first expense to start.</p> : <ul className="split-rows">{expenses.map((expense) => <li key={expense.id}>
                    <p>{expense.title}<small>{dayTitle(expense.date)}, {nameOf(expense.paid_by, true)} paid {sharedBy(expense)}{expense.method !== 'equal' && `, by ${expense.method}`}</small></p>
                    <b><Money value={expense.amount} exact /></b>
                    <span>
                        <button type="button" aria-label={`Edit ${expense.title}`} title="Edit" onClick={() => setOpen({ edit: expense })}><Pencil aria-hidden="true" /></button>
                        <button type="button" aria-label={`Delete ${expense.title}`} title="Delete" data-danger onClick={() => setOpen({ remove: expense })}><Trash2 aria-hidden="true" /></button>
                    </span>
                </li>)}</ul>}
            </section>
        </div>

        {open === 'edit' && <EventForm event={event} known={known} onClose={close} />}
        {open === 'delete' && <DeleteEvent event={event} onClose={close} />}
        {open === 'share' && <ShareDialog event={event} expenses={expenses} onClose={close} />}
        {open === 'expense' && <ExpenseForm event={event} colors={colors} onClose={close} />}
        {open === 'record' && <RecordForm event={event} accounts={accounts} categories={categories} onClose={close} />}
        {open && typeof open === 'object' && 'edit' in open && <ExpenseForm event={event} expense={open.edit} colors={colors} onClose={close} />}
        {open && typeof open === 'object' && 'pay' in open && <PayForm event={event} transfer={open.pay} onClose={close} />}
        {open && typeof open === 'object' && 'remove' in open && <DeleteDialog title={`Delete ${open.remove.title}?`} url={`${eventUrl(event)}/expenses/${open.remove.id}`} done={`${open.remove.title} deleted`} onClose={close}>
            <p><strong><Money value={open.remove.amount} exact /></strong>, paid by {nameOf(open.remove.paid_by, true)}. What everyone owes changes with it.</p>
        </DeleteDialog>}
        {open && typeof open === 'object' && 'undo' in open && <DeleteDialog title="Delete this payment?" url={`${eventUrl(event)}/payments/${open.undo.id}`} done="Payment deleted" onClose={close}>
            <p>{transferText(members, open.undo, true)} <strong><Money value={open.undo.amount} exact /></strong>. It is open again after this.</p>
        </DeleteDialog>}
    </AppLayout>;
}
