import { Plus } from 'lucide-react';
import IconDisplay from '../Category/IconDisplay';
import { WalletCard, walletGrid } from '../WalletCollection';
import type { SubCategory, SubCategoryTableProps } from './types';

export default function SubCategoryTable({ subcategories, onView, onEdit, onDelete, onCreate }: SubCategoryTableProps) {
    const groups = new Map<number, { category: SubCategory['category']; items: SubCategory[] }>();
    for (const sub of subcategories) {
        const group = groups.get(sub.category_id);
        if (group) group.items.push(sub);
        else groups.set(sub.category_id, { category: sub.category, items: [sub] });
    }
    return <div className="space-y-6">
        {Array.from(groups.values()).map(({ category, items }) => <section key={category.id} className="space-y-3">
            <div className="flex items-center justify-between gap-3 border-b border-neutral-200 pb-2 dark:border-neutral-700">
                <div>
                    <h2 className="font-semibold text-neutral-900 dark:text-white">{category.name}</h2>
                    <p className="text-xs text-neutral-500">{items.length} subcategories</p>
                </div>
                <button type="button" onClick={() => onCreate(category.id)} className="inline-flex items-center gap-1 rounded-lg border border-neutral-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-50 dark:border-neutral-700 dark:text-emerald-400 dark:hover:bg-neutral-800"><Plus className="h-3.5 w-3.5" />Add</button>
            </div>
            <div className={walletGrid}>
                {items.map((sub) => <WalletCard key={sub.id} name={sub.name} status={sub.status} color={sub.color}
                    icon={<IconDisplay iconName={sub.subcat_icon || 'Layers'} size="md" className="text-white" />}
                    onView={() => onView(sub)} onEdit={() => onEdit(sub)} onDelete={() => onDelete(sub.id)}>
                    <span className="inline-flex rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{sub.nature}</span>
                </WalletCard>)}
            </div>
        </section>)}
    </div>;
}
