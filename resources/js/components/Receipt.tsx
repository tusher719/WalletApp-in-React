import { shrinkImage } from '@/lib/shrink-image';
import { notify } from '@/utils/toast';
import { Camera, LoaderCircle, ReceiptText, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import '../../css/receipt.css';

/** A new photo, null to take the old one away, undefined to leave it as it is. */
export type ReceiptChange = File | null | undefined;

/** What a form sends for it. */
export const receiptData = (photo: ReceiptChange) => (photo ? { receipt: photo } : photo === null ? { remove_receipt: true } : {});

/** A small picture of the bill that opens the whole one. */
export function ReceiptPhoto({ url, title }: { url: string; title: string }) {
    const [open, setOpen] = useState(false);
    return <>
        <button type="button" className="receipt-photo" aria-label={`Open the bill of ${title}`} title="Open the bill" onClick={() => setOpen(true)}><img src={url} alt="" loading="lazy" /></button>
        {open && <Viewer url={url} title={title} onClose={() => setOpen(false)} />}
    </>;
}

/** The browser's own dialog, because it can open on top of any other dialog. */
function Viewer({ url, title, onClose }: { url: string; title: string; onClose: () => void }) {
    const dialog = useRef<HTMLDialogElement>(null);
    const close = useRef(onClose);
    close.current = onClose;
    useEffect(() => {
        const element = dialog.current;
        element?.showModal();
        // Before the dialog below hears it, or Escape would close both.
        const escape = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            event.stopImmediatePropagation();
            close.current();
        };
        window.addEventListener('keydown', escape, true);
        return () => { window.removeEventListener('keydown', escape, true); element?.close(); };
    }, []);

    return <dialog ref={dialog} className="receipt-viewer" aria-label={`The bill of ${title}`} onCancel={(event) => { event.preventDefault(); onClose(); }}
        onClick={(event) => { event.stopPropagation(); onClose(); }}>
        <button type="button" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
        <img src={url} alt={`The bill of ${title}`} onClick={(event) => event.stopPropagation()} />
    </dialog>;
}

/** Shows in a list that there is a photo. */
export const ReceiptMark = () => <ReceiptText className="receipt-mark" role="img" aria-label="With a photo of the bill" />;

/** Takes or chooses a photo. `saved` is the one that is kept already. */
export function ReceiptField({ saved, photo, title, onChange }: { saved?: string | null; photo: ReceiptChange; title: string; onChange: (photo: ReceiptChange) => void }) {
    const input = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);
    const [preview, setPreview] = useState<string>();
    useEffect(() => {
        if (!photo) return;
        const url = URL.createObjectURL(photo);
        setPreview(url);
        return () => { URL.revokeObjectURL(url); setPreview(undefined); };
    }, [photo]);

    const choose = async (file?: File) => {
        if (!file) return;
        setBusy(true);
        try {
            onChange(await shrinkImage(file));
        } catch {
            notify.error('This file can\'t be used', 'Choose a photo: JPG, PNG or WebP.');
        } finally {
            setBusy(false);
        }
    };
    const shown = photo === undefined ? saved : preview;

    return <div className="receipt-field">
        {/* Without `capture` a phone offers both the camera and the pictures it has. */}
        <input ref={input} type="file" accept="image/jpeg,image/png,image/webp" hidden onChange={(event) => { void choose(event.target.files?.[0]); event.target.value = ''; }} />
        {shown ? <>
            <ReceiptPhoto url={shown} title={title} />
            <button type="button" disabled={busy} onClick={() => input.current?.click()}>{busy ? 'Loading…' : 'Change'}</button>
            <button type="button" disabled={busy} onClick={() => onChange(saved ? null : undefined)}>Remove</button>
        </> : <button type="button" className="receipt-add" disabled={busy} onClick={() => input.current?.click()}>
            {busy ? <LoaderCircle className="animate-spin" aria-hidden="true" /> : <Camera aria-hidden="true" />}{busy ? 'Loading…' : 'Add a photo of the bill'}
        </button>}
    </div>;
}
