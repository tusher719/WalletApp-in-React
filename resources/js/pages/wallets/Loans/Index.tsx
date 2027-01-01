import ConfirmDialog from '@/components/ui/confirm-dialog';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { useState } from 'react';
import '../../../../css/loans.css';
import { Money } from '../Dashboard/format';
import { CollectionDropdown, WalletCollectionToolbar, WalletEmpty, plural } from '../WalletCollection';
import EntryForm from './EntryForm';
import PersonCard from './PersonCard';
import PersonDetails from './PersonDetails';
import PersonForm from './PersonForm';
import { ENTRY_LABEL, isOverdue, shortDate, standing, type Person } from './loans';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Loans', href: '/transactions' }];

/** Ids, not objects: an open dialog must show the new data after an entry is saved. */
type Open =
    | { mode: 'create' }
    | { mode: 'view' | 'edit' | 'delete'; id: number }
    | { mode: 'entry' | 'delete-entry'; id: number; entryId?: number; from: 'card' | 'view' }
    | null;

const sorters: Record<string, (a: Person, b: Person) => number> = {
    recent: (a, b) => (b.entries[0]?.date ?? '').localeCompare(a.entries[0]?.date ?? ''),
    balance: (a, b) => Math.abs(b.balance) - Math.abs(a.balance),
    az: (a, b) => a.name.localeCompare(b.name),
};

