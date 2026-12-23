import { IMAGE_TYPES, useImageUpload } from '@/hooks/use-image-upload';
import { type User } from '@/types';
import { ImageUp, LoaderCircle, Trash2 } from 'lucide-react';
import { useState } from 'react';

export default function ProfilePhoto({ user }: { user: User }) {
    const { busy, choose, fromInput, remove, dialog } = useImageUpload('photo');
    const [over, setOver] = useState(false);

    return (
        <section className="settings-card photo-card">
            <header className="settings-head">
                <h2>Profile photo</h2>
                {user.avatar && (
                    <button type="button" className="settings-button" data-danger onClick={remove} disabled={busy}>
                        <Trash2 aria-hidden="true" />
                        Remove
                    </button>
                )}
            </header>
            <label
                className="photo-drop"
                data-over={over || undefined}
                onDragOver={(event) => {
                    event.preventDefault();
                    setOver(true);
                }}
                onDragLeave={() => setOver(false)}
                onDrop={(event) => {
                    event.preventDefault();
                    setOver(false);
                    choose(event.dataTransfer.files[0]);
                }}
            >
                {user.avatar ? <img src={user.avatar} alt="" /> : <ImageUp aria-hidden="true" />}
                <span>
                    <strong>
                        {busy ? 'Saving…' : user.avatar ? 'Choose another picture' : 'Choose a picture'}
                        {busy && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                    </strong>
                    or drop it here. JPG, PNG or WebP.
                </span>
                <input type="file" accept={IMAGE_TYPES} disabled={busy} onChange={fromInput} />
            </label>
            {dialog}
        </section>
    );
}
