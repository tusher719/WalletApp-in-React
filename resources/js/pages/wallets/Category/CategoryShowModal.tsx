import { Money } from '../Dashboard/format';
import type { Category } from '../types';
import { natureText, usageText } from '../WalletCollection';
import { WalletDetails, detailDate } from '../WalletDetails';

export default function CategoryShowModal({ category, onClose, onEdit, onDelete }: {
    category: Category; onClose: () => void; onEdit: () => void; onDelete: () => void;
}) {
    const subs = category.subcategories ?? [];
    return <WalletDetails title={category.name} description={`${category.type[0].toUpperCase()}${category.type.slice(1)} category`}
        color={category.color} icon={category.category_icon} status={category.status} onClose={onClose} onEdit={onEdit} onDelete={onDelete}
        transactionsUrl={category.records_count ? `/wallet/records?category_id=${category.id}` : undefined}
        fields={[
            ['Used in', usageText(category.records_count)],
            ['Total', category.records_count ? <Money value={Number(category.records_sum_amount)} /> : ''],
            ['Nature', natureText(category.category_nature)],
            ['Created', detailDate(category.created_at)],
        ]}>
        {subs.length > 0 && <>
            <h3>Subcategories</h3>
            <ul className="col-details-list">{subs.map((sub) => <li key={sub.id}><i style={{ background: sub.color || 'var(--primary)' }} />{sub.name}</li>)}</ul>
        </>}
    </WalletDetails>;
}
