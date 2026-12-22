import { Money } from '../Dashboard/format';
import { natureText, usageText } from '../WalletCollection';
import { WalletDetails, detailDate } from '../WalletDetails';
import type { SubCategory } from './types';

export default function ShowSubCategoryModal({ subcategory: sub, onClose, onEdit, onDelete }: {
    subcategory: SubCategory; onClose: () => void; onEdit: () => void; onDelete: () => void;
}) {
    return <WalletDetails title={sub.name} description={`Subcategory of ${sub.category.name}`} color={sub.color} icon={sub.subcat_icon || 'Layers'}
        status={sub.status} onClose={onClose} onEdit={onEdit} onDelete={onDelete}
        transactionsUrl={sub.records_count ? `/wallet/records?subcategory_id=${sub.id}` : undefined}
        fields={[
            ['Used in', usageText(sub.records_count)],
            ['Total', sub.records_count ? <Money value={Number(sub.records_sum_amount)} /> : ''],
            ['Nature', natureText(sub.nature)],
            ['Created', detailDate(sub.created_at)],
        ]} />;
}
