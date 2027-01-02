import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { ArrowDownLeft, ArrowUpRight, BedDouble, Car, ChevronDown, ChevronLeft, Flame, Gift, ImagePlus, Mail, Pencil, Phone, Receipt, Repeat2, ShoppingCart, Trash2, Utensils } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import '../../../../css/split.css';
import { Money, dayTitle } from '../Dashboard/format';
import { CollectionDropdown, ItemIcon, plural } from '../WalletCollection';
import FriendForm from './FriendForm';
import PictureForm from './PictureForm';
import { Avatar, DeleteDialog, FALLBACK, Faces, colorsOf, eventUrl, facesOf, friendUrl, sumOf, type Companion, type FriendInfo, type FriendPart, type Known } from './split';

/** One thing that happened, in one event. */
type Entry = { date: string; event: { id: number; name: string } } & (
    | { kind: 'joined' }
    | { kind: 'paid' | 'share'; title: string; amount: number; share: number | null; by: string; people: number; equal: boolean; items: { name: string; qty: number | null; unit: string | null; amount: number }[] }
    | { kind: 'gave' | 'got' | 'passed'; from: string; to: string; via: string | null; amount: number; waived: number; loan: boolean; for: string | null });

const ICONS = { joined: Receipt, gave: ArrowUpRight, got: ArrowDownLeft, passed: Repeat2 };
/** What an expense was for, by the words in its name. The first that fits. */
const KINDS = [
    { icon: Car, words: /\b(jatayat|travel|transport|uber|pathao|taxi|cng|bus|train|rickshaw|fuel|toll|fare|[bv]h?ara)\b/i },
    { icon: Flame, words: /\b(bbq|barbe[cq]ue|grill)\b/i },
    { icon: BedDouble, words: /\b(hotel|resort|room|stay)\b/i },
    { icon: Gift, words: /\b(gift|present|cake)\b/i },
    { icon: ShoppingCart, words: /\b(ba[zj]ar|grocer(y|ies)|moshla|market|shop(ping)?)\b/i },
    { icon: Utensils, words: /\b(food|khabar|breakfast|lunch|dinner|snacks?|nasta|restaurant|pizza|burger|biryani|ruti|chicken|tea|cha|coffee)\b/i },
];
const iconOf = (entry: Entry) => ('title' in entry ? (KINDS.find(({ words }) => words.test(entry.title))?.icon ?? Receipt) : ICONS[entry.kind]);
const big = (text: string) => text[0].toUpperCase() + text.slice(1);
const people = (count: number) => plural(count, 'person', 'people');
/** So many at first, the rest when asked. */
const FIRST = 30;

/** What an entry does to the balance of the friend, in paisa. The same as balances() in SplitService. */
function change(entry: Entry) {
    const paisa = (amount: number | null) => Math.round((amount ?? 0) * 100);
    if ('title' in entry) return (entry.kind === 'paid' ? paisa(entry.amount) : 0) - paisa(entry.share);
    if (entry.kind === 'gave') return paisa(entry.amount) + paisa(entry.waived);
    return entry.kind === 'got' ? -paisa(entry.amount) - paisa(entry.waived) : 0;
}

/** What is open once this happened. Below zero: the friend owes it. */
const totalText = (balance: number) => (balance ? <>{balance < 0 ? 'Total due' : 'Gets in all'} <Money value={Math.abs(balance)} exact /></> : 'Even');

/** What the entry means for the friend, in front of its amount. */
function meaning(entry: Entry): { label: string; amount: number; tone?: 'is-good' | 'is-bad' } | null {
    if (entry.kind === 'joined') return null;
    if (entry.kind === 'share') return { label: `Gives ${entry.by}`, amount: entry.share ?? 0 };
    if ('title' in entry) {
        const back = change(entry) / 100;
        return back ? { label: 'Gets back', amount: back, tone: 'is-good' } : { label: 'Own cost', amount: entry.amount };
    }
    const amount = entry.amount + entry.waived;
    if (entry.kind === 'passed') return { label: 'Passed on', amount: entry.amount };
    const label = entry.loan ? 'In Loans' : !entry.amount ? 'Forgiven' : entry.kind === 'gave' ? 'Gave' : 'Received';
    return { label, amount, tone: entry.kind === 'gave' ? 'is-good' : 'is-bad' };
}

