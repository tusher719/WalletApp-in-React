import { useState } from 'react';
import { Link } from '@inertiajs/react';
import { ArrowDownLeft, ArrowRight, ArrowRightLeft, ArrowUpRight, Clock } from 'lucide-react';

interface Transaction {
    id: number;
    type: 'income' | 'expense' | 'transfer';
    amount: number;
    transaction_date: string;
    category?: { name: string } | null;
    account?: { name: string } | null;
}
interface Category { id: number; name: string; total: number; count: number; percentage: number; color: string }
interface Props { recentTransactions: Transaction[]; topCategories: Category[] }

const money = (value: number) => `৳${Math.abs(value).toLocaleString('en-BD', { maximumFractionDigits: 0 })}`;

export default function RecentActivity({ recentTransactions, topCategories }: Props) {
    const [view, setView] = useState<'transactions' | 'categories'>('transactions');
    return (
        <section className="dashboard-panel detail-panel rounded-xl">
            <div className="detail-header">
                <div className="detail-title">
                    <span className="detail-icon"><Clock size={17} /></span>
                    <div><h3>Recent activity</h3><p>Latest completed records</p></div>
                </div>
                <Link className="budget-view-link" href="/wallet/records">View all <ArrowRight size={14} /></Link>
            </div>
            <div className="detail-body">
                <div className="detail-tabs mb-3" aria-label="Activity view">
                    <button type="button" aria-pressed={view === 'transactions'} onClick={() => setView('transactions')}>Transactions</button>
                    <button type="button" aria-pressed={view === 'categories'} onClick={() => setView('categories')}>Top categories</button>
                </div>
                {view === 'transactions' ? (
                    recentTransactions.length ? <div className="detail-rows">
                        {recentTransactions.slice(0, 6).map((item) => {
                            const Icon = item.type === 'income' ? ArrowDownLeft : item.type === 'expense' ? ArrowUpRight : ArrowRightLeft;
                            return <div key={item.id} className="activity-row">
                                <span className={`activity-icon activity-icon--${item.type}`}><Icon size={17} /></span>
                                <span className="activity-name">{item.category?.name || 'Transfer'}<small>{item.account?.name || 'Account'} · {item.transaction_date}</small></span>
                                <strong className={item.type === 'income' ? 'detail-positive' : item.type === 'expense' ? 'detail-negative' : ''}>
                                    {item.type === 'income' ? '+' : item.type === 'expense' ? '−' : ''}{money(item.amount)}
                                </strong>
                            </div>;
                        })}
                    </div> : <p className="detail-empty">No recent transactions.</p>
                ) : (
                    topCategories.length ? <div className="detail-rows">
                        {topCategories.map((item) => <div key={item.id} className="activity-row">
                            <span className="category-dot" style={{ backgroundColor: item.color }} />
                            <span className="activity-name">{item.name}<small>{item.count} transactions · {item.percentage}%</small></span>
                            <strong>{money(item.total)}</strong>
                        </div>)}
                    </div> : <p className="detail-empty">No category spending in this period.</p>
                )}
            </div>
        </section>
    );
}
