import { notify } from '@/utils/toast';
import { useForm } from '@inertiajs/react';
import { useState } from 'react';
import { WalletField, WalletFormDialog, WalletName } from '../WalletFormUI';
import PictureField, { usePicture } from './PictureField';
import { friendUrl, type FriendInfo } from './split';

/** Adds a friend, or edits `friend`. */
export default function FriendForm({ friend, onClose }: { friend?: FriendInfo; onClose: () => void }) {
    const { data, setData, errors, clearErrors, post, processing, reset, transform } = useForm({ name: friend?.name ?? '', phone: friend?.phone ?? '', email: friend?.email ?? '', note: friend?.note ?? '' });
    const picture = usePicture(friend);
    const [drawing, setDrawing] = useState(false);
    // Drawings for someone without a name yet.
    const [seed] = useState(() => friend?.name ?? Math.random().toString(36).slice(2));
    const change = (key: keyof typeof data, value: string) => { clearErrors(key); setData(key, value); };
    const save = async (form: React.FormEvent) => {
        form.preventDefault();
        setDrawing(true);
        try {
            const fields = await picture.fields();
            // A file can only be sent with POST.
            transform((values) => ({ ...values, ...fields, ...(friend && { _method: 'put' }) }));
        } catch {
            notify.error('The picture could not be made. Please try again.');
            return;
        } finally {
            setDrawing(false);
        }
        post(friend ? friendUrl(friend) : '/wallet/split/friends', {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => { notify.success(`${data.name} ${friend ? 'saved' : 'added'}`); onClose(); },
            onError: (messages: Record<string, string>) => notify.error('The friend was not saved', Object.values(messages)[0]),
        });
    };
    return <><WalletFormDialog open onClose={onClose} title={friend ? 'Edit friend' : 'New friend'} description={friend ? 'A new name changes in all events.' : 'Only you see the phone number, email and note.'}
        onSubmit={save} onReset={() => { reset(); clearErrors(); picture.choose(null); }} processing={processing || drawing} submitLabel={friend ? 'Save changes' : 'Add friend'}>
        <PictureField seed={seed} picture={picture} />
        <WalletName value={data.name} onChange={(name) => change('name', name)} error={errors.name} placeholder="e.g. Rafi" />
        <div className="goal-pair">
            <WalletField label="Phone" error={errors.phone}><input className="wallet-form-input" type="tel" maxLength={30} aria-label="Phone" placeholder="Optional" value={data.phone} onChange={(input) => change('phone', input.target.value)} /></WalletField>
            <WalletField label="Email" error={errors.email}><input className="wallet-form-input" type="email" maxLength={255} aria-label="Email" placeholder="Optional" value={data.email} onChange={(input) => change('email', input.target.value)} /></WalletField>
        </div>
        <WalletField label="Note" error={errors.note}><textarea className="wallet-form-input" rows={2} maxLength={1000} aria-label="Note" placeholder="Optional, e.g. bKash number" value={data.note} onChange={(input) => change('note', input.target.value)} /></WalletField>
    </WalletFormDialog>{picture.dialog}</>;
}