export default function Index({ people }: { people: Person[] }) {
    const [search, setSearch] = useState('');
    const [show, setShow] = useState('all');
    const [sort, setSort] = useState('recent');
    const [open, setOpen] = useState<Open>(null);
    const close = () => setOpen(null);
    const add = () => setOpen({ mode: 'create' });

    const query = search.trim().toLowerCase();
    // Open debts first, then settled ones, then people left out of the totals.
    const rank = (person: Person) => (person.status !== 'active' ? 2 : standing(person) === 'settled' ? 1 : 0);
    const shown = people
        .filter((person) => (!query || [person.name, person.note, ...person.entries.map((entry) => entry.note)].join(' ').toLowerCase().includes(query)) &&
            (show === 'all' || (show === 'overdue' ? isOverdue(person) : standing(person) === show)))
        .sort((a, b) => rank(a) - rank(b) || sorters[sort](a, b));

    const active = people.filter((person) => person.status === 'active');
    const total = (list: Person[]) => Math.abs(list.reduce((sum, person) => sum + person.balance, 0));
    const summary = [
        { label: 'Owed to you', people: active.filter((person) => person.balance > 0) },
        { label: 'You owe', people: active.filter((person) => person.balance < 0) },
        { label: 'Overdue', people: active.filter(isOverdue), late: true },
    ];

    const person = open && 'id' in open ? people.find((item) => item.id === open.id) : undefined;
    const entry = open && 'entryId' in open ? person?.entries.find((item) => item.id === open.entryId) : undefined;
    const back = () => setOpen(open && 'from' in open && open.from === 'view' ? { mode: 'view', id: open.id } : null);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Loans" />

            <div className="space-y-5">
                {people.length === 0 ? (
                    <>
                        <h1 className="col-heading">Loans</h1>
                        <WalletEmpty label="Keep track of money you lend and borrow, and what has been paid back." createLabel="Add a person" onCreate={add} />
                    </>
                ) : <>
                    <WalletCollectionToolbar title="Loans" description={plural(people.length, 'person', 'people')} item="person" onCreate={add}
                        controls={{ search, setSearch }} placeholder="Search people and notes" filters={<>
                            <CollectionDropdown label="Show" prefix="Show" value={show} onChange={setShow} options={[
                                { value: 'all', label: 'Everyone' }, { value: 'owed', label: 'Owes you' }, { value: 'owe', label: 'You owe' },
                                { value: 'overdue', label: 'Overdue' }, { value: 'settled', label: 'Settled' },
                            ]} />
                            <CollectionDropdown label="Sort" prefix="Sort" value={sort} onChange={setSort} options={[
                                { value: 'recent', label: 'Recent' }, { value: 'balance', label: 'Largest' }, { value: 'az', label: 'Name A–Z' },
                            ]} />
                        </>} />

                    <div className="loan-summary"><dl>
                        {summary.map(({ label, people: list, late }) => <div key={label}>
                            <dt>{label}</dt>
                            <dd data-late={(late && list.length > 0) || undefined}><Money value={late ? list.reduce((sum, item) => sum + Math.abs(item.balance), 0) : total(list)} exact /></dd>
                            <dd>{list.length ? plural(list.length, 'person', 'people') : 'No one'}</dd>
                        </div>)}
                    </dl></div>

                    {shown.length === 0 ? <WalletEmpty label="No one matches these filters." /> : <div className="col-grid">
                        {shown.map((item) => <PersonCard key={item.id} person={item}
                            onView={() => setOpen({ mode: 'view', id: item.id })} onEdit={() => setOpen({ mode: 'edit', id: item.id })}
                            onDelete={() => setOpen({ mode: 'delete', id: item.id })} onAddEntry={() => setOpen({ mode: 'entry', id: item.id, from: 'card' })} />)}
                    </div>}
                </>}
            </div>

            {open?.mode === 'create' && <PersonForm onClose={close} />}
            {person && open?.mode === 'edit' && <PersonForm person={person} onClose={close} />}
            {person && open?.mode === 'entry' && <EntryForm person={person} entry={entry} onClose={back} />}
            {person && open?.mode === 'view' && <PersonDetails person={person} onClose={close}
                onEdit={() => setOpen({ mode: 'edit', id: person.id })} onDelete={() => setOpen({ mode: 'delete', id: person.id })}
                onAddEntry={() => setOpen({ mode: 'entry', id: person.id, from: 'view' })}
                onEditEntry={(item) => setOpen({ mode: 'entry', id: person.id, entryId: item.id, from: 'view' })}
                onDeleteEntry={(item) => setOpen({ mode: 'delete-entry', id: person.id, entryId: item.id, from: 'view' })} />}
            {person && open?.mode === 'delete' && <DeleteDialog title={`Delete ${person.name}?`} url={`/transactions/${person.id}`} done={`${person.name} deleted`} onClose={close}>
                {person.entries.length > 0 && <p><strong>{plural(person.entries.length, 'entry', 'entries')}</strong> will be deleted too.
                    {person.balance !== 0 && <> <strong><Money value={person.balance} sign="none" exact /></strong> is still open.</>}</p>}
                {person.entries.some(({ split }) => split) && <p>What came from Split is open there again.</p>}
                <p>This can’t be undone. To keep the history, edit the person and set the status to Inactive.</p>
            </DeleteDialog>}
            {person && entry && open?.mode === 'delete-entry' && <DeleteDialog title="Delete this entry?" url={`/transactions/history/${entry.id}`} done="Entry deleted" onClose={back}>
                <p>{ENTRY_LABEL[entry.type]} <strong><Money value={entry.amount} exact /></strong>, {shortDate(entry.date)}. {person.name}’s balance will change. {entry.split ? `It is open again in ${entry.split.name} in Split.` : 'This can’t be undone.'}</p>
            </DeleteDialog>}
        </AppLayout>
    );
}

function DeleteDialog({ title, url, done, onClose, children }: { title: string; url: string; done: string; onClose: () => void; children: React.ReactNode }) {
    const [processing, setProcessing] = useState(false);
    const remove = () => router.delete(url, {
        preserveScroll: true,
        preserveState: true,
        onStart: () => setProcessing(true),
        onFinish: () => setProcessing(false),
        onSuccess: () => { notify.success(done); onClose(); },
        onError: (errors) => notify.error('Could not delete it', Object.values(errors).join(' ')),
    });
    return <ConfirmDialog title={title} confirmLabel="Delete" processing={processing} onConfirm={remove} onClose={onClose}>{children}</ConfirmDialog>;
}
