/** Long enough to read a bill, and a fraction of what a phone camera makes. */
const LONGEST = 2000;

/** Makes a photo smaller before it is sent. This also leaves out the place where it was taken. Fails when the file is not a picture. */
export async function shrinkImage(file: File): Promise<File> {
    const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
    const scale = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(picture.width * scale));
    canvas.height = Math.max(1, Math.round(picture.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('No canvas');
    // A JPEG has no transparent parts; they would turn black.
    context.fillStyle = '#fff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(picture, 0, 0, canvas.width, canvas.height);
    picture.close();
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.82));
    if (!blob) throw new Error('No picture');
    return new File([blob], 'bill.jpg', { type: 'image/jpeg' });
}
