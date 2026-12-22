import TagForm from './TagForm';
import type { Tag } from './types';

export default function EditTag({ tag, onClose }: { tag: Tag | null; onClose: () => void }) {
    return tag ? <TagForm isOpen onClose={onClose} tag={tag} /> : null;
}
