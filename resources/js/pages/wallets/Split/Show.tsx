import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { notify } from '@/utils/toast';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { ArrowLeftRight, ChevronLeft, HandCoins, Pencil, Plus, Share2, Trash2, UserRoundSearch } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import '../../../../css/split.css';
import { Money } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';
import Details from './Details';
import EventForm from './EventForm';
import ExpenseForm from './ExpenseForm';
import Expenses from './Expenses';
import LoanForm from './LoanForm';
import MoneyForm from './MoneyForm';
import PayForm from './PayForm';
import People from './People';
import RecordForm from './RecordForm';
import { Payments, Progress, Transfers } from './SettleUp';
import ShareDialog from './ShareDialog';
import Suggestions from './Suggestions';
import { DeleteDialog, DeleteEvent, EventBadge, FALLBACK, Faces, colorsOf, eventUrl, facesOf, memberName, paymentNote, taka, transferText, type Expense, type Guests, type Known, type LoanPerson, type Option, type Payment, type SplitEvent, type Suggestion, type Transfer } from './split';

type Open = 'edit' | 'delete' | 'share' | 'expense' | 'money' | 'record' | { edit: Expense; items?: boolean; copy?: boolean } | { remove: Expense } | { pay: number; to?: number } | { who: number } | { undo: Payment } | { loan: Transfer[] } | { change: Suggestion } | { reject: Suggestion } | null;

