import ImageCropDialog, { type Area } from '@/components/ImageCropDialog';
import { notify } from '@/utils/toast';
import { router } from '@inertiajs/react';
import { useState, type ChangeEvent, type ReactNode } from 'react';

export const IMAGE_TYPES = 'image/jpeg,image/png,image/webp';
const KINDS = {
    photo: { label: 'Photo', width: 512, height: 512, round: true },
    cover: { label: 'Cover', width: 1600, height: 400, round: false },
};

export interface ImageUpload {
    busy: boolean;
    choose: (file?: File) => Promise<void>;
    fromInput: (event: ChangeEvent<HTMLInputElement>) => void;
    remove: () => void;
    /** Render this outside any <label>. */
    dialog: ReactNode;
}

/** The chosen part of the picture, made small enough to upload quickly. */
async function cut(file: File, area: Area, width: number, height: number): Promise<File> {
    const image = await createImageBitmap(file);
    const scale = Math.min(1, width / area.width);
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(area.width * scale));
    canvas.height = Math.max(1, Math.round((canvas.width * height) / width));
    const context = canvas.getContext('2d')!;
    context.fillStyle = '#fff'; // JPEG has no transparency
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, area.x, area.y, area.width, area.height, 0, 0, canvas.width, canvas.height);
    image.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.9));
    if (!blob) throw new Error('The picture could not be converted');
    return new File([blob], 'picture.jpg', { type: 'image/jpeg' });
}

/** Choosing a picture opens the crop dialog; the chosen part is then saved at once as the user's own, or handed to `onFile`. */
export function useImageUpload(kind: keyof typeof KINDS, onFile?: (file: File) => void): ImageUpload {
    const { label, width, height, round } = KINDS[kind];
    const [busy, setBusy] = useState(false);
    const [source, setSource] = useState<{ file: File; url: string }>();

    const close = () => {
        if (source) URL.revokeObjectURL(source.url);
        setSource(undefined);
    };

    const choose = async (file?: File) => {
        if (!file || busy) return;
        try {
            const image = await createImageBitmap(file);
            const small = image.width < 50 || image.height < 50;
            image.close();
            if (small) {
                notify.error('This picture is too small. Choose a larger one.');
                return;
            }
            setSource({ file, url: URL.createObjectURL(file) });
        } catch {
            notify.error('This file could not be opened as a picture. Choose a JPG, PNG or WebP.');
        }
    };

    const save = async (area: Area) => {
        if (!source) return;
        setBusy(true);
        let image: File;
        try {
            image = await cut(source.file, area, width, height);
        } catch {
            setBusy(false);
            notify.error('The picture could not be saved. Please try again.');
            return;
        }
        if (onFile) {
            setBusy(false);
            close();
            onFile(image);
            return;
        }
        router.post(route('profile.image.update', kind), { image }, {
            forceFormData: true,
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                close();
                notify.success(`${label} updated`);
            },
            onError: (errors) => notify.error(errors.image ?? 'The picture could not be saved.'),
            onFinish: () => setBusy(false),
        });
    };

    const remove = () => {
        setBusy(true);
        router.delete(route('profile.image.destroy', kind), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => notify.success(`${label} removed`),
            onFinish: () => setBusy(false),
        });
    };

    return {
        busy,
        choose,
        remove,
        fromInput: (event) => {
            choose(event.target.files?.[0]);
            event.target.value = ''; // lets the same file be chosen again
        },
        dialog: source && <ImageCropDialog url={source.url} title={`Adjust ${label.toLowerCase()}`} aspect={width / height} round={round} busy={busy} onSave={save} onClose={close} />,
    };
}
