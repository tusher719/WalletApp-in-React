import ProgressBar from '@/components/ui/progress';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ArrowDownLeft, ArrowUpRight, MoreVertical, Pencil, Plus, Trash2 } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useRef } from 'react';
import { Money } from '../Dashboard/format';
import { plural } from '../WalletCollection';
import { WalletDetails, detailDate } from '../WalletDetails';
import { ENTRY_LABEL, STANDING_LABEL, isOverdue, methodLabel, repaid, shortDate, standing, withBalances, type Entry, type Person } from './loans';

export default function PersonDetails({ person, onEdit, onDelete, onClose, onAddEntry, onEditEntry, onDeleteEntry }: {
    person: Person; onEdit: () => void; onDelete: () => void; onClose: () => void;
    onAddEntry: () => void; onEditEntry: (entry: Entry) => void; onDeleteEntry: (entry: Entry) => void;
}) {
    return <WalletDetails title={person.name} description={plural(person.entries.length, 'entry', 'entries')} color={person.color ?? undefined}
        icon={person.icon ?? 'Wallet'} status={person.status} onEdit={onEdit} onDelete={onDelete} onClose={onClose}
        summary={<Summary person={person} />}
        action={<button type="button" className="loan-add" onClick={onAddEntry}><Plus aria-hidden="true" />Add entry</button>}>
        {person.entries.length === 0 ? <p className="loan-none">No entries yet. Add what you gave or received.</p> : <ul className="loan-entries">
            {withBalances(person.entries).map(({ entry, balance }) => <EntryRow key={entry.id} entry={entry} balance={balance}
                onEdit={() => onEditEntry(entry)} onDelete={() => onDeleteEntry(entry)} />)}
        </ul>}
    </WalletDetails>;
}

function Summary({ person }: { person: Person }) {
    const state = standing(person);
    const { debt, percent } = repaid(person);
    const overdue = isOverdue(person);
    return <div className="loan-head">
        <div className="loan-balance" data-state={state}>
            {person.balance !== 0 && <strong><Money value={person.balance} sign="none" exact /></strong>}
            <span>{state !== 'new' && STANDING_LABEL[state]}</span>
            {person.due_date && <span className="loan-due" data-overdue={overdue || undefined}>{overdue ? 'Overdue since' : 'Due'} {detailDate(person.due_date)}</span>}
        </div>
        {debt > 0 && <>
            <ProgressBar value={percent} label="Paid back" />
            <p className="loan-totals">
                <span>You gave <b><Money value={person.given} exact /></b></span>
                <span>You received <b><Money value={person.received} exact /></b></span>
            </p>
        </>}
        {person.note && <p>{person.note}</p>}
    </div>;
}

function EntryRow({ entry, balance, onEdit, onDelete }: { entry: Entry; balance: number; onEdit: () => void; onDelete: () => void }) {
    const received = entry.type !== 'expense';
    const counted = entry.status === 'completed';
    // Runs once the menu is gone. Both actions close this dialog, and closing the two together leaves the page unclickable.
    const chosen = useRef<(() => void) | null>(null);
    const Icon = received ? ArrowDownLeft : ArrowUpRight;
    return <li data-received={received || undefined}>
        <span className="loan-way"><Icon aria-hidden="true" /></span>
        <div className="loan-entry">
            <p>{ENTRY_LABEL[entry.type]}</p>
            <small>
                {[shortDate(entry.date), entry.time, methodLabel(entry.payment_method), entry.transaction_ref].filter(Boolean).join(' · ')}
                {Number(entry.charge) > 0 && <> · Fee <Money value={Number(entry.charge)} exact /></>}
            </small>
        </div>
        <div className="loan-amount">
            <strong><Money value={entry.amount} exact /></strong>
            <small>{!counted ? `${entry.status}, not counted` : balance === 0 ? 'Settled'
                : balance > 0 ? <><Money value={balance} exact /> left</> : <>You owe <Money value={balance} sign="none" exact /></>}</small>
        </div>
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button type="button" className="loan-more" aria-label={`Options: ${ENTRY_LABEL[entry.type]} ${entry.amount}, ${shortDate(entry.date)}`}><MoreVertical aria-hidden="true" /></button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="wallet-filter-menu" onCloseAutoFocus={(event) => {
                if (!chosen.current) return;
                event.preventDefault();
                setTimeout(chosen.current);
                chosen.current = null;
            }}>
                <DropdownMenuItem onSelect={() => { chosen.current = onEdit; }}><Pencil />Edit</DropdownMenuItem>
                <DropdownMenuItem variant="destructive" onSelect={() => { chosen.current = onDelete; }}><Trash2 />Delete</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
        {entry.split && <small className="loan-note">From <Link href={`/wallet/split/${entry.split.id}`}>{entry.split.name}</Link> in Split</small>}
        {entry.note && entry.note !== entry.split?.name && <small className="loan-note">{entry.note}</small>}
    </li>;
}
