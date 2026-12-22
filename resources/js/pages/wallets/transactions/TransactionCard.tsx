import { Eye, History, Pencil, Trash2 } from 'lucide-react';
import IconDisplay from '../Category/IconDisplay';
import { type Transaction } from './types';

interface Props {
    transaction: Transaction;
    onView: (transaction: Transaction) => void;
    onEdit: (transaction: Transaction) => void;
    onDelete: (transaction: Transaction) => void;
    onHistory: (transaction: Transaction) => void;
    index: number;
}

export default function TransactionCard({ transaction, onView, onEdit, onDelete, onHistory }: Props) {
    const status = transaction.status || 'active';
    const target = Number(transaction.target_amount) || 0;
    const gifts = (transaction.histories || []).filter(h => h.type === 'gift' && h.status === 'completed')
        .reduce((sum, h) => sum + (Number(h.amount) || 0), 0);
    const saved = Number(transaction.saved_amount) || 0;
    const remaining = Math.max(0, target - saved);
    const percent = target > 0 ? Math.max(0, Math.min(100, Math.round(saved / target * 100))) : 0;
    const rawColor = transaction.color?.color_code || String(transaction.color_id || '');
    const color = /^#[0-9a-f]{6}$/i.test(rawColor) ? rawColor : '#10b981';
    const metrics = [
        ['Target goal', target], ['Total saved', saved], ['Remaining', remaining], ['Gifts / bonus', gifts],
    ];
    const action = 'inline-flex min-h-9 min-w-9 cursor-pointer items-center justify-center gap-1 rounded-md bg-muted px-2 text-xs font-semibold text-muted-foreground opacity-70 group-hover:opacity-100 group-focus-within:opacity-100 transition-[color,background-color,opacity] hover:bg-emerald-500/15 hover:text-emerald-600 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-ring dark:hover:text-emerald-400';

    return <article className="group overflow-hidden rounded-xl border border-border bg-card shadow-sm transition-[border-color,box-shadow] hover:border-emerald-500/30 hover:shadow-md">
        <div className="relative h-14" style={{ background: `linear-gradient(135deg, ${color}dd, ${color}88)` }}>
                    <span className={`absolute right-3 top-2 inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-semibold capitalize ${status === 'active' ? 'bg-emerald-700 text-white' : 'bg-neutral-700 text-white'}`}>
                        <span className="size-1.5 rounded-full bg-current" />{status}
                    </span>
        </div>
        <div className="space-y-3 px-3 pb-3">
            <div className="relative z-10 -mt-[18px] flex min-h-11 flex-wrap items-center gap-x-3 gap-y-2">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl border-2 border-card text-white shadow-sm transition-shadow group-hover:shadow-md" style={{ backgroundColor: color }}>
                    <IconDisplay iconName={transaction.icon || 'Wallet'} showTooltip={false} size="md" />
                </span>
                <div className="min-w-0 flex-1">
                    <h3 className="break-words text-base font-bold leading-tight text-foreground">{transaction.name || 'Unnamed goal'}</h3>
                    {transaction.note && <p className="line-clamp-2 text-xs text-muted-foreground">{transaction.note}</p>}
                </div>
                <div className="ml-auto flex shrink-0 items-center gap-1 transition-opacity [@media(hover:hover)]:pointer-events-none [@media(hover:hover)]:opacity-0 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
                    <button type="button" className={action} aria-label={"View " + transaction.name} onClick={() => onView(transaction)}><Eye size={15} /></button>
                    <button type="button" className={action} onClick={() => onHistory(transaction)} aria-label={`History for ${transaction.name}`} title="History"><History size={16} /></button>
                    <button type="button" className={action} onClick={() => onEdit(transaction)} aria-label={`Edit ${transaction.name}`} title="Edit"><Pencil size={16} /></button>
                    <button type="button" className={action + ' hover:bg-rose-500/15 hover:text-rose-600 dark:hover:text-rose-400'} onClick={() => onDelete(transaction)} aria-label={`Delete ${transaction.name}`} title="Delete"><Trash2 size={16} /></button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
                {metrics.map(([label, amount]) => <div key={label} className="min-w-0 rounded-lg bg-muted/60 px-3 py-2">
                    <p className="text-xs text-muted-foreground">{label}</p>
                    <p className="break-all text-sm font-semibold text-foreground">&#x09f3;{Number(amount).toLocaleString()}</p>
                </div>)}
            </div>
            <div>
                <div className="mb-1.5 flex justify-between gap-2 text-xs text-muted-foreground">
                    <span>{target > 0 && saved >= target ? 'Goal achieved' : 'Goal progress'}</span>
                    <span className="font-semibold text-foreground">{percent}%</span>
                </div>
                <div role="progressbar" aria-label="Goal progress" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}
                    className="h-2 overflow-hidden rounded-full bg-muted">
                    <div className="h-full rounded-full transition-[width]" style={{ width: `${percent}%`, backgroundColor: color }} />
                </div>
            </div>

        </div>
    </article>;
}
