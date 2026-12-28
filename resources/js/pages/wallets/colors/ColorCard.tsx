import { textOn } from '@/hooks/use-appearance';
import { notify } from '@/utils/toast';
import { Copy, Pencil, Trash2 } from 'lucide-react';
import { colorName, type Color } from './types';

export default function ColorCard({ color, onEdit, onDelete }: { color: Color; onEdit: () => void; onDelete: () => void }) {
    const name = colorName(color);
    const code = color.color_code;
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            notify.success(`${code} copied`);
        } catch {
            notify.error('Could not copy it', `The code is ${code}.`);
        }
    };

    return <article className="color-card">
        <button type="button" className="color-swatch" onClick={copy} title="Copy code" aria-label={`Copy ${code}`}
            style={{ background: code, color: textOn(code) }}>
            <span>{code}</span><Copy aria-hidden="true" />
        </button>
        <div className="color-card-foot">
            <h2 title={name}>{name}</h2>
            <div className="col-item-actions">
                <button type="button" aria-label={`Edit ${name}`} title="Edit" onClick={onEdit}><Pencil aria-hidden="true" /></button>
                <button type="button" aria-label={`Delete ${name}`} title="Delete" data-danger onClick={onDelete}><Trash2 aria-hidden="true" /></button>
            </div>
        </div>
    </article>;
}
