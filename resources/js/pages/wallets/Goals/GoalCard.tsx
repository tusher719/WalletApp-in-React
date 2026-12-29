import { Link } from '@inertiajs/react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { Money } from '../Dashboard/format';
import { GoalBadge, GoalRing, accountName, dateText, goalUrl, isOpen, needed, type Goal, type SavingsAccount } from './goals';

/** The name opens the details, and its click area covers the whole card. */
export default function GoalCard({ goal, accounts, onAdd, onEdit, onDelete }: { goal: Goal; accounts: SavingsAccount[]; onAdd: () => void; onEdit: () => void; onDelete: () => void }) {
    const { name, state } = goal;
    const plan = needed(goal);
    return <article className="col-item goal-card" data-retired={state === 'paused' || undefined}>
        <div className="col-item-main">
            <GoalRing goal={goal} />
            <div className="col-item-text">
                <h3><Link href={goalUrl(goal)} title={name}>{name}</Link></h3>
                <p>{goal.target !== null ? dateText(goal) : goal.held.length ? `In ${goal.held.map(({ account_id: id }) => accountName(accounts, id)).join(', ')}` : 'Nothing saved yet'}</p>
            </div>
            <div className="col-item-actions">
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>
        <p className="goal-amount"><span><strong><Money value={goal.saved} /></strong> {goal.target === null ? 'saved' : <>of <Money value={goal.target} /></>}</span>{goal.target !== null && <span>{Math.floor(goal.percentage)}%</span>}</p>
        <footer>
            <div><GoalBadge state={state} /><p>{goal.remaining === null ? 'No target set' : state === 'reached' ? 'All saved' : plan && state !== 'paused' ? <><Money value={plan.value} /> {plan.per}</> : <><Money value={goal.remaining} /> to go</>}</p></div>
            {isOpen(goal) && <button type="button" className="goal-add" onClick={onAdd} aria-label={`Add money to ${name}`}><Plus aria-hidden="true" />Add</button>}
        </footer>
    </article>;
}
