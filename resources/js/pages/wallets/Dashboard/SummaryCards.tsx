import { ArrowDownRight, ArrowUpRight, PiggyBank, TrendingDown, TrendingUp, Wallet } from 'lucide-react';

interface Props {
    summary: {
        total_balance: number;
        current_income: number;
        current_expense: number;
        current_savings: number;
        income_change: number;
        expense_change: number;
        savings_change: number;
    };
    accountCount: number;
}

function formatCurrency(value: number) {
    const amount = Number(value) || 0;
    return `${amount < 0 ? '−' : ''}৳${Math.abs(amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;
}

export default function SummaryCards({ summary, accountCount }: Props) {
    const cards: Array<{ label: string; value: number; icon: typeof Wallet; tone: string; detail?: string; change?: number }> = [
        {
            label: 'Total balance',
            value: summary.total_balance,
            icon: Wallet,
            tone: 'balance',
            detail: `${accountCount} active ${accountCount === 1 ? 'account' : 'accounts'}`,
        },
        { label: 'Income', value: summary.current_income, icon: TrendingUp, tone: 'income', change: summary.income_change },
        { label: 'Expenses', value: summary.current_expense, icon: TrendingDown, tone: 'expense', change: summary.expense_change },
        { label: 'Net savings', value: summary.current_savings, icon: PiggyBank, tone: 'savings', change: summary.savings_change },
    ];

    return (
        <section className="summary-section" aria-label="Financial summary">
            <div className="summary-grid">
                {cards.map(({ label, value, icon: Icon, tone, detail, change }) => {
                    const delta = Number(change) || 0;
                    const Direction = delta >= 0 ? ArrowUpRight : ArrowDownRight;

                    return (
                        <article key={tone} className={`summary-card summary-card--${tone}`}>
                            <div className="summary-card-main">
                                <div className="summary-card-heading">
                                    <span className="summary-card-icon">
                                        <Icon size={19} aria-hidden="true" />
                                    </span>
                                    <div className="summary-card-copy">
                                        <h2>{label}</h2>
                                        <div className="summary-card-detail">
                                            {detail ? (
                                                <span>{detail}</span>
                                            ) : delta !== 0 ? (
                                                <>
                                                    <span
                                                        className="summary-change"
                                                        aria-label={`${delta > 0 ? 'Up' : 'Down'} ${Math.abs(delta)} percent`}
                                                    >
                                                        <Direction size={14} aria-hidden="true" />
                                                        {Math.abs(delta).toLocaleString('en-BD', { maximumFractionDigits: 1 })}%
                                                    </span>
                                                    <span>vs. previous period</span>
                                                </>
                                            ) : (
                                                <span>Selected period</span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                                <p className="summary-card-value">{formatCurrency(value)}</p>
                            </div>
                        </article>
                    );
                })}
            </div>
        </section>
    );
}
