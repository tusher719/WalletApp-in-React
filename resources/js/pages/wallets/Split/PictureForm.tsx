import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { useState } from 'react';
import { WalletFormDialog } from '../WalletFormUI';
import PictureField, { usePicture } from './PictureField';
import { friendUrl, type FriendInfo } from './split';

/** Only the picture of a friend: a drawing to choose, or a photo from the device. */
export default function PictureForm({ friend, onClose }: { friend: FriendInfo; onClose: () => void }) {
    const [busy, setBusy] = useState(false);
    const picture = usePicture(friend);

    const save = async (form: React.FormEvent) => {
        form.preventDefault();
        if (!picture.choice) return onClose();
        setBusy(true);
        const url = `${friendUrl(friend)}/photo`;
        const removed = picture.choice === 'none';
        const visit = {
            preserveScroll: true,
            onSuccess: () => { notify.success(removed ? 'Picture removed' : 'Picture saved'); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The picture was not saved', Object.values(messages)[0]),
            onFinish: () => setBusy(false),
        };
        try {
            if (removed) router.delete(url, visit);
            else router.post(url, await picture.fields(), { ...visit, forceFormData: true });
        } catch {
            setBusy(false);
            notify.error('The picture could not be made. Please try again.');
        }
    };

    return <>
        <WalletFormDialog open onClose={onClose} title={`Picture of ${friend.name}`} description="Choose a drawing, or use a photo of your own." onSubmit={save} onReset={() => picture.choose(null)} processing={busy} submitLabel="Save picture">
            <PictureField seed={friend.name} picture={picture} open />
        </WalletFormDialog>
        {picture.dialog}
    </>;
}
