import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import Progress from '@/components/ui/progress';
import { notify } from '@/utils/toast';
import { Link, router, usePage } from '@inertiajs/react';
import { Bell, MessageSquare, Users } from 'lucide-react';
import { useEffect, useState } from 'react';
import '../../css/help.css';

interface BudgetNotice { id: number; budget_id: number; name: string; state: 'near' | 'over'; amount: number; spent: number; unread: boolean }
/** `split` are the events with expenses from guests to approve. `messages` is the number of unread ones, or null for everyone but the owner. */
export interface Notices { budgets: BudgetNotice[]; split: { id: number; name: string; suggestions_count: number }[]; messages: number | null }

const taka = (value: number) => `৳${Math.round(Math.abs(value)).toLocaleString('en-BD')}`;
const textOf = ({ state, amount, spent }: BudgetNotice) => (state === 'over' ? `${taka(spent - amount)} over the limit of ${taka(amount)}` : `${taka(amount - spent)} left of ${taka(amount)}`);

/** What this tab has already seen. Only something newer is worth a message on the screen. */
let known: Set<string> | null = null;

export default function NoticeBell() {
    const notices = usePage<{ notices?: Notices | null }>().props.notices;
    const [open, setOpen] = useState(false);
    const budgets = notices?.budgets;
    const messages = notices?.messages ?? 0;
    const split = notices?.split ?? [];
    const unread = split.reduce((sum, event) => sum + event.suggestions_count, 0) + (budgets?.filter((budget) => budget.unread).length ?? 0) + messages;

    useEffect(() => {
        if (!budgets) return;
        const now = new Set(budgets.filter((budget) => budget.unread).map(({ id, state }) => `${id}-${state}`));
        if (known) {
            for (const budget of budgets) {
                if (!budget.unread || known.has(`${budget.id}-${budget.state}`)) continue;
                notify.warning(budget.state === 'over' ? `${budget.name} is over budget` : `${budget.name} is close to its limit`, textOf(budget));
            }
        }
        known = now;
    }, [budgets]);

    const change = (next: boolean) => {
        setOpen(next);
        // On closing, so that what is new stays marked while it is being read.
        if (!next && budgets?.some((budget) => budget.unread)) router.post('/notices/read', {}, { preserveScroll: true, preserveState: true, only: ['notices'], showProgress: false });
    };

    return <Popover open={open} onOpenChange={change}>
        <PopoverTrigger className="workspace-icon-button notice-bell" aria-label={unread ? `Notifications, ${unread} new` : 'Notifications'} title="Notifications">
            <Bell size={18} aria-hidden="true" />{unread > 0 && <b aria-hidden="true">{unread > 9 ? '9+' : unread}</b>}
        </PopoverTrigger>
        <PopoverContent align="end" sideOffset={10} className="notices">
            <h2>Notifications</h2>
            {messages > 0 && <Link href="/messages" onClick={() => setOpen(false)} data-unread>
                <strong><MessageSquare aria-hidden="true" />{messages === 1 ? 'A new message from Help' : `${messages} new messages from Help`}</strong>
            </Link>}
            {split.map(({ id, name, suggestions_count: count }) => <Link key={`split-${id}`} href={`/wallet/split/${id}`} onClick={() => change(false)} data-unread>
                <strong><Users aria-hidden="true" />{name}</strong>
                <span>{count === 1 ? 'An expense waits' : `${count} expenses wait`} for your approval</span>
            </Link>)}
            {budgets?.map((budget) => <Link key={budget.id} href={`/wallet/budgets/${budget.budget_id}`} onClick={() => change(false)} data-unread={budget.unread || undefined}>
                <strong>{budget.name}<small data-state={budget.state}>{budget.state === 'over' ? 'Over' : 'Close to limit'}</small></strong>
                <Progress value={budget.amount > 0 ? Math.min(100, (budget.spent / budget.amount) * 100) : 100} tone={budget.state === 'over' ? 'bad' : 'warn'} />
                <span>{textOf(budget)}</span>
            </Link>)}
            {!budgets?.length && !messages && !split.length && <p>No budget is close to its limit.</p>}
        </PopoverContent>
    </Popover>;
}
