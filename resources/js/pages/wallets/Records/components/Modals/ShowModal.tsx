import { ReceiptPhoto } from '@/components/Receipt';
import { Money, dayTitle } from '../../../Dashboard/format';
import { WalletDetails, detailDate } from '../../../WalletDetails';
import { recordIcon, recordSign, recordTitle, statusLabel, timeText, type WalletRecord } from '../../types';

const words = (text?: string | null) => (text ? text[0].toUpperCase() + text.slice(1).replace(/_/g, ' ') : '');

export default function ShowModal({ record, onClose, onCopy, onEdit, onDelete }: { record: WalletRecord; onClose: () => void; onCopy: () => void; onEdit: () => void; onDelete: () => void }) {
    const date = detailDate(record.transaction_date);
    const day = dayTitle(record.transaction_date);
    const tags = record.tags ?? [];
    const transfer = record.type === 'transfer';

    return <WalletDetails title={recordTitle(record)} description={[record.subcategory?.name, words(record.type)].filter(Boolean).join(', ')}
        color={record.category?.color} icon={recordIcon(record)} status="active" onClose={onClose} onEdit={onEdit} onDelete={onDelete} action={<button type="button" onClick={onCopy}>Add again</button>}
        summary={<p className={record.type === 'income' ? 'rec-sum is-in' : 'rec-sum'}>
            <Money value={Number(record.amount)} sign={recordSign(record)} exact />
            <span data-status={record.status}>{statusLabel[record.status] ?? words(record.status)}</span>
        </p>}
        fields={[
            ['Date', [day === 'Today' || day === 'Yesterday' ? `${day}, ${date}` : date, timeText(record.transaction_time)].filter(Boolean).join(', ')],
            [transfer ? 'From' : 'Account', record.account?.name],
            ['To', transfer && record.to_account?.name],
            ['Fee', Number(record.transfer_fee) > 0 && <Money value={Number(record.transfer_fee)} exact />],
            ['Payment method', words(record.payment_method)],
            ['Reference', record.reference_number],
            ['Repeats', record.is_recurring && (words(record.recurring_frequency) || 'Yes')],
            ['Note', record.note],
            ['Bill', record.receipt && <ReceiptPhoto url={record.receipt} title={recordTitle(record)} />],
            ['Tags', tags.map((tag) => tag.name).join(', ')],
            ['Added', detailDate(record.created_at)],
        ]} />;
}
