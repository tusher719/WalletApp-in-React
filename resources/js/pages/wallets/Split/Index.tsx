import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import { type BreadcrumbItem, type SharedData } from '@/types';
import { Head, Link, usePage } from '@inertiajs/react';
import { Pencil, Trash2, UsersRound } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/budgets.css';
import '../../../../css/goals.css';
import '../../../../css/split.css';
import { Money } from '../Dashboard/format';
import { CollectionDropdown, ItemIcon, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import EventForm from './EventForm';
import { DeleteEvent, EventBadge, FALLBACK, Faces, IDEAS, eventUrl, facesOf, type Known, type SplitEvent } from './split';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Split', href: '/wallet/split' }];

type Open = { mode: 'new'; start?: (typeof IDEAS)[number] } | { mode: 'edit' | 'delete'; event: SplitEvent } | null;

function EventCard({ event, onEdit, onDelete }: { event: SplitEvent; onEdit: () => void; onDelete: () => void }) {
    const { name, my_balance: balance } = event;
    const mine = event.members.some(({ is_me: me }) => me);
    return <article className="col-item goal-card">
        <div className="col-item-main">
            <ItemIcon icon={event.icon ?? FALLBACK.icon} color={event.color ?? FALLBACK.color} />
            <div className="col-item-text">
                <h3><Link href={eventUrl(event)} title={name}>{name}</Link></h3>
                <p>{formatDate(event.date)}, {plural(event.members.length, 'person', 'people')}</p>
            </div>
            <div className="col-item-actions">
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>
        <p className="goal-amount"><span><strong><Money value={event.total} /></strong> in total</span>{mine && <span>Your share <Money value={event.my_share} /></span>}</p>
        <footer><div><EventBadge event={event} /><p>{balance ? <>{balance > 0 ? 'You get' : 'You owe'} <Money value={Math.abs(balance)} exact /></> : event.settled ? 'Everyone is even' : event.transfers.length ? mine ? 'You are even' : `${plural(event.transfers.length, 'payment')} to go` : 'No expenses yet'}</p></div></footer>
    </article>;
}

export default function Index({ events, known }: { events: SplitEvent[]; known: Known[] }) {
    const { user } = usePage<SharedData>().props.auth;
    const [search, setSearch] = useState('');
    const [show, setShow] = useState('all');
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);

    const query = search.trim().toLowerCase();
    const shown = events.filter(({ name, members }) => !query || `${name} ${members.map((member) => member.name).join(' ')}`.toLowerCase().includes(query));
    const groups = [
        { key: 'open', title: 'Open', items: shown.filter(({ settled }) => !settled) },
        { key: 'settled', title: 'Settled', items: shown.filter(({ settled }) => settled) },
    ].filter(({ key, items }) => items.length && (show === 'all' || show === key));

    const names = known.map(({ name }) => name);
    const unsettled = events.filter(({ settled }) => !settled);
    const gets = events.filter(({ my_balance: balance }) => balance > 0);
    const owes = events.filter(({ my_balance: balance }) => balance < 0);
    const sum = (items: SplitEvent[]) => items.reduce((total, { my_balance: balance }) => total + Math.abs(balance), 0);

    return <AppLayout breadcrumbs={breadcrumbs}><Faces.Provider value={facesOf([...known, { name: user.name, photo: user.avatar }])}>
        <Head title="Split" />

        <div className="bud-page">
            {events.length === 0 ? <>
                <h1 className="col-heading">Split</h1>
                <WalletEmpty label="Write down who paid what with friends, and see who gives whom how much." createLabel="Add an event" onCreate={() => setOpen({ mode: 'new' })} />
                <section className="bud-group"><h2>Or start with one of these</h2>
                    <ul className="goal-ideas">{IDEAS.map((idea) => <li key={idea.name}>
                        <button type="button" onClick={() => setOpen({ mode: 'new', start: idea })}><ItemIcon icon={idea.icon} color={idea.color} /><span>{idea.name}<small>{idea.text}</small></span></button>
                    </li>)}</ul>
                </section>
            </> : <>
                <WalletCollectionToolbar title="Split" description={unsettled.length ? `${plural(unsettled.length, 'event')} to settle` : 'Everything is settled'} item="event" onCreate={() => setOpen({ mode: 'new' })}
                    controls={{ search, setSearch }} placeholder="Search events and friends" filters={<><Link href="/wallet/split/friends" className="col-dropdown split-friends-link"><UsersRound aria-hidden="true" />Friends</Link><CollectionDropdown label="Show" prefix="Show" value={show} onChange={setShow} options={[
                        { value: 'all', label: 'All' }, { value: 'open', label: 'Open' }, { value: 'settled', label: 'Settled' },
                    ]} /></>} />
                <dl className="bud-totals">
                    <div><dt>Your share<small>In {plural(events.filter(({ members }) => members.some(({ is_me: me }) => me)).length, 'event')}</small></dt><dd><Money value={events.reduce((total, event) => total + event.my_share, 0)} /></dd></div>
                    <div data-over={owes.length > 0 || undefined}><dt>You owe<small>{owes.length ? `In ${plural(owes.length, 'event')}` : 'Nothing open'}</small></dt><dd><Money value={sum(owes)} /></dd></div>
                    <div><dt>You get<small>{gets.length ? `From ${plural(gets.length, 'event')}` : 'Nothing open'}</small></dt><dd><Money value={sum(gets)} /></dd></div>
                </dl>
                {groups.length === 0 && <WalletEmpty label="No events match these filters." />}
                {groups.map(({ key, title, items }) => <section key={key} className="bud-group">
                    <h2>{title} <span>{items.length}</span></h2>
                    <div className="col-grid">{items.map((event) => <EventCard key={event.id} event={event} onEdit={() => setOpen({ mode: 'edit', event })} onDelete={() => setOpen({ mode: 'delete', event })} />)}</div>
                </section>)}
            </>}
        </div>

        {open?.mode === 'new' && <EventForm start={open.start} known={names} onClose={close} />}
        {open?.mode === 'edit' && <EventForm event={open.event} known={names} onClose={close} />}
        {open?.mode === 'delete' && <DeleteEvent event={open.event} onClose={close} />}
    </Faces.Provider></AppLayout>;
}
