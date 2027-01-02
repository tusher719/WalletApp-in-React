import { IMAGE_TYPES, useImageUpload } from '@/hooks/use-image-upload';
import { notify } from '@/utils/toast';
import { Shuffle, Trash2, Undo2, Upload, UserRound, WandSparkles } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import { LOOKS, draw, toFile, type Look } from './pictures';
import type { FriendInfo } from './split';

const COUNT = 12;

/** A drawing or photo that is saved with the form, or `'none'` to take the picture away. */
type Choice = { url: string; file?: File } | 'none' | null;

export interface Picture {
    choice: Choice;
    choose: (choice: Choice) => void;
    /** What the friend looks like once the form is saved. */
    shown: string | null;
    /** In words, what `shown` is. */
    state: string;
    saved: boolean;
    fromInput: (event: React.ChangeEvent<HTMLInputElement>) => void;
    /** What to send with the form. */
    fields: () => Promise<{ image?: File; made?: 1; remove_photo?: 1 }>;
    /** Render this outside the form. */
    dialog: ReactNode;
}

/** The picture of a friend in a form: nothing is saved before the form is. */
export function usePicture(friend?: FriendInfo): Picture {
    const [choice, choose] = useState<Choice>(null);
    const upload = useImageUpload('photo', (file) => {
        // An address that stays good while the form is open, without cleaning up after it.
        const reader = new FileReader();
        reader.onload = () => choose({ url: String(reader.result), file });
        reader.readAsDataURL(file);
    });
    const photo = friend?.photo ?? null;
    return {
        choice,
        choose,
        shown: choice === 'none' ? null : (choice?.url ?? photo),
        state: choice === 'none' ? 'Removed when you save' : choice ? `${choice.file ? 'Your photo' : 'A drawing'}, not saved yet` : photo ? (friend?.photo_made ? 'A drawing' : 'Your photo') : 'No picture yet',
        saved: photo !== null,
        fromInput: upload.fromInput,
        fields: async () => choice === 'none' ? { remove_photo: 1 } : !choice ? {} : choice.file ? { image: choice.file } : { image: await toFile(choice.url), made: 1 },
        dialog: upload.dialog,
    };
}

function Drawings({ seed, picture }: { seed: string; picture: Picture }) {
    const [look, setLook] = useState<Look>('color');
    const [round, setRound] = useState(0);
    const [pictures, setPictures] = useState<string[]>([]);

    useEffect(() => {
        let current = true;
        draw(look, Array.from({ length: COUNT }, (_, index) => `${seed}-${round * COUNT + index}`))
            .then((next) => { if (current) setPictures(next); })
            .catch(() => notify.error('The pictures could not be loaded', 'Check your internet and try again.'));
        return () => { current = false; };
    }, [look, round, seed]);

    const { choice } = picture;
    const chosen = choice && choice !== 'none' ? choice.url : null;
    return <>
        <div className="split-looks" role="group" aria-label="Style">{LOOKS.map(({ key, label }) => <button key={key} type="button" aria-pressed={key === look} onClick={() => setLook(key)}>{label}</button>)}</div>
        <div className="split-drawings" role="group" aria-label="Drawings">{Array.from({ length: COUNT }, (_, index) => <button key={index} type="button" aria-pressed={!!pictures[index] && pictures[index] === chosen} aria-label={`Drawing ${index + 1}`} disabled={!pictures.length} onClick={() => picture.choose({ url: pictures[index] })}>{pictures[index] && <img src={pictures[index]} alt="" />}</button>)}</div>
        <button type="button" className="split-shuffle" onClick={() => setRound(round + 1)}><Shuffle aria-hidden="true" />Show others</button>
    </>;
}

/** Shows the picture, and lets the user upload a photo or choose a drawing. With `open` the drawings are there from the start. */
export default function PictureField({ seed, picture, open = false }: { seed: string; picture: Picture; open?: boolean }) {
    const [drawings, setDrawings] = useState(open);
    const { choice, choose, shown, state, saved } = picture;
    return <>
        <div className="split-photo">
            <i aria-hidden="true">{shown ? <img src={shown} alt="" /> : <UserRound />}</i>
            <div>
                <p>Picture<small aria-live="polite">{state}</small></p>
                <div>
                    <label className="wallet-form-secondary split-upload"><Upload aria-hidden="true" />Upload photo<input type="file" className="sr-only" accept={IMAGE_TYPES} onChange={picture.fromInput} /></label>
                    {!open && <button type="button" className="wallet-form-secondary" aria-expanded={drawings} onClick={() => setDrawings(!drawings)}><WandSparkles aria-hidden="true" />{drawings ? 'Hide drawings' : 'Drawings'}</button>}
                    {choice ? <button type="button" className="wallet-form-secondary" onClick={() => choose(null)}><Undo2 aria-hidden="true" />Undo</button>
                        : saved && <button type="button" className="wallet-form-secondary" onClick={() => choose('none')}><Trash2 aria-hidden="true" />Remove</button>}
                </div>
            </div>
        </div>
        {drawings && <Drawings seed={seed} picture={picture} />}
    </>;
}
