import { ReceiptMark } from '@/components/Receipt';
import Chip from '@/components/ui/chip';
import { formatDate } from '@/lib/preferences';
import { CopyPlus, Pencil, Trash2 } from 'lucide-react';
import { memo, type CSSProperties } from 'react';
import { Money } from '../../../Dashboard/format';
import { ItemIcon } from '../../../WalletCollection';
import { recordAccounts, recordIcon, recordSign, recordTitle, statusLabel, timeText, type WalletRecord } from '../../types';

export interface RowActions {
    /** `range`: also everything between this one and the one chosen before. */
    onSelect: (id: number, range: boolean) => void;
    onShow: (record: WalletRecord) => void;
    onCopy: (record: WalletRecord) => void;
    onEdit: (record: WalletRecord) => void;
    onDelete: (record: WalletRecord) => void;
}

interface Props extends RowActions {
    record: WalletRecord;
    selected: boolean;
    /** When the list is not grouped by day. */
    withDate: boolean;
}

const tint = (color?: string) => ({ '--tag': color || 'var(--primary)' }) as CSSProperties;

/** One transaction. The name opens the details, and its click area covers the whole row. */
function RecordCard({ record, selected, withDate, onSelect, onShow, onCopy, onEdit, onDelete }: Props) {
    const title = recordTitle(record);
    const label = `${title}, ${formatDate(record.transaction_date, false)}`;
    const tags = record.tags ?? [];
    const time = timeText(record.transaction_time);

    return <li className="rec-row" data-selected={selected || undefined} data-status={record.status}>
        <label className="rec-check">
            <input type="checkbox" checked={selected} aria-label={`Select ${label}`}
                onChange={(event) => onSelect(record.id, (event.nativeEvent as MouseEvent).shiftKey === true)} />
        </label>
        <ItemIcon icon={recordIcon(record)} color={record.category?.color} small />
        <div className="rec-name">
            <button type="button" onClick={() => onShow(record)} title={title}>{title}</button>
            {record.subcategory && <small>{record.subcategory.name}</small>}
        </div>
        <div className="rec-meta">
            <span className="rec-account" title={recordAccounts(record)}><i style={{ background: record.account?.color || 'var(--primary)' }} />{recordAccounts(record)}</span>
            <span className="rec-note" title={record.note ?? undefined}>{record.note}</span>
            <span className="rec-tags" title={tags.map((tag) => tag.name).join(', ')}>
                {tags.slice(0, 3).map((tag) => <span key={tag.id} style={tint(tag.color)}>{tag.name}</span>)}
                {tags.length > 3 && <span>+{tags.length - 3}</span>}
            </span>
        </div>
        <div className={`rec-amount is-${record.type}`}>
            <Money value={Number(record.amount)} sign={recordSign(record)} exact />
            <small>
                {record.receipt && <ReceiptMark />}
                {record.status !== 'completed' && <Chip tone={record.status === 'pending' ? 'warn' : undefined}>{statusLabel[record.status] ?? record.status}</Chip>}
                <time>{withDate ? formatDate(record.transaction_date) : time}</time>
            </small>
        </div>
        <div className="col-item-actions">
            <button type="button" className="rec-copy" aria-label={`Add ${label} again`} title="Add again" onClick={() => onCopy(record)}><CopyPlus aria-hidden="true" /></button>
            <button type="button" aria-label={`Edit ${label}`} title="Edit" onClick={() => onEdit(record)}><Pencil aria-hidden="true" /></button>
            <button type="button" aria-label={`Delete ${label}`} title="Delete" data-danger onClick={() => onDelete(record)}><Trash2 aria-hidden="true" /></button>
        </div>
    </li>;
}

export default memo(RecordCard);
