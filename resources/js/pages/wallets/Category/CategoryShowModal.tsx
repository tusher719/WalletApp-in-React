import { FolderTree } from 'lucide-react';
import type { CategoryModalProps } from '../types';
import { DetailColor, DetailField, DetailGrid, detailDate, WalletDetails } from '../WalletDetails';
import IconDisplay from './IconDisplay';

export default function CategoryShowModal({ category, onClose }: CategoryModalProps) {
    if (!category) return null;
    const subs = category.subcategories ?? [];
    return <WalletDetails open onClose={onClose} title={category.name} description="Category details" color={category.color} status={category.status}
        icon={<IconDisplay iconName={category.category_icon} showTooltip={false} className="text-white" />}>
        <DetailGrid>
            <DetailField label="Type"><span className="capitalize">{category.type}</span></DetailField>
            <DetailField label="Nature"><span className="capitalize">{category.category_nature}</span></DetailField>
            <DetailField label="Color"><DetailColor color={category.color} /></DetailField>
            <DetailField label="Icon">{category.category_icon || 'None'}</DetailField>
            <DetailField label="Created by">{category.user?.name || 'N/A'}</DetailField>
            <DetailField label="Created">{detailDate(category.created_at)}</DetailField>
        </DetailGrid>
        <section className="border-t border-border pt-3">
            <div className="mb-2 flex items-center gap-2 text-sm font-semibold"><FolderTree className="h-4 w-4 text-primary" />Subcategories <span className="text-xs font-normal text-muted-foreground">({category.subcategories_count ?? subs.length})</span></div>
            {subs.length ? <div className="flex flex-wrap gap-1.5">
                {subs.map((sub) => <span key={sub.id} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-muted/40 px-2 py-1 text-xs">
                    <IconDisplay iconName={sub.subcat_icon || 'FolderTree'} size="xs" showTooltip={false}
                        style={{ color: sub.color || 'var(--primary)' }} />{sub.name}
                    {sub.nature && <span className="capitalize text-muted-foreground">· {sub.nature}</span>}
                    {sub.status && sub.status !== 'active' && <span className="capitalize text-muted-foreground">· {sub.status}</span>}
                </span>)}
            </div> : <p className="text-xs text-muted-foreground">No subcategories yet.</p>}
        </section>
    </WalletDetails>;
}
