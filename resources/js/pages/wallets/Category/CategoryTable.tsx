import { Money } from '../Dashboard/format';
import type { Category } from '../types';
import { WalletItem, natureText, usageText } from '../WalletCollection';

export default function CategoryTable({ categories, onView, onEdit, onDelete }: {
    categories: Category[]; onView: (category: Category) => void; onEdit: (category: Category) => void; onDelete: (category: Category) => void;
}) {
    return <div className="col-grid">
        {categories.map((category) => {
            const names = (category.subcategories ?? []).map((sub) => sub.name);
            return <WalletItem key={category.id} name={category.name} status={category.status} color={category.color} icon={category.category_icon}
                meta={[category.type[0].toUpperCase() + category.type.slice(1), natureText(category.category_nature)].filter(Boolean).join(' · ')}
                onView={() => onView(category)} onEdit={() => onEdit(category)} onDelete={() => onDelete(category)}>
                <p className="col-item-subs" title={names.join(', ')}>{names.length ? names.join(', ') : 'No subcategories'}</p>
                <div className="col-item-foot">
                    <span>{usageText(category.records_count)}</span>
                    {Boolean(category.records_count) && <strong><Money value={Number(category.records_sum_amount)} /></strong>}
                </div>
            </WalletItem>;
        })}
    </div>;
}
