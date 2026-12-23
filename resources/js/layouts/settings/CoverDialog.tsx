import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { IMAGE_TYPES, type ImageUpload } from '@/hooks/use-image-upload';
import { savePreferences } from '@/hooks/use-save-preferences';
import { type User } from '@/types';
import { Check, ImageUp, LoaderCircle, Trash2 } from 'lucide-react';
import Cover, { COVERS } from './Cover';

export default function CoverDialog({ user, upload, onClose }: { user: User; upload: ImageUpload; onClose: () => void }) {
    const chosen = user.preferences.cover;
    const covers = [...Object.entries(COVERS).map(([name, { label }]) => ({ name, label })), ...(user.cover_picture ? [{ name: 'picture', label: 'Your picture' }] : [])];

    const picker = (className: string, text: string) => (
        <label className={className} data-primary>
            {upload.busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <ImageUp aria-hidden="true" />}
            {text}
            <input type="file" accept={IMAGE_TYPES} disabled={upload.busy} onChange={upload.fromInput} />
        </label>
    );

    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="settings-dialog">
                <DialogTitle>Cover</DialogTitle>
                <DialogDescription>The drawn ones follow your accent color.</DialogDescription>
                <div className="cover-choices" role="radiogroup" aria-label="Cover">
                    {covers.map(({ name, label }) => (
                        <button key={name} type="button" role="radio" aria-checked={chosen === name} onClick={() => chosen !== name && savePreferences({ cover: name }, 'Cover changed')}>
                            <Cover name={name} picture={user.cover_picture} />
                            <span>
                                {label}
                                {chosen === name && <Check aria-hidden="true" />}
                            </span>
                        </button>
                    ))}
                    {!user.cover_picture && picker('cover-own', 'Use your own picture')}
                </div>
                {user.cover_picture && (
                    <footer>
                        <button type="button" className="settings-button" data-danger onClick={upload.remove} disabled={upload.busy}>
                            <Trash2 aria-hidden="true" />
                            Remove picture
                        </button>
                        {picker('settings-button', 'Use another picture')}
                    </footer>
                )}
            </DialogContent>
        </Dialog>
    );
}
