import { Money } from '../Dashboard/format';
import { usageText } from '../WalletCollection';
import { WalletDetails, detailDate } from '../WalletDetails';
import type { Tag } from './types';

export default function ShowTag({ tag, onClose, onEdit, onDelete }: { tag: Tag; onClose: () => void; onEdit: () => void; onDelete: () => void }) {
    return <WalletDetails title={tag.name} description="Tag" color={tag.color} icon={tag.icon} status={tag.status}
        onClose={onClose} onEdit={onEdit} onDelete={onDelete}
        transactionsUrl={tag.records_count ? `/wallet/records?tag_ids=${tag.id}` : undefined}
        fields={[
            ['Used in', usageText(tag.records_count)],
            ['Total', tag.records_count ? <Money value={Number(tag.records_sum_amount)} /> : ''],
            ['Created', detailDate(tag.created_at)],
        ]} />;
}
