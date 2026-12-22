import { Link } from '@inertiajs/react';
import { ArrowRight, Target } from 'lucide-react';

interface Budget {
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

interface Props {
    budgets: Budget[];
}

function formatCurrency(value: number) {
    return `৳${Math.abs(Number(value) || 0).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
}

export default function BudgetGrid({ budgets }: Props) {
    return (
        <section className="dashboard-panel budget-panel rounded-xl" aria-label="Active budgets">
            <div className="budget-panel-header">
                <div className="budget-panel-title">
                    <span className="budget-panel-icon"><Target size={18} aria-hidden="true" /></span>
                    <div>
                        <h3>Active budgets</h3>
                        <p>{budgets.length} tracking</p>
                    </div>
                </div>
                <Link href="/wallet/budgets" className="budget-view-link">
                    View all <ArrowRight size={14} aria-hidden="true" />
                </Link>
            </div>

            {budgets.length ? (
                <div className="budget-list">
                    {budgets.slice(0, 4).map((budget) => {
                        const over = budget.is_over_budget || Number(budget.remaining) < 0;
                        const status = over ? 'over' : budget.is_near_limit ? 'near' : 'on-track';
                        const percent = Math.max(0, Number(budget.percentage) || 0);

                        return (
                            <Link key={budget.id} href={`/wallet/budgets/${budget.id}`} className={`budget-row budget-row--${status}`}>
                                <div className="budget-row-heading">
                                    <div className="budget-row-name">
                                        <h4>{budget.name}</h4>
                                        <span>{budget.period}</span>
                                    </div>
                                    <span className="budget-percent">{Math.round(percent)}%</span>
                                </div>
                                <div
                                    className="budget-progress"
                                    role="progressbar"
                                    aria-label={`${budget.name} budget used`}
                                    aria-valuemin={0}
                                    aria-valuemax={100}
                                    aria-valuenow={Math.min(percent, 100)}
                                    aria-valuetext={`${Math.round(percent)}% used`}
                                >
                                    <span style={{ width: `${Math.min(percent, 100)}%` }} />
                                </div>
                                <div className="budget-row-detail">
                                    <span>{formatCurrency(budget.spent)} / {formatCurrency(budget.amount)}</span>
                                    <strong>{formatCurrency(budget.remaining)} {over ? 'over' : 'left'}</strong>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            ) : (
                <div className="budget-empty">
                    <Target size={26} aria-hidden="true" />
                    <p>No active budgets</p>
                    <Link href="/wallet/budgets/create" className="budget-view-link">Create budget <ArrowRight size={14} /></Link>
                </div>
            )}
        </section>
    );
}
