import TagForm from './TagForm';

export default function CreateTag({ isOpen, onClose }: { isOpen: boolean; onClose: () => void }) {
    return <TagForm isOpen={isOpen} onClose={onClose} />;
}
