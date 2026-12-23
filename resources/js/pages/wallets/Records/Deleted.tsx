import ConfirmDialog from '@/components/ui/confirm-dialog';
import Pagination from '@/components/ui/pagination';
import AppLayout from '@/layouts/app-layout';
import { formatDate } from '@/lib/preferences';
import type { BreadcrumbItem } from '@/types';
import { notify } from '@/utils/toast';
import { Head, router } from '@inertiajs/react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { useState } from 'react';
import '../../../../css/dashboard.css';
import '../../../../css/records.css';
import { Money } from '../Dashboard/format';
import { ItemIcon, WalletEmpty, plural } from '../WalletCollection';
import { recordAccounts, recordIcon, recordSign, recordTitle, statusLabel, type RecordPage, type WalletRecord } from './types';

const breadcrumbs: BreadcrumbItem[] = [{ title: 'Transactions', href: '/wallet/records' }, { title: 'Recently deleted', href: '/wallet/records/deleted' }];

export default function Deleted({ records }: { records: RecordPage }) {
    const [asking, setAsking] = useState<WalletRecord | 'all' | null>(null);
    const [busy, setBusy] = useState(false);
    const visit = (success: string) => ({
        preserveScroll: true,
        preserveState: true,
        onStart: () => setBusy(true),
        onSuccess: () => { notify.success(success); setAsking(null); },
        onError: () => notify.error('It could not be changed', 'Please try again.'),
        onFinish: () => setBusy(false),
    });
    const restore = (record: WalletRecord) => router.post(`/wallet/records/deleted/${record.id}/restore`, {}, visit(`${recordTitle(record)} restored`));

    return <AppLayout breadcrumbs={breadcrumbs}>
        <Head title="Recently deleted" />
        <div className="dash rec-page rec-bin">
            <header>
                <div>
                    <h1 className="col-heading">Recently deleted</h1>
                    <p>{records.total > 0 ? `${plural(records.total, 'transaction')}. They stay here until you restore or delete them for good.` : 'Transactions you delete are kept here.'}</p>
                </div>
                {records.total > 0 && <button type="button" className="rec-button" onClick={() => setAsking('all')}><Trash2 aria-hidden="true" />Delete all</button>}
            </header>

            {records.data.length === 0 ? <WalletEmpty label="Nothing here." /> : <div className="rec-bin-list">
                <ul>{records.data.map((record) => {
                    const title = recordTitle(record);
                    return <li key={record.id}>
                        <ItemIcon icon={recordIcon(record)} color={record.category?.color ?? undefined} />
                        <div>
                            <strong>{[title, record.subcategory?.name].filter(Boolean).join(', ')}</strong>
                            <small>{[formatDate(record.transaction_date), recordAccounts(record), record.status !== 'completed' && statusLabel[record.status], record.note].filter(Boolean).join(' · ')}</small>
                        </div>
                        <Money value={Number(record.amount)} sign={recordSign(record)} exact />
                        <div className="col-item-actions">
                            <button type="button" className="rec-bin-back" disabled={busy} aria-label={`Restore ${title}`} title="Restore" onClick={() => restore(record)}><RotateCcw aria-hidden="true" /><span>Restore</span></button>
                            <button type="button" data-danger aria-label={`Delete ${title} for good`} title="Delete for good" onClick={() => setAsking(record)}><Trash2 aria-hidden="true" /></button>
                        </div>
                    </li>;
                })}</ul>
                {records.links && <Pagination links={records.links} from={records.from} to={records.to} total={records.total} perPage={records.per_page} currentPage={records.current_page} lastPage={records.last_page} />}
            </div>}
        </div>

        {asking && <ConfirmDialog title={asking === 'all' ? `Delete ${plural(records.total, 'transaction')} for good?` : `Delete ${recordTitle(asking)} for good?`} confirmLabel="Delete for good" processing={busy} onClose={() => setAsking(null)}
            onConfirm={() => router.delete(asking === 'all' ? '/wallet/records/deleted' : `/wallet/records/deleted/${asking.id}`, visit('Deleted for good'))}>
            <p>This cannot be undone. Your account balances stay as they are.</p>
        </ConfirmDialog>}
    </AppLayout>;
}
