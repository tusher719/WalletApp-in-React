import ProgressBar from '@/components/ui/progress';
import { Link } from '@inertiajs/react';
import type { CSSProperties } from 'react';
import { Money } from './format';

export interface Budget {
    id: number;
    name: string;
    amount: number;
    spent: number;
    remaining: number;
    percentage: number;
    is_over_budget: boolean;
    is_near_limit: boolean;
    period: string;
}

export default function BudgetPanel({ budgets }: { budgets: Budget[] }) {
    return (
        <section className="dash-panel dash-budgets">
            <header className="dash-head">
                <h2>Budgets</h2>
                {budgets.length > 0 && <Link href="/wallet/budgets">See all</Link>}
            </header>

            {budgets.length > 0 ? (
                <ul>
                    {budgets.slice(0, 5).map((budget) => {
                        const percent = Math.max(0, Number(budget.percentage) || 0);
                        const status = budget.is_over_budget ? 'over' : budget.is_near_limit ? 'near' : 'ok';
                        // Past the limit the whole bar is what was spent. The strong part of it is what went over.
                        const limit = budget.spent > 0 ? Math.min(97, (budget.amount / budget.spent) * 100) : 0;
                        return (
                            <li key={budget.id}>
                                <Link
                                    href={`/wallet/budgets/${budget.id}`}
                                    className="dash-budget"
                                    data-status={status}
                                    style={{ '--limit': `${limit}%` } as CSSProperties}
                                >
                                    <span className="dash-budget-top">
                                        <span className="dash-row-name">{budget.name}</span>
                                        <span className="dash-budget-left">
                                            <Money value={budget.remaining} sign="none" /> {budget.is_over_budget ? 'over' : 'left'}
                                        </span>
                                    </span>
                                    <ProgressBar
                                        value={percent}
                                        label={`${budget.name} budget used`}
                                        text={`${Math.round(percent)}% used`}
                                        tone={status === 'over' ? 'bad' : status === 'near' ? 'warn' : 'good'}
                                    />
                                    <small>
                                        <Money value={budget.spent} /> of <Money value={budget.amount} />, {budget.period}
                                    </small>
                                </Link>
                            </li>
                        );
                    })}
                </ul>
            ) : (
                <p className="dash-empty">
                    Set a limit for a category and track it here.
                    <Link href="/wallet/budgets/create">Create a budget</Link>
                </p>
            )}
        </section>
    );
}
