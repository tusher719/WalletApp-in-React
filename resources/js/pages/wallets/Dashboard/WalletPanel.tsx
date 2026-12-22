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

export default function WalletPanel({ accounts, total }: { accounts: Account[]; total: number }) {
    const funded = accounts.filter((account) => Number(account.amount) > 0);

    return (
        <section className="dash-wallet" aria-labelledby="dash-accounts">
            <div className="dash-wallet-head">
                <h2 id="dash-accounts">Accounts</h2>
                <p>
                    <Money value={total} /> total
                </p>
            </div>

            {funded.length > 0 && (
                <div className="dash-wallet-split" aria-hidden="true">
                    {funded.map((account) => (
                        <span key={account.id} style={{ ...tint(account.color), flexGrow: Number(account.amount) }} />
                    ))}
                </div>
            )}

            {accounts.length > 0 ? (
                <ul className="dash-wallet-list">
                    {accounts.slice(0, VISIBLE).map((account) => (
                        <li key={account.id}>
                            <Link href={`/account/activity/${account.slug}`} style={tint(account.color)}>
                                <IconDisplay iconName={account.icon || 'Wallet'} size="sm" showTooltip={false} />
                                <span>{account.name}</span>
                                <Money value={account.amount} />
                            </Link>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className="dash-wallet-empty">Add a bank, cash or mobile account to see your balance here.</p>
            )}

            <Link href="/account/index" className="dash-wallet-more">
                {accounts.length === 0 ? (
                    <>
                        <Plus size={15} aria-hidden="true" /> Add an account
                    </>
                ) : (
                    <>
                        {accounts.length > VISIBLE ? `All ${accounts.length} accounts` : 'Manage accounts'}{' '}
                        <ArrowRight size={15} aria-hidden="true" />
                    </>
                )}
            </Link>
        </section>
    );
}
