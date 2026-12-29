import DateRangePicker, { type DateRangeOutput } from '@/components/DateRangePicker/index';
import AppLayout from '@/layouts/app-layout';
import { type BreadcrumbItem } from '@/types';
import { Head, Link, router } from '@inertiajs/react';
import dayjs from 'dayjs';
import { Archive, ArchiveRestore, ChevronLeft, Pencil, Receipt, Trash2, TrendingUp } from 'lucide-react';
import { useMemo, useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/account.css';
import { shortDate } from '../Loans/loans';
import { ItemIcon, StatusBadge } from '../WalletCollection';
import { RemoveAccount, restoreAccount } from './AccountDialogs';
import AccountForm from './AccountForm';
import BalancePanel, { type Point, type Totals } from './BalancePanel';
import TransactionsPanel, { type Page } from './TransactionsPanel';
import { AccountMoney, accountUrl, typeLabel, type Account } from './accounts';

interface Props {
    account: Account;
    records: Page;
    points: Point[];
    totals: Totals;
    before: Totals;
    range: { start: string; end: string };
}

export default function Details({ account, records, points, totals, before, range }: Props) {
    const [open, setOpen] = useState<'edit' | 'remove' | null>(null);
    const [tab, setTab] = useState<'chart' | 'records'>('chart');
    const archived = account.status === 'archive';
    const breadcrumbs: BreadcrumbItem[] = [{ title: 'Accounts', href: '/account/index' }, { title: account.name, href: accountUrl(account) }];

    const show = (start_date: string, end_date: string) =>
        router.get(accountUrl(account), { start_date, end_date }, { preserveState: true, preserveScroll: true });
    const pickerValue = useMemo(() => ({ from: dayjs(range.start).toDate(), to: dayjs(range.end).toDate() }), [range.start, range.end]);

    // Offered when the chosen period is empty.
    const last = account.last_used && (account.last_used < range.start || account.last_used > range.end) ? account.last_used : null;
    const showLast = () => last && show(dayjs(last).startOf('month').format('YYYY-MM-DD'), dayjs(last).endOf('month').format('YYYY-MM-DD'));

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title={account.name} />

            <div className="dash">
                <div className="dash-panel account-card">
                    <header className="account-bar">
                        <Link href="/account/index" className="account-back" aria-label="Back to accounts"><ChevronLeft aria-hidden="true" /></Link>
                        <h2>Account Details</h2>
                        <div className="dash-actions">
                            <DateRangePicker value={pickerValue} onChange={(next: DateRangeOutput) => next.start_date && next.end_date && show(next.start_date, next.end_date)} />
                            <div className="account-bar-actions">
                                {archived ? <>
                                    <button type="button" className="account-button" onClick={() => restoreAccount(account)}><ArchiveRestore aria-hidden="true" />Restore</button>
                                    <button type="button" className="account-button" data-danger onClick={() => setOpen('remove')}><Trash2 aria-hidden="true" />Delete</button>
                                </> : <>
                                    <button type="button" className="account-button" onClick={() => setOpen('edit')}><Pencil aria-hidden="true" />Edit</button>
                                    <button type="button" className="account-button" onClick={() => setOpen('remove')}><Archive aria-hidden="true" />Archive</button>
                                </>}
                            </div>
                        </div>
                    </header>

                    <div className="account-info">
                        <ItemIcon icon={account.icon ?? 'Wallet'} color={account.color ?? undefined} />
                        <div className="account-name">
                            <h1>{account.name}<StatusBadge status={account.status} /></h1>
                            <p>{typeLabel(account.account_type)}</p>
                        </div>
                        <p className="account-info-balance">
                            <small>Balance</small>
                            <strong><AccountMoney value={account.amount} currency={account.currency} /></strong>
                            {account.saved > 0 && <small><AccountMoney value={account.amount - account.saved} currency={account.currency} /> free, <Link href="/wallet/goals"><AccountMoney value={account.saved} currency={account.currency} /> in savings</Link></small>}
                        </p>
                    </div>

                    <div className="account-tabs" role="tablist" aria-label="Account details">
                        <button type="button" role="tab" id="tab-chart" aria-controls="account-tab" aria-selected={tab === 'chart'} onClick={() => setTab('chart')}><TrendingUp aria-hidden="true" />Balance Chart</button>
                        <button type="button" role="tab" id="tab-records" aria-controls="account-tab" aria-selected={tab === 'records'} onClick={() => setTab('records')}><Receipt aria-hidden="true" />Records ({records.total})</button>
                    </div>

                    <div role="tabpanel" id="account-tab" aria-labelledby={`tab-${tab}`}>
                        {tab === 'chart' ? <BalancePanel account={account} points={points} totals={totals} before={before} />
                            : records.total > 0 ? <TransactionsPanel records={records} account={account} />
                                : <div className="dash-empty">
                                    <p>{account.transactions ? 'No transactions in this period.' : archived ? 'No transactions.' : 'Transactions with this account will show up here.'}</p>
                                    {last && <button type="button" className="account-button" onClick={showLast}>Show the last one, {shortDate(last)}</button>}
                                    {!account.transactions && !archived && <Link href="/wallet/records">Go to records</Link>}
                                </div>}
                    </div>
                </div>
            </div>

            {open === 'edit' && <AccountForm account={account} onClose={() => setOpen(null)} />}
            {open === 'remove' && <RemoveAccount account={account} onClose={() => setOpen(null)} />}
        </AppLayout>
    );
}
