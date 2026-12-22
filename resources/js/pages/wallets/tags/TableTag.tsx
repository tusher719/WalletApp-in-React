import { WalletCard, walletGrid } from '../WalletCollection';
import IconDisplay from '../Category/IconDisplay';
import type { Tag } from './types';

export default function TableTag({ tags, onView, onEdit, onDelete }: {
    tags: Tag[]; onView: (tag: Tag) => void; onEdit: (tag: Tag) => void; onDelete: (id: number) => void;
}) {
    return <div className={walletGrid}>
        {tags.map((tag) => <WalletCard key={tag.id} name={tag.name} status={tag.status} color={tag.color || '#ec4899'}
            icon={<IconDisplay iconName={tag.icon || 'Tag'} size="md" className="text-white" />}
            onView={() => onView(tag)} onEdit={() => onEdit(tag)} onDelete={() => onDelete(tag.id)}>
        </WalletCard>)}
    </div>;
}
