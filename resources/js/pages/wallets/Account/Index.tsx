import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link } from '@inertiajs/react';
import { Archive, ArchiveRestore, ChevronRight, Plus, Trash2, Wallet } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/account.css';
import { Money } from '../Dashboard/format';
import { ItemIcon, StatusBadge, WalletEmpty, plural } from '../WalletCollection';
import { RemoveAccount, restoreAccount } from './AccountDialogs';
import AccountForm from './AccountForm';
import { AccountMoney, accountUrl, typeLabel, type Account } from './accounts';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Accounts', href: '/account/index' }];

export default function Index({ accounts, showArchived }: { accounts: Account[]; showArchived: boolean }) {
    const [archive, setArchive] = useState(showArchived);
    const [creating, setCreating] = useState(false);
    const [removing, setRemoving] = useState<Account | null>(null);

    const shown = accounts.filter((account) => (account.status === 'archive') === archive);
    const active = accounts.filter((account) => account.status === 'active');
    const saved = active.reduce((sum, account) => sum + account.saved, 0);
    const total = active.reduce((sum, account) => sum + (account.currency === 'BDT' ? account.amount : 0), 0);

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={archive ? 'Archived Accounts' : 'Accounts'} />

            <div className="account-page">
                <header className="account-heading">
                    <h1>{archive ? 'Archived Accounts' : 'Accounts'}</h1>
                    <p>Manage all your financial accounts, balances, and institutions</p>
                </header>

                <div className="account-layout">
                    <aside className="account-side">
                        <button type="button" data-primary onClick={() => setCreating(true)}><Plus aria-hidden="true" />New Account</button>
                        <button type="button" aria-pressed={archive} onClick={() => setArchive(!archive)}><Archive aria-hidden="true" />{archive ? 'Hide Archive' : 'Show Archive'}</button>
                    </aside>

                    <div className="account-main">
                        <section className="account-overview" data-archive={archive || undefined}>
                            <span className="account-overview-icon">{archive ? <Archive aria-hidden="true" /> : <Wallet aria-hidden="true" />}</span>
                            <div>
                                <h2>{archive ? 'Archived Accounts' : 'Accounts Overview'}</h2>
                                <p>{archive ? 'Restore an account or delete it permanently' : plural(active.length, 'active account')}</p>
                            </div>
                            <p className="account-overview-total">
                                <strong>{archive ? shown.length : <Money value={total} exact />}</strong>
                                <small>{archive ? 'archived' : saved > 0 ? <>Total balance, <Money value={saved} /> in savings</> : 'Total balance'}</small>
                            </p>
                        </section>

                        {shown.length === 0
                            ? archive ? <WalletEmpty label="No archived accounts." />
                                : <WalletEmpty label="Add the places where you keep money, such as cash, a bank or bKash." createLabel="Create an account" onCreate={() => setCreating(true)} />
                            : <ul className="account-rows">
                                {shown.map((account) => <li key={account.id}>
                                    <Link href={accountUrl(account)}>
                                        <ItemIcon icon={account.icon ?? 'Wallet'} color={account.color ?? undefined} />
                                        <div className="account-name">
                                            <h3>{account.name}{!archive && <StatusBadge status={account.status} />}</h3>
                                            <p>{typeLabel(account.account_type)}</p>
                                        </div>
                                        <p className="account-row-balance">
                                            <strong><AccountMoney value={account.amount} currency={account.currency} /></strong>
                                            {account.saved > 0 && <small><Money value={account.amount - account.saved} exact /> free, <Money value={account.saved} exact /> in savings</small>}
                                        </p>
                                        <ChevronRight aria-hidden="true" />
                                    </Link>
                                    {archive && <div className="account-row-actions">
                                        <button type="button" aria-label={`Restore ${account.name}`} onClick={() => restoreAccount(account)}><ArchiveRestore aria-hidden="true" />Restore</button>
                                        <button type="button" aria-label={`Delete ${account.name} forever`} data-danger onClick={() => setRemoving(account)}><Trash2 aria-hidden="true" />Delete Forever</button>
                                    </div>}
                                </li>)}
                            </ul>}
                    </div>
                </div>
            </div>

            {creating && <AccountForm onClose={() => setCreating(false)} />}
            {removing && <RemoveAccount account={removing} onClose={() => setRemoving(null)} />}
        </AppLayout>
    );
}
