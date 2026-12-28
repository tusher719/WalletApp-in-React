import { Plus } from 'lucide-react';
import Masonry from 'react-masonry-css';
import { ItemIcon, WalletItem, natureText, plural, usageText } from '../WalletCollection';
import type { SubCategory, SubCategoryTableProps } from './types';

export default function SubCategoryTable({ subcategories, onView, onEdit, onDelete, onCreate }: SubCategoryTableProps) {
    const groups = new Map<number, { category: SubCategory['category']; items: SubCategory[] }>();
    for (const sub of subcategories) {
        const group = groups.get(sub.category_id);
        if (group) group.items.push(sub);
        else groups.set(sub.category_id, { category: sub.category, items: [sub] });
    }
    return <Masonry breakpointCols={{ default: 3, 1500: 2, 860: 1 }} className="col-groups" columnClassName="">
        {Array.from(groups.values()).map(({ category, items }) => <section key={category.id} className="col-group" aria-label={category.name}>
            <header>
                <ItemIcon icon={category.category_icon} color={category.color} />
                <div>
                    <h2>{category.name}</h2>
                    <p>{plural(items.length, 'subcategory', 'subcategories')}</p>
                </div>
                <button type="button" aria-label={`Add a subcategory to ${category.name}`} onClick={() => onCreate(category.id)}><Plus aria-hidden="true" />Add</button>
            </header>
            <div className="col-group-items">
                {items.map((sub) => <WalletItem key={sub.id} row name={sub.name} status={sub.status} color={sub.color} icon={sub.subcat_icon || 'Layers'}
                    meta={[natureText(sub.nature), usageText(sub.records_count)].filter(Boolean).join(' · ')}
                    onView={() => onView(sub)} onEdit={() => onEdit(sub)} onDelete={() => onDelete(sub)} />)}
            </div>
        </section>)}
    </Masonry>;
}
