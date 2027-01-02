import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { formatDate } from '@/lib/preferences';
import { Head } from '@inertiajs/react';
import { Plus, UserRoundSearch, Wallet } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import '../../../../css/split.css';
import { Money } from '../Dashboard/format';
import { ItemIcon, plural } from '../WalletCollection';
import Details from './Details';
import ExpenseForm from './ExpenseForm';
import Expenses from './Expenses';
import People from './People';
import { Payments, Progress, Transfers } from './SettleUp';
import Suggestions from './Suggestions';
import { Avatar, EventBadge, FALLBACK, colorsOf, type Expense, type Payment, type SplitEvent, type Suggestion } from './split';

/** Remembered on this device only. */
const keyOf = (event: SplitEvent) => `split-guest-${event.id}`;
function remembered(event: SplitEvent) {
    try {
        const id = Number(localStorage.getItem(keyOf(event)));
        return event.members.some((member) => member.id === id) ? id : null;
    } catch {
        return null;
    }
}

/** An event for friends without an account. They look, and may send an expense that the owner approves. */
export default function Guest({ token, canAdd, event: shared, expenses, payments, suggestions }: { token: string; canAdd: boolean; event: SplitEvent; expenses: Expense[]; payments: Payment[]; suggestions: Suggestion[] }) {
    const [who, setWho] = useState(() => remembered(shared));
    const [adding, setAdding] = useState(false);
    const [details, setDetails] = useState<number | null>(null);
    const choose = (id: number | null) => {
        setWho(id);
        try {
            if (id) localStorage.setItem(keyOf(shared), String(id));
            else localStorage.removeItem(keyOf(shared));
        } catch {
            // Without storage they choose again next time.
        }
    };
    // The one who looks is "You", as the owner is on their own page.
    const members = shared.members.map((member) => ({ ...member, is_me: member.id === who }));
    const event = { ...shared, members };
    const colors = colorsOf(members.map(({ name }) => name));
    const me = members.find(({ is_me: mine }) => mine);
    const { transfers } = event;

    return <div className="split-guest">
        <Head title={event.name}><meta name="robots" content="noindex, nofollow" /></Head>
        <header><p><i aria-hidden="true"><Wallet /></i>Wallet App</p><AppearanceToggleDropdown /></header>
        <main className="dash">
            <div className="dash-panel account-card">
                <div className="account-info goal-info">
                    <ItemIcon icon={event.icon ?? FALLBACK.icon} color={event.color ?? FALLBACK.color} />
                    <div className="account-name"><h1>{event.name}<EventBadge event={event} /></h1><p>{formatDate(event.date)}, {plural(members.length, 'person', 'people')}</p></div>
                    <dl className="goal-figures split-figures">
                        <div><dt>Total</dt><dd><Money value={event.total} exact /></dd></div>
                        {me && <div><dt>Your share</dt><dd><Money value={me.share} exact /></dd></div>}
                        {me && me.balance !== 0 && <div><dt>{me.balance > 0 ? 'You get' : 'You owe'}</dt><dd className={me.balance > 0 ? 'is-good' : 'is-bad'}><Money value={Math.abs(me.balance)} exact /></dd></div>}
                    </dl>
                </div>
                <People members={members} payments={payments} colors={colors} />
            </div>

            <section className="dash-panel account-list split-who">
                {me ? <><p>You are <strong>{me.name}</strong> <button type="button" onClick={() => choose(null)}>Not you?</button></p>
                    {canAdd && <button type="button" className="account-button" data-primary onClick={() => setAdding(true)}><Plus aria-hidden="true" />Add expense</button>}</>
                    : <><h2>Who are you?</h2><p>Choose your name to see your part{canAdd && ', and to add what you paid for'}.</p>
                        <div>{members.map((member) => <button key={member.id} type="button" onClick={() => choose(member.id)}><Avatar name={member.name} colors={colors} />{member.name}</button>)}</div></>}
            </section>

            {suggestions.length > 0 && <section className="dash-panel account-list">
                <header className="dash-head"><h2>Waiting for approval</h2><span className="dash-share">Not counted yet</span></header>
                <Suggestions event={event} suggestions={suggestions} expenses={expenses} members={members} colors={colors} />
            </section>}

            <section className="dash-panel account-list">
                <header className="dash-head"><h2>Settle up</h2><div className="split-go">{transfers.length > 0 && <span className="dash-share">{plural(transfers.length, 'payment')} to go</span>}{expenses.length > 0 && <button type="button" className="account-button" onClick={() => setDetails(who ?? members[0].id)}><UserRoundSearch aria-hidden="true" />Full details</button>}</div></header>
                {transfers.length > 0 ? <>
                    {payments.length > 0 && <Progress transfers={transfers} payments={payments} />}
                    <Transfers members={members} colors={colors} transfers={transfers} onShow={setDetails} />
                </> : <p className="split-note">{event.settled ? 'Everyone is even.' : 'There are no expenses yet.'}</p>}
                {payments.length > 0 && <><h3 className="split-sub">Settled already</h3><Payments members={members} colors={colors} payments={payments} expenses={expenses} /></>}
            </section>

            <section className="dash-panel account-list">
                <header className="dash-head"><h2>Expenses</h2></header>
                {expenses.length === 0 ? <p className="dash-empty">Nothing paid yet.</p> : <Expenses expenses={expenses} payments={payments} members={members} colors={colors} />}
            </section>
        </main>
        {details !== null && <Details members={members} expenses={expenses} payments={payments} transfers={transfers} colors={colors} start={details} onClose={() => setDetails(null)} />}
        {adding && me && <ExpenseForm event={event} guest={{ url: `/s/${token}`, who: me.id }} colors={colors} onClose={() => setAdding(false)} />}
    </div>;
}
