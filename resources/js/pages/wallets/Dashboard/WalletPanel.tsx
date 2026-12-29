import ProgressBar from '@/components/ui/progress';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';
import { Link } from '@inertiajs/react';
import { ArrowRight, Plus } from 'lucide-react';
import type { CSSProperties } from 'react';
import { Money } from './format';

export interface Account {
    id: number;
    name: string;
    slug: string;
    account_type: string;
    amount: number;
    color?: string;
    icon?: string;
}

const VISIBLE = 6;
const tint = (color?: string) => ({ '--account-color': color || '#16856b' }) as CSSProperties;

function shareText(share: number) {
    if (share <= 0) return '0%';
    if (share < 1) return '<1%';
    // Never 100% while another account holds money too.
    return `${share < 100 ? Math.min(99, Math.round(share)) : 100}%`;
}

export default function WalletPanel({ accounts, total }: { accounts: Account[]; total: number }) {
    const funded = accounts.filter((account) => Number(account.amount) > 0);
    const held = funded.reduce((sum, account) => sum + Number(account.amount), 0);

    return (
        <section className="dash-wallet" aria-labelledby="dash-accounts">
            <div className="dash-wallet-head">
                <h2 id="dash-accounts">Accounts</h2>
                <p>
                    <Money value={total} /> total
                </p>
            </div>

            {accounts.length > 0 ? (
                <>
                    <div className="dash-wallet-split" aria-hidden="true">
                        {funded.map((account) => (
                            <span key={account.id} style={{ ...tint(account.color), flexGrow: Number(account.amount) }} />
                        ))}
                    </div>

                    <Link href="/account/index" className="dash-wallet-more">
                        {accounts.length > VISIBLE ? `All ${accounts.length} accounts` : 'Manage accounts'}
                        <ArrowRight size={16} aria-hidden="true" />
                    </Link>

                    <ul className="dash-wallet-list">
                        {accounts.slice(0, VISIBLE).map((account) => {
                            const share = held > 0 ? (Math.max(0, Number(account.amount)) / held) * 100 : 0;
                            return (
                                <li key={account.id}>
                                    <Link href={`/account/activity/${account.slug}`} style={tint(account.color)}>
                                        <IconDisplay iconName={account.icon || 'Wallet'} size="sm" showTooltip={false} />
                                        <span className="dash-wallet-name">{account.name}</span>
                                        <span className="dash-wallet-share" title="Share of the money in all accounts">
                                            {shareText(share)}
                                        </span>
                                        <Money value={account.amount} />
                                        <ProgressBar value={share} />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                </>
            ) : (
                <>
                    <p className="dash-wallet-empty">Add a bank, cash or mobile account to see your balance here.</p>
                    <Link href="/account/index" className="dash-wallet-add">
                        <Plus size={15} aria-hidden="true" /> Add an account
                    </Link>
                </>
            )}
        </section>
    );
}