export default function Show({ event, expenses, payments, suggestions, guests, known, people, accounts, categories }: { event: SplitEvent; expenses: Expense[]; payments: Payment[]; suggestions: Suggestion[]; guests: Guests; known: Known[]; people: LoanPerson[]; accounts: Option[]; categories: Option[] }) {
    const [open, setOpen] = useState<Open>(null);
    const [updating, setUpdating] = useState(false);
    const close = () => setOpen(null);
    const { members, transfers, record, my_share: share, my_cost: cost, my_balance: balance } = event;
    const mine = members.some(({ is_me: me }) => me);
    const { auth } = usePage<SharedData>().props;
    const names = known.map(({ name }) => name);
    const faces = facesOf([...known, ...members, { name: auth.user.name, photo: auth.user.avatar }]);
    // The same names in the same order as in the form, so that everyone has the same colour there.
    const colors = colorsOf([auth.user.name, ...names, ...members.map(({ name }) => name)]);
    /** What the user gives or gets, and so can go to Loans. */
    const own = transfers.filter(({ from, to }) => members.some(({ id, is_me: me }) => me && (id === from || id === to)));
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Split', href: '/wallet/split' }, { title: event.name, href: eventUrl(event) }];
    const nameOf = (id: number, inside = false) => { const member = members.find((item) => item.id === id); return !member ? '' : inside && member.is_me ? 'you' : memberName(member); };

    const updateRecord = () => router.post(`${eventUrl(event)}/record`, {}, {
        preserveScroll: true,
        onStart: () => setUpdating(true),
        onFinish: () => setUpdating(false),
        onSuccess: () => notify.success('The record is up to date'),
        onError: (messages) => notify.error('The record was not changed', Object.values(messages)[0]),
    });

    return <AppLayout breadcrumbs={breadcrumbs}><Faces.Provider value={faces}>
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

            {suggestions.length > 0 && <section className="dash-panel account-list" id="approve">
                <header className="dash-head"><h2>Waiting for your approval</h2><span className="dash-share">Not counted yet</span></header>
                <Suggestions event={event} suggestions={suggestions} expenses={expenses} members={members} colors={colors} onEdit={(suggestion) => setOpen({ change: suggestion })} onReject={(suggestion) => setOpen({ reject: suggestion })} />
            </section>}

            <section className="dash-panel account-list">
                <header className="dash-head"><h2>Settle up</h2><div className="split-go">{(expenses.length > 0 || payments.length > 0) && <button type="button" className="account-button" onClick={() => setOpen({ who: members[0].id })}><UserRoundSearch aria-hidden="true" />Full details</button>}{members.length > 1 && <button type="button" className="account-button" onClick={() => setOpen('money')}><ArrowLeftRight aria-hidden="true" />Money given</button>}{own.length > 1 && <button type="button" className="account-button" onClick={() => setOpen({ loan: own })}><HandCoins aria-hidden="true" />Move all to Loans</button>}</div></header>
                {expenses.length === 0 && !transfers.length ? <p className="split-note">Add the expenses first. Then you see here who gives whom how much.</p> : transfers.length > 0 ? <>
                    <Progress transfers={transfers} payments={payments} />
                    <Transfers members={members} colors={colors} transfers={transfers} onShow={(who) => setOpen({ who })} onPay={(from, to) => setOpen({ pay: from, to })} onLoan={(list) => setOpen({ loan: list })} />
                    {mine && <p className="split-note">{record ? `${taka(record.amount)} is in your Records as your share.` : 'When everyone is even, you can add your share to Records.'}</p>}
                </> : <div className="split-done">
                    <p><strong>Everyone is even.</strong> {event.in_loans > 0 && <><Money value={event.in_loans} exact /> of it is for later, in <Link href="/transactions">Loans</Link>. </>}{!mine ? '' : cost <= 0 ? 'This cost you nothing.' : !record ? <>{cost === share ? 'Your share was' : 'It cost you'} <Money value={cost} exact />{cost > share ? <>, with <Money value={Math.round((cost - share) * 100) / 100} exact /> you forgave</> : cost < share && <>, without <Money value={Math.round((share - cost) * 100) / 100} exact /> you were forgiven</>}. Add it to Records, so that your balance and budgets count it.</>
                        : record.amount === cost ? <>Your share of <Money value={cost} exact /> is in Records.</> : <>Your share is now <Money value={cost} exact />, but Records has <Money value={record.amount} exact />.</>}</p>
                    {cost > 0 && !record && <button type="button" className="account-button" data-primary onClick={() => setOpen('record')}><Plus aria-hidden="true" />Add to Records</button>}
                    {cost > 0 && record && record.amount !== cost && <button type="button" className="account-button" data-primary disabled={updating} onClick={updateRecord}>Update the record</button>}
                </div>}
                {payments.length > 0 && <>
                    <h3 className="split-sub">{event.in_loans > 0 ? 'Paid or in Loans' : 'Paid'}</h3>
                    <Payments members={members} colors={colors} payments={payments} expenses={expenses} onUndo={(payment) => setOpen({ undo: payment })} />
                </>}
            </section>

            <section className="dash-panel account-list">
                <header className="dash-head"><h2>Expenses</h2><button type="button" className="account-button" data-primary onClick={() => setOpen('expense')}><Plus aria-hidden="true" />Add expense</button></header>
                {expenses.length === 0 ? <p className="dash-empty">Nothing paid yet. Add the first expense to start.</p> : <Expenses expenses={expenses} payments={payments} members={members} colors={colors} onEdit={(expense, how) => setOpen({ edit: expense, ...how })} onDelete={(expense) => setOpen({ remove: expense })} />}
            </section>
        </div>

        {open === 'edit' && <EventForm event={event} known={names} onClose={close} />}
        {open === 'delete' && <DeleteEvent event={event} onClose={close} />}
        {open === 'share' && <ShareDialog event={event} guests={guests} expenses={expenses} payments={payments} onClose={close} />}
        {open === 'expense' && <ExpenseForm event={event} colors={colors} onClose={close} />}
        {open === 'money' && <MoneyForm event={event} onClose={close} />}
        {open === 'record' && <RecordForm event={event} accounts={accounts} categories={categories} onClose={close} />}
        {open && typeof open === 'object' && 'edit' in open && <ExpenseForm event={event} payments={payments} expense={open.edit} items={open.items} copy={open.copy} colors={colors} onClose={close} />}
        {open && typeof open === 'object' && 'change' in open && <ExpenseForm event={event} suggestion={open.change} colors={colors} onClose={close} />}
        {open && typeof open === 'object' && 'reject' in open && <DeleteDialog title={`Reject ${open.reject.title}?`} confirm="Reject" url={`${eventUrl(event)}/suggestions/${open.reject.id}`} done={`${open.reject.title} rejected`} onClose={close}>
            <p><strong><Money value={open.reject.amount} exact /></strong>, sent by {nameOf(open.reject.sent_by, true)}. It is deleted and never counts.</p>
        </DeleteDialog>}
        {open && typeof open === 'object' && 'pay' in open && <PayForm event={event} from={open.pay} to={open.to} onClose={close} />}
        {open && typeof open === 'object' && 'who' in open && <Details members={members} expenses={expenses} payments={payments} transfers={transfers} colors={colors} start={open.who} onPay={(from, to) => setOpen({ pay: from, to })} onClose={close} />}
        {open && typeof open === 'object' && 'loan' in open && <LoanForm event={event} transfers={open.loan} people={people} colors={colors} onClose={close} />}
        {open && typeof open === 'object' && 'remove' in open && <DeleteDialog title={`Delete ${open.remove.title}?`} url={`${eventUrl(event)}/expenses/${open.remove.id}`} done={`${open.remove.title} deleted`} onClose={close}>
            <p><strong><Money value={open.remove.amount} exact /></strong>, paid by {nameOf(open.remove.paid_by, true)}. What everyone owes changes with it.{payments.some(({ expense }) => expense === open.remove.id) && ' The money that others gave for it is deleted too.'}</p>
        </DeleteDialog>}
        {open && typeof open === 'object' && 'undo' in open && <DeleteDialog title={open.undo.loan === null ? 'Delete this payment?' : 'Take back from Loans?'} confirm={open.undo.loan === null ? undefined : 'Take back'} url={`${eventUrl(event)}/payments/${open.undo.id}`} done={open.undo.loan === null ? 'Payment deleted' : 'It is open here again'} onClose={close}>
            {open.undo.loan === null ? <p>{transferText(members, open.undo, open.undo.amount > 0)} <strong><Money value={open.undo.amount || open.undo.waived} exact /></strong>{open.undo.waived > 0 && (open.undo.amount > 0 ? <>, and <strong><Money value={open.undo.waived} exact /></strong> was forgiven</> : ', all forgiven')}{paymentNote(members, expenses, open.undo)}. What everyone owes changes with it.</p>
                : <p><strong><Money value={open.undo.amount} exact /></strong> of {open.undo.loan} is deleted in Loans, and is open here again.</p>}
        </DeleteDialog>}
    </Faces.Provider></AppLayout>;
}
