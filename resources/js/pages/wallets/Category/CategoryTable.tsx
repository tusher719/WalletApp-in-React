import { FolderTree } from 'lucide-react';
import { WalletCard, walletGrid } from '../WalletCollection';
import IconDisplay from './IconDisplay';

interface Category {
    id: number; name: string; category_icon: string; color: string; category_nature: string; status: string;
    subcategories_count?: number;
    subcategories?: { id: number; name: string; color?: string; subcat_icon?: string }[];
}

export default function CategoryTable<T extends Category>({ categories, onView, onEdit, onDelete }: {
    categories: T[]; onView: (category: T) => void; onEdit: (category: T) => void; onDelete: (id: number) => void;
}) {
    return <div className={walletGrid}>
        {categories.map((category) => <WalletCard key={category.id} name={category.name} status={category.status} color={category.color}
            icon={<IconDisplay iconName={category.category_icon} size="md" className="text-white" />}
            onView={() => onView(category)} onEdit={() => onEdit(category)} onDelete={() => onDelete(category.id)}>
            <div className="flex flex-wrap items-center gap-1.5">
                <span className="rounded-full bg-neutral-100 px-2 py-0.5 text-xs font-medium text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">{category.category_nature || 'none'}</span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400"><FolderTree className="h-3.5 w-3.5" />{category.subcategories_count ?? category.subcategories?.length ?? 0} Subcategories</span>
            </div>
            <div className="flex min-h-5 flex-wrap gap-1">
                {category.subcategories?.length ? <>
                    {category.subcategories.slice(0, 3).map((sub) => <span key={sub.id} className="inline-flex items-center gap-1 rounded-md bg-neutral-100 px-1.5 py-0.5 text-xs text-neutral-600 dark:bg-neutral-800 dark:text-neutral-300">
                        <IconDisplay iconName={sub.subcat_icon || 'FolderTree'} size="xs" showTooltip={false}
                            style={{ color: sub.color || '#059669' }} />{sub.name}
                    </span>)}
                    {category.subcategories.length > 3 && <span className="text-xs text-emerald-600">+{category.subcategories.length - 3} more</span>}
                </> : <span className="text-xs text-neutral-400">No subcategories yet</span>}
            </div>
        </WalletCard>)}
    </div>;
}
