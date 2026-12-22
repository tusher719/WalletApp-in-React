import { Link } from '@inertiajs/react';
import { ArrowRight, Wallet } from 'lucide-react';

interface Account { id: number; name: string; slug: string; account_type: string; amount: number; currency: string; color: string }

export default function AccountsGrid({ accounts }: { accounts: Account[] }) {
    return (
        <section className="dashboard-panel detail-panel rounded-xl">
            <div className="detail-header">
                <div className="detail-title">
                    <span className="detail-icon"><Wallet size={17} /></span>
                    <div><h3>Accounts</h3><p>{accounts.length} active accounts</p></div>
                </div>
                <Link className="budget-view-link" href="/account/index">Manage <ArrowRight size={14} /></Link>
            </div>
            <div className="detail-body">
                {accounts.length ? <div className="account-detail-grid">
                    {accounts.map((account) => <Link key={account.id} href={`/account/activity/${account.slug}`} className="account-detail-card">
                        <span className="account-detail-icon" style={{ color: account.color || '#16856b' }}><Wallet size={17} /></span>
                        <span className="activity-name">{account.name}<small className="capitalize">{account.account_type}</small></span>
                        <strong>৳{Number(account.amount).toLocaleString('en-BD', { maximumFractionDigits: 0 })}</strong>
                    </Link>)}
                </div> : <p className="detail-empty">No active accounts.</p>}
            </div>
        </section>
    );
}
