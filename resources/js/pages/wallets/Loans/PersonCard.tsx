import { Plus } from 'lucide-react';
import { Money } from '../Dashboard/format';
import { WalletItem } from '../WalletCollection';
import { STANDING_LABEL, isOverdue, repaid, shortDate, standing, type Person } from './loans';

export default function PersonCard({ person, onView, onEdit, onDelete, onAddEntry }: {
    person: Person; onView: () => void; onEdit: () => void; onDelete: () => void; onAddEntry: () => void;
}) {
    const state = standing(person);
    const { debt, back, percent } = repaid(person);
    const overdue = isOverdue(person);

    return <WalletItem name={person.name} status={person.status} color={person.color ?? undefined} icon={person.icon ?? 'Wallet'}
        meta={person.entries[0] ? `Last entry ${shortDate(person.entries[0].date)}` : 'No entries yet'} onView={onView} onEdit={onEdit} onDelete={onDelete}>
        <div className="loan-balance" data-state={state}>
            {person.balance !== 0 && <strong><Money value={person.balance} sign="none" exact /></strong>}
            <span>{state !== 'new' && STANDING_LABEL[state]}</span>
            {person.due_date && person.balance !== 0 && <span className="loan-due" data-overdue={overdue || undefined}>
                {overdue ? 'Overdue since' : 'Due'} {shortDate(person.due_date)}
            </span>}
        </div>
        {debt > 0 && <div className="loan-bar" role="progressbar" aria-label="Paid back" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `${percent}%` }} />
        </div>}
        <div className="col-item-foot loan-foot">
            <span>{debt > 0 && <><Money value={back} exact /> of <Money value={debt} exact /> paid back</>}</span>
            <button type="button" onClick={onAddEntry} aria-label={`Add entry for ${person.name}`}><Plus aria-hidden="true" />Entry</button>
        </div>
    </WalletItem>;
}
