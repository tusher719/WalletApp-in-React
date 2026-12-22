import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, X } from 'lucide-react';

type HSV = { h: number; s: number; v: number };
const palette = [
    '#26c6da', '#0097a7', '#0d47a1', '#1565c0', '#039be5', '#64b5f6', '#ff7800',
    '#ff9800', '#ffb300', '#c99700', '#8d6e63', '#6d4c41', '#d32f2f', '#ff1744',
    '#f44336', '#ec407a', '#ad1457', '#6a1b9a', '#ab47bc', '#ba68c8', '#00695c',
    '#00897b', '#4db6ac', '#2e7d32', '#43a047', '#64dd17', '#212121', '#607d8b',
];
const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n));

function hexToHsv(hex: string): HSV {
    const clean = /^#[\da-f]{6}$/i.test(hex) ? hex.slice(1) : 'a855f7';
    const [r, g, b] = [0, 2, 4].map(i => parseInt(clean.slice(i, i + 2), 16) / 255);
    const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
    let h = 0;
    if (d) {
        if (max === r) h = ((g - b) / d) % 6;
        else if (max === g) h = (b - r) / d + 2;
        else h = (r - g) / d + 4;
    }
    return { h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max };
}

function hsvToHex({ h, s, v }: HSV): string {
    const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
    const rgb = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x]
        : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
    return '#' + rgb.map(n => Math.round((n + m) * 255).toString(16).padStart(2, '0')).join('');
}

export default function WalletColorPicker({ value, onChange, error, recentColors = [] }: { value: string; onChange: (color: string) => void; error?: string; recentColors?: string[] }) {
    const [open, setOpen] = useState(false);
    const [hsv, setHsv] = useState<HSV>(() => hexToHsv(value));
    const [hexDraft, setHexDraft] = useState(value);
    const trigger = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const next = hsvToHex(hsv);
    useEffect(() => { setHexDraft(next); }, [next]);
    const close = () => { setOpen(false); trigger.current?.focus({ preventScroll: true }); };
    useEffect(() => {
        if (!open) return;
        panel.current?.focus({ preventScroll: true });
        const keydown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                event.stopImmediatePropagation();
                setOpen(false);
                trigger.current?.focus({ preventScroll: true });
            }
            if (event.key === 'Tab' && panel.current) {
                const items = Array.from(panel.current.querySelectorAll<HTMLElement>('button:not([disabled]), input:not([disabled]), [tabindex="0"]'));
                const first = items[0], last = items[items.length - 1];
                if (event.shiftKey && (document.activeElement === first || document.activeElement === panel.current)) {
                    event.preventDefault(); last?.focus();
                } else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
            }
        };
        document.addEventListener('keydown', keydown, true);
        return () => document.removeEventListener('keydown', keydown, true);
    }, [open]);
    const setHue = (event: React.PointerEvent<HTMLDivElement>) => {
        const rect = event.currentTarget.getBoundingClientRect();
        const x = event.clientX - rect.left - rect.width / 2;
        const y = event.clientY - rect.top - rect.height / 2;
        if (Math.hypot(x, y) < rect.width * .32) return;
        setHsv(current => ({ ...current, h: (Math.atan2(x, -y) * 180 / Math.PI + 360) % 360 }));
    };
    const angle = hsv.h * Math.PI / 180;
    return <div className="wallet-color-field">
        <label>Color</label>
        <button ref={trigger} type="button" className="wallet-color-trigger" aria-haspopup="dialog" aria-expanded={open}
            aria-label={`Choose color, current ${value}`} onClick={() => { setHsv(hexToHsv(value)); setHexDraft(value); setOpen(true); }}>
            <span className="wallet-color-swatch" style={{ background: value }} /><span>{value}</span><ChevronDown size={16} />
        </button>
        {error && <p className="wallet-form-error">{error}</p>}
        {open && createPortal(
            <div className="wallet-color-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) close(); }}>
                <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Choose a color" className="wallet-color-dialog">
                    <header><h2>Choose a color</h2><button type="button" aria-label="Close color picker" onClick={close}><X size={19} /></button></header>
                    <div className="wallet-color-content">
                        <div className="wallet-color-controls">
                            <div className="wallet-color-wheel" role="slider" tabIndex={0} aria-label="Hue" aria-valuemin={0} aria-valuemax={359} aria-valuenow={Math.round(hsv.h) % 360}
                                onKeyDown={event => {
                                    if (['ArrowLeft', 'ArrowDown', 'ArrowRight', 'ArrowUp'].includes(event.key)) {
                                        event.preventDefault();
                                        const step = event.key === 'ArrowLeft' || event.key === 'ArrowDown' ? -1 : 1;
                                        setHsv(current => ({ ...current, h: (current.h + step + 360) % 360 }));
                                    }
                                }}
                                onPointerDown={event => { event.currentTarget.setPointerCapture(event.pointerId); setHue(event); }}
                                onPointerMove={event => { if (event.buttons === 1) setHue(event); }}>
                                <div className="wallet-color-wheel-center" style={{ background: next }} />
                                <span className="wallet-color-wheel-handle" style={{ left: `${50 + Math.sin(angle) * 43}%`, top: `${50 - Math.cos(angle) * 43}%`, background: `hsl(${hsv.h} 100% 50%)` }} />
                            </div>
                            <label className="wallet-color-slider"><span>Saturation <small>{Math.round(hsv.s * 100)}%</small></span>
                                <input type="range" min="0" max="100" value={Math.round(hsv.s * 100)}
                                    style={{ background: `linear-gradient(to right, ${hsvToHex({ ...hsv, s: 0 })}, ${hsvToHex({ ...hsv, s: 1 })})` }}
                                    onChange={event => setHsv({ ...hsv, s: Number(event.target.value) / 100 })} />
                            </label>
                            <label className="wallet-color-slider"><span>Brightness <small>{Math.round(hsv.v * 100)}%</small></span>
                                <input type="range" min="0" max="100" value={Math.round(hsv.v * 100)}
                                    style={{ background: `linear-gradient(to right, #000, ${hsvToHex({ ...hsv, v: 1 })})` }}
                                    onChange={event => setHsv({ ...hsv, v: Number(event.target.value) / 100 })} />
                            </label>
                        </div>
                        <div className="wallet-color-palette">
                            <div className="wallet-color-palette-title">Palette</div>
                            <div className="wallet-color-palette-grid">{Array.from(new Set([...palette, ...recentColors.filter(c => /^#[\da-f]{6}$/i.test(c)).map(c => c.toLowerCase())])).map(color => <button key={color} type="button"
                                aria-label={color} aria-pressed={next === color} style={{ background: color }}
                                onClick={() => setHsv(hexToHsv(color))}>{next === color && <Check size={16} />}</button>)}</div>
                            <div className="wallet-color-comparison">
                                <div style={{ background: value }}><span>Current</span></div>
                                <div style={{ background: next }}><span>New</span></div>
                            </div>
                            <label className="wallet-color-hex">Hex
                                <input value={hexDraft} maxLength={7} onChange={event => {
                                    const hex = event.target.value;
                                    setHexDraft(hex);
                                    if (/^#[\da-f]{6}$/i.test(hex)) setHsv(hexToHsv(hex));
                                }} />
                            </label>
                        </div>
                    </div>
                    <footer><button type="button" className="wallet-color-cancel" onClick={close}>Cancel</button>
                        <button type="button" className="wallet-color-apply" onClick={() => { onChange(next); close(); }}>Apply</button></footer>
                </div>
            </div>, document.body)}
    </div>;
}