/** One entry with the balance it led to. `withEvent` when entries of several events are mixed. */
function Line({ entry, name, balance, withEvent }: { entry: Entry; name: string; balance: number; withEvent: boolean }) {
    const Icon = iconOf(entry);
    const about = meaning(entry);
    const notes: React.ReactNode[] = [];
    let text = '';
    if ('title' in entry) {
        text = entry.title;
        notes.push(<>Bill <Money value={entry.amount} exact /></>, `${people(entry.people)}`, `paid by ${entry.kind === 'paid' ? name : entry.by}`);
    } else if (entry.kind !== 'joined') {
        text = entry.kind === 'passed' ? `${big(entry.from)} to ${entry.to}` : entry.kind === 'gave' ? `To ${entry.to}` : `From ${entry.from}`;
        if (entry.amount && entry.waived) notes.push(<><Money value={entry.waived} exact /> of it forgiven</>);
        if (entry.for) notes.push(`for ${entry.for}`);
        if (entry.via && entry.kind !== 'passed') notes.push(`through ${entry.via}`);
        if (!notes.length) notes.push('Payment');
    }
    if (withEvent) notes.push(<Link href={eventUrl(entry.event)}>{entry.event.name}</Link>);
    const row = <>
        <span className="split-log-icon"><Icon aria-hidden="true" /></span>
        <p className="split-log-text"><span>{text}</span><small>{notes.map((note, index) => <span key={index}>{index > 0 && <span className="split-log-comma">, </span>}{note}</span>)}</small></p>
        {about && <p className="split-log-sum"><span>{about.label} <b className={about.tone}><Money value={about.amount} exact /></b></span><small>{totalText(balance)}</small></p>}
    </>;
    if (!('items' in entry) || !entry.items.length) return <li data-kind={entry.kind}><div>{row}</div></li>;
    return <li data-kind={entry.kind}><details>
        <summary>{row}<ChevronDown aria-label="What was bought" /></summary>
        <div className="split-log-bill">
            <ul>{entry.items.map((item, index) => <li key={index}><span>{item.name}{item.qty !== null && <small>{item.qty} {item.unit}</small>}</span><Money value={item.amount} exact /></li>)}</ul>
            <p><span><Money value={entry.amount} exact /> {entry.equal ? 'divided by' : 'shared by'} {people(entry.people)}</span>{entry.share !== null && <b>{entry.kind === 'share' ? `${name} gives ${entry.by}` : `Share of ${name}`} <Money value={entry.share} exact /></b>}</p>
        </div>
    </details></li>;
}

