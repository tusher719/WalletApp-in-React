import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { LoaderCircle, ZoomIn, ZoomOut } from 'lucide-react';
import { useState } from 'react';
import Cropper, { type Area } from 'react-easy-crop';
import '../../css/settings.css';

export type { Area };

export default function ImageCropDialog({ url, title, aspect, round, busy, onSave, onClose }: {
    url: string; title: string; aspect: number; round: boolean; busy: boolean; onSave: (area: Area) => void; onClose: () => void;
}) {
    const [crop, setCrop] = useState({ x: 0, y: 0 });
    const [zoom, setZoom] = useState(1);
    const [area, setArea] = useState<Area>();

    return (
        <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
            <DialogContent className="settings-dialog" onInteractOutside={(event) => event.preventDefault()}>
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription>Drag the picture to move it. Scroll, pinch or use the slider to zoom.</DialogDescription>
                <div className="crop-area" data-wide={aspect > 1 || undefined}>
                    <Cropper image={url} crop={crop} zoom={zoom} aspect={aspect} maxZoom={4} cropShape={round ? 'round' : 'rect'} showGrid={!round}
                        onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={(_, pixels) => setArea(pixels)} />
                </div>
                <label className="crop-zoom">
                    <ZoomOut aria-hidden="true" />
                    <input type="range" min={1} max={4} step={0.05} value={zoom} onChange={(event) => setZoom(Number(event.target.value))} aria-label="Zoom" />
                    <ZoomIn aria-hidden="true" />
                </label>
                <footer>
                    <button type="button" className="settings-button" onClick={onClose} disabled={busy}>Cancel</button>
                    <button type="button" className="settings-button" data-primary onClick={() => area && onSave(area)} disabled={busy || !area}>
                        {busy && <LoaderCircle className="animate-spin" aria-hidden="true" />}
                        Save
                    </button>
                </footer>
            </DialogContent>
        </Dialog>
    );
}
