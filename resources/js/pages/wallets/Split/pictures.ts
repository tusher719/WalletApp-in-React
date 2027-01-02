import { createAvatar, type Style } from '@dicebear/core';

/** The looks to choose from. Each one is loaded when it is first drawn, and drawn here: no name leaves the app. */
export const LOOKS = [
    { key: 'color', label: 'Colorful', load: () => import('@dicebear/avataaars') },
    { key: 'line', label: 'Sketch', load: () => import('@dicebear/lorelei') },
    { key: 'ink', label: 'Ink', load: () => import('@dicebear/notionists') },
    { key: 'bust', label: 'Portrait', load: () => import('@dicebear/open-peeps') },
] as const;

/** Friendly faces in natural colours. The looks can also cry or be angry. */
const FRIENDLY: Partial<Record<Look, object>> = {
    color: {
        eyes: ['default', 'happy', 'wink', 'squint', 'side'], mouth: ['default', 'smile', 'twinkle'], eyebrows: ['default', 'defaultNatural', 'flatNatural', 'raisedExcited', 'raisedExcitedNatural'],
        skinColor: ['ffdbb4', 'edb98a', 'd08b5b', 'ae5d29'], hairColor: ['2c1b18', '4a312c', '724133', 'a55728'],
    },
    bust: { face: ['smile', 'smileBig', 'smileLOL', 'smileTeethGap', 'calm', 'cute', 'cheeky', 'lovingGrin1', 'lovingGrin2', 'eatingHappy', 'awe'], maskProbability: 0 },
};

export type Look = (typeof LOOKS)[number]['key'];

/** Light, so that the dark lines of every look stand out. */
const BACKGROUNDS = ['b6e3f4', 'c0aede', 'ffd5dc', 'ffdfba', 'c1f0d5', 'fde68a', 'bfe9e4', 'd1d4f9'];

/** Pictures for these seeds, as addresses for an <img>. The same seed always gives the same picture. Without `beards` they suit anyone. */
export async function draw(look: Look, seeds: string[], beards = true): Promise<string[]> {
    const style = (await LOOKS.find(({ key }) => key === look)!.load()) as unknown as Style<object>;
    const options: object = { backgroundColor: BACKGROUNDS, facialHairProbability: beards ? 20 : 0, beardProbability: beards ? 15 : 0, ...FRIENDLY[look] };
    return seeds.map((seed) => createAvatar(style, { ...options, seed }).toDataUri());
}

/** A drawing as a picture file, like a photo that is chosen. */
export async function toFile(address: string): Promise<File> {
    const image = new Image();
    image.src = address;
    await image.decode();
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 320;
    canvas.getContext('2d')!.drawImage(image, 0, 0, 320, 320);
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!blob) throw new Error('The picture could not be made');
    return new File([blob], 'picture.png', { type: 'image/png' });
}