/** How the balance comes about, as a sum that ends in what is open. */
function Sum({ entries }: { entries: Entry[] }) {
    const total = (match: (entry: Entry) => boolean) => entries.reduce((all, entry) => all + (match(entry) ? change(entry) : 0), 0);
    const loan = (entry: Entry) => 'loan' in entry && entry.loan;
    const shares = -entries.reduce((all, entry) => all + ('title' in entry ? Math.round((entry.share ?? 0) * 100) : 0), 0);
    const end = total(() => true);
    // Counted towards what the friend gets when that is how it ends, or else towards what they owe.
    const side = end > 0 ? 1 : -1;
    const parts = [
        { label: 'Share of expenses', value: shares },
        { label: 'Received', value: total((entry) => entry.kind === 'got' && !loan(entry)) },
        { label: 'Paid bills', value: total((entry) => 'title' in entry) - shares },
        { label: 'Gave', value: total((entry) => entry.kind === 'gave' && !loan(entry)) },
        { label: 'Moved to Loans', value: total(loan) },
    ].filter(({ value }) => value).sort((a, b) => b.value * side - a.value * side);
    return <dl className="split-sum">
        {parts.map(({ label, value }, index) => <div key={label} data-sign={index > 0 || value * side < 0 ? (value * side < 0 ? '−' : '+') : undefined}><dt>{label}</dt><dd><Money value={Math.abs(value) / 100} exact /></dd></div>)}
        <div data-sign="=" data-end><dt>{end < 0 ? 'Still owes' : end > 0 ? 'Still gets' : 'Balance'}</dt><dd className={end < 0 ? 'is-bad' : end > 0 ? 'is-good' : undefined}>{end ? <Money value={Math.abs(end) / 100} exact /> : 'Even'}</dd></div>
    </dl>;
}

const SHOWS = [{ key: 'all', label: 'All' }, { key: 'expenses', label: 'Expenses' }, { key: 'payments', label: 'Payments' }] as const;

/** An avatar and a name, with a link to the profile of a friend. */
function Person({ who, colors }: { who: Companion; colors: Map<string, string> }) {
    const inside = <><Avatar name={who.name} colors={colors} />{who.is_me ? 'You' : who.name}</>;
    return who.friend ? <Link href={friendUrl({ id: who.friend })}>{inside}</Link> : <span>{inside}</span>;
}

