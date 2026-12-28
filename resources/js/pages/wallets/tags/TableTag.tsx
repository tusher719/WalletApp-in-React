import { WalletItem, usageText } from '../WalletCollection';
import type { Tag } from './types';

export default function TableTag({ tags, onView, onEdit, onDelete }: {
    tags: Tag[]; onView: (tag: Tag) => void; onEdit: (tag: Tag) => void; onDelete: (tag: Tag) => void;
}) {
    return <div className="col-grid">
        {tags.map((tag) => <WalletItem key={tag.id} name={tag.name} status={tag.status} color={tag.color} icon={tag.icon} meta={usageText(tag.records_count)}
            onView={() => onView(tag)} onEdit={() => onEdit(tag)} onDelete={() => onDelete(tag)} />)}
    </div>;
}