export default function Friend({ friend, log, known }: { friend: FriendInfo & { parts: FriendPart[] }; log: Entry[]; known: Known[] }) {
    const { user } = usePage<SharedData>().props.auth;
    const [open, setOpen] = useState<'edit' | 'picture' | 'delete' | null>(null);
    const [which, setWhich] = useState('all');
    const [show, setShow] = useState<(typeof SHOWS)[number]['key']>('all');
    const [all, setAll] = useState(false);
    const close = () => setOpen(null);
    const { name, phone, email, note, parts } = friend;
    const colors = colorsOf([user.name, ...known.map((one) => one.name)]);
    const balance = sumOf(parts, 'balance');
    const left = parts.flatMap(({ event, open: rest }) => rest.map((who) => ({ ...who, event })));
    // Who was there too, the one met most often first.
    const met = new Map<string, Companion & { times: number }>();
    parts.forEach(({ people }) => people.forEach((who) => met.set(who.name.toLowerCase(), { ...who, times: (met.get(who.name.toLowerCase())?.times ?? 0) + 1 })));
    const company = [...met.values()].sort((a, b) => b.times - a.times);
    const money = (kind: 'gave' | 'got', key: 'amount' | 'waived') => log.reduce((total, entry) => total + (entry.kind === kind && !entry.loan ? Math.round(entry[key] * 100) : 0), 0) / 100;
    const expenses = log.filter((entry) => 'title' in entry);
    const biggest = expenses.reduce<(typeof expenses)[number] | null>((most, entry) => ((entry.share ?? 0) > (most?.share ?? 0) ? entry : most), null);
    const facts = [
        { label: 'Gave', value: money('gave', 'amount'), note: money('gave', 'waived') ? <><Money value={money('gave', 'waived')} exact /> forgiven</> : 'to others, to be even' },
        { label: 'Got', value: money('got', 'amount'), note: money('got', 'waived') ? <><Money value={money('got', 'waived')} exact /> forgiven</> : 'from others' },
        { label: 'Biggest share', value: biggest?.share ?? 0, note: biggest?.title ?? 'No expenses yet' },
        { label: 'Share per event', value: parts.length ? Math.round((sumOf(parts, 'share') * 100) / parts.length) / 100 : 0, note: `${plural(expenses.length, 'expense')}, ${expenses.filter(({ kind }) => kind === 'paid').length} paid by ${name}` },
    ];
    const inEvent = log.filter(({ event }) => which === 'all' || String(event.id) === which);
    // The newest comes first, so the balance is counted from the end.
    const balances = inEvent.reduceRight<number[]>((list, entry) => [(list[0] ?? 0) + change(entry), ...list], []);
    const lines = inEvent.map((entry, index) => ({ entry, balance: balances[index] / 100 })).filter(({ entry }) => entry.kind !== 'joined');
    const shownAs = { all: lines, expenses: lines.filter(({ entry }) => 'title' in entry), payments: lines.filter(({ entry }) => !('title' in entry)) };
    const shown = all ? shownAs[show] : shownAs[show].slice(0, FIRST);
    const days = [...new Set(shown.map(({ entry }) => entry.date))];
    const joined = inEvent.findLast(({ kind }) => kind === 'joined');
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Split', href: '/wallet/split' }, { title: 'Friends', href: '/wallet/split/friends' }, { title: name, href: friendUrl(friend) }];

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title={name} />
        <Faces.Provider value={facesOf([...known, { name: user.name, photo: user.avatar }])}>
            <div className="dash">
                <div className="dash-panel account-card">
                    <header className="account-bar">
                        <Link href="/wallet/split/friends" className="account-back" aria-label="Back to friends"><ChevronLeft aria-hidden="true" /></Link>
                        <h2>Friend</h2>
                        <div className="account-bar-actions">
                            <button type="button" className="account-button" onClick={() => setOpen('edit')}><Pencil aria-hidden="true" />Edit</button>
                            {parts.length === 0 && <button type="button" className="account-button" data-danger onClick={() => setOpen('delete')}><Trash2 aria-hidden="true" />Delete</button>}
                        </div>
                    </header>
                    <div className="account-info goal-info split-profile">
                        <button type="button" aria-label={`Change the picture of ${name}`} title="Change picture" onClick={() => setOpen('picture')}><Avatar name={name} colors={colors} /><span><ImagePlus aria-hidden="true" /></span></button>
                        <div className="account-name">
                            <h1>{name}</h1>
                            <p className="split-contact">
                                {phone && <a href={`tel:${phone.replace(/[^\d+]/g, '')}`}><Phone aria-hidden="true" />{phone}</a>}
                                {email && <a href={`mailto:${email}`}><Mail aria-hidden="true" />{email}</a>}
                                {!phone && !email && <button type="button" onClick={() => setOpen('edit')}>Add phone or email</button>}
                            </p>
                            {note && <p className="split-friend-note">{note}</p>}
                        </div>
                        <dl className="goal-figures split-figures">
                            <div><dt>Paid</dt><dd><Money value={sumOf(parts, 'paid')} exact /></dd></div>
                            <div><dt>Share</dt><dd><Money value={sumOf(parts, 'share')} exact /></dd></div>
                            <div><dt>{balance > 0 ? 'Gets' : balance < 0 ? 'Owes' : 'Balance'}</dt><dd className={balance > 0 ? 'is-good' : balance < 0 ? 'is-bad' : undefined}>{balance ? <Money value={Math.abs(balance)} exact /> : 'Even'}</dd></div>
                        </dl>
                    </div>
                    {parts.length > 0 && <dl className="split-facts">{facts.map(({ label, value, note }) => <div key={label}><dt>{label}</dt><dd><Money value={value} exact /></dd><dd>{note}</dd></div>)}</dl>}
                </div>

                {left.length > 0 && <section className="dash-panel account-list">
                    <header className="dash-head"><h2>To be even</h2><span className="dash-share">{plural(left.length, 'payment')}</span></header>
                    <ul className="split-left">{left.map((who) => <li key={`${who.event.id} ${who.name}`}>
                        <Avatar name={who.name} colors={colors} />
                        <p>{who.amount < 0 ? `${name} gives ${who.is_me ? 'you' : who.name}` : `${who.is_me ? 'You give' : `${who.name} gives`} ${name}`}<small>{who.event.name}</small></p>
                        <b className={who.amount < 0 ? 'is-bad' : 'is-good'}><Money value={Math.abs(who.amount)} exact /></b>
                        <Link href={eventUrl(who.event)} className="account-button">Settle up</Link>
                    </li>)}</ul>
                </section>}

                <section className="dash-panel account-list">
                    <header className="dash-head"><h2>Events</h2><span className="dash-share">{plural(parts.length, 'event')}</span></header>
                    {parts.length === 0 ? <p className="dash-empty">{name} takes part in no event yet.</p> : <ul className="split-programs">{parts.map(({ event, paid, share, balance: open }) => <li key={event.id}><Link href={eventUrl(event)}>
                        <ItemIcon icon={event.icon ?? FALLBACK.icon} color={event.color ?? FALLBACK.color} />
                        <span>{event.name}<small>{formatDate(event.date)}</small></span>
                        <span className="split-programs-sum">Paid <Money value={paid} exact /><small>Share <Money value={share} exact /></small></span>
                        <b className={open > 0 ? 'is-good' : open < 0 ? 'is-bad' : undefined}>{open ? <>{open > 0 ? 'Gets' : 'Owes'} <Money value={Math.abs(open)} exact /></> : 'Even'}</b>
                    </Link></li>)}</ul>}
                </section>

                {company.length > 0 && <section className="dash-panel account-list">
                    <header className="dash-head"><h2>Together with</h2><span className="dash-share">{plural(company.length, 'person', 'people')}</span></header>
                    <ul className="split-company">{company.map((who) => <li key={who.name}><Person who={who} colors={colors} /><small>{plural(who.times, 'event')}</small></li>)}</ul>
                </section>}

                {log.length > 0 && <section className="dash-panel account-list split-history">
                    <header className="dash-head"><h2>History</h2>{parts.length > 1 && <CollectionDropdown label="Event" value={which} onChange={(value) => { setWhich(value); setAll(false); }} options={[{ value: 'all', label: 'All events' }, ...parts.map(({ event }) => ({ value: String(event.id), label: event.name }))]} />}</header>
                    {lines.length > 0 && <>
                        <Sum entries={inEvent} />
                        <div className="split-shows" role="group" aria-label="Show">{SHOWS.map(({ key, label }) => <button key={key} type="button" aria-pressed={show === key} onClick={() => { setShow(key); setAll(false); }}>{label}<span>{shownAs[key].length}</span></button>)}</div>
                    </>}
                    {shown.length === 0 && <p className="dash-empty">{show === 'payments' ? 'No payments yet.' : 'No expenses yet.'}</p>}
                    {days.map((day) => <div key={day} className="split-log">
                        <h3>{dayTitle(day)}</h3>
                        <ul>{shown.filter(({ entry }) => entry.date === day).map(({ entry, balance: after }, index) => <Line key={index} entry={entry} name={name} balance={after} withEvent={which === 'all' && parts.length > 1} />)}</ul>
                    </div>)}
                    {shown.length < shownAs[show].length && <button type="button" className="account-button split-log-more" onClick={() => setAll(true)}>Show all {shownAs[show].length}</button>}
                    {joined && <p className="split-joined">{name} was added to <Link href={eventUrl(joined.event)}>{joined.event.name}</Link> on {formatDate(joined.date)}</p>}
                </section>}
            </div>
        </Faces.Provider>
        {open === 'edit' && <FriendForm friend={friend} onClose={close} />}
        {open === 'picture' && <PictureForm friend={friend} onClose={close} />}
        {open === 'delete' && <DeleteDialog title={`Delete ${name}?`} url={friendUrl(friend)} done={`${name} deleted`} onClose={close}><p>The picture, phone number, email and note go away too. This can’t be undone.</p></DeleteDialog>}
    </AppLayout>;
}
