import Segmented from '@/components/ui/segmented';
import { ACCENT_COLORS, type AppearanceSettings, normalizeHex, useAppearance } from '@/hooks/use-appearance';
import { Check, Pipette } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useId, useState } from 'react';
import '../../css/appearance.css';

interface Choice<T extends string> {
    value: T;
    label: string;
    preview: ReactNode;
}

const themes: Choice<AppearanceSettings['appearance']>[] = [
    { value: 'light', label: 'Light', preview: <ThemePreview sides={['light']} /> },
    { value: 'dark', label: 'Dark', preview: <ThemePreview sides={['dark']} /> },
    { value: 'system', label: 'System', preview: <ThemePreview sides={['light', 'dark']} /> },
];

const layouts: Choice<AppearanceSettings['layoutMode']>[] = [
    { value: 'vertical', label: 'Sidebar', preview: <LayoutPreview mode="vertical" /> },
    { value: 'horizontal', label: 'Top bar', preview: <LayoutPreview mode="horizontal" /> },
];

const textSizes: Choice<AppearanceSettings['textSize']>[] = [
    { value: 'small', label: 'Small', preview: <span className="look-letters" data-size="small">Aa</span> },
    { value: 'default', label: 'Default', preview: <span className="look-letters" data-size="default">Aa</span> },
    { value: 'large', label: 'Large', preview: <span className="look-letters" data-size="large">Aa</span> },
];

const densities: Choice<AppearanceSettings['density']>[] = [
    { value: 'comfortable', label: 'Comfortable', preview: <Rows count={3} /> },
    { value: 'compact', label: 'Compact', preview: <Rows count={5} /> },
];

const pageWidths: Choice<AppearanceSettings['pageWidth']>[] = [
    { value: 'full', label: 'Full width', preview: <span className="look-width" data-width="full" /> },
    { value: 'centered', label: 'Centered', preview: <span className="look-width" data-width="centered" /> },
];

const corners: Choice<AppearanceSettings['radiusMode']>[] = [
    { value: 'sharp', label: 'Sharp', preview: <span className="look-corner" data-corner="sharp" /> },
    { value: 'modern', label: 'Rounded', preview: <span className="look-corner" data-corner="modern" /> },
    { value: 'pill', label: 'Extra round', preview: <span className="look-corner" data-corner="pill" /> },
];

const motions: { value: AppearanceSettings['animations']; label: string }[] = [
    { value: 'smooth', label: 'Normal' },
    { value: 'fast', label: 'Fast' },
    { value: 'reduced', label: 'Off' },
];

function ThemePreview({ sides }: { sides: ('light' | 'dark')[] }) {
    return (
        <span className="look-theme">
            {sides.map((side) => (
                <span key={side} data-side={side}>
                    <i />
                    <i />
                    <i />
                </span>
            ))}
        </span>
    );
}

function Rows({ count }: { count: number }) {
    return (
        <span className="look-rows" data-count={count}>
            {Array.from({ length: count }, (_, index) => (
                <i key={index} />
            ))}
        </span>
    );
}

function LayoutPreview({ mode }: { mode: 'vertical' | 'horizontal' }) {
    return (
        <span className="look-layout" data-mode={mode}>
            <i />
            <i />
        </span>
    );
}

function Choices<T extends string>({
    title,
    options,
    value,
    onChange,
}: {
    title: string;
    options: Choice<T>[];
    value: T;
    onChange: (value: T) => void;
}) {
    const name = useId();
    return (
        <fieldset className="look-group">
            <legend>{title}</legend>
            <div className="look-choices" style={{ '--columns': options.length } as CSSProperties}>
                {options.map((option) => (
                    <label key={option.value} className="look-choice">
                        <input type="radio" name={name} checked={value === option.value} onChange={() => onChange(option.value)} />
                        <span className="look-preview">{option.preview}</span>
                        <span>{option.label}</span>
                    </label>
                ))}
            </div>
        </fieldset>
    );
}

function AccentPicker() {
    const { accentColor, customHex, activePrimaryHex, actualTheme, update } = useAppearance();
    const name = useId();
    const errorId = useId();
    const [text, setText] = useState(customHex);
    const isCustom = !ACCENT_COLORS.some((color) => color.id === accentColor);
    const isInvalid = normalizeHex(text) === null;

    // Keep the field in step with the color picker, without rewriting what is being typed.
    useEffect(() => setText((typed) => (normalizeHex(typed) === customHex ? typed : customHex)), [customHex]);

    const setCustom = (hex: string) => update({ accentColor: 'custom', customHex: hex });

    return (
        <fieldset className="look-group">
            <legend>
                Accent color <span>{isCustom ? 'Custom' : ACCENT_COLORS.find((color) => color.id === accentColor)?.name}</span>
            </legend>
            <div className="look-swatches">
                {ACCENT_COLORS.map((color) => (
                    <label key={color.id} className="look-swatch" style={{ '--swatch': color[actualTheme] } as CSSProperties} title={color.name}>
                        <input
                            type="radio"
                            name={name}
                            aria-label={color.name}
                            checked={accentColor === color.id}
                            onChange={() => update({ accentColor: color.id })}
                        />
                        <Check size={16} strokeWidth={3} aria-hidden="true" />
                    </label>
                ))}
                <label className="look-swatch look-swatch-custom" style={{ '--swatch': customHex } as CSSProperties} title="Custom color">
                    <input type="radio" name={name} aria-label="Custom color" checked={isCustom} onChange={() => setCustom(customHex)} />
                    <Pipette size={15} aria-hidden="true" />
                </label>
            </div>

            {isCustom && (
                <div className="look-custom">
                    <input type="color" value={activePrimaryHex} onChange={(event) => setCustom(event.target.value)} aria-label="Pick a custom color" />
                    <input
                        type="text"
                        value={text}
                        maxLength={7}
                        spellCheck={false}
                        autoComplete="off"
                        aria-label="Custom color code"
                        aria-invalid={isInvalid}
                        aria-describedby={isInvalid ? errorId : undefined}
                        onChange={(event) => {
                            setText(event.target.value);
                            const hex = normalizeHex(event.target.value);
                            // A 3-digit code is also the start of a 6-digit one, so wait until the field is left.
                            if (hex && event.target.value.replace('#', '').length === 6) setCustom(hex);
                        }}
                        onBlur={() => {
                            const hex = normalizeHex(text);
                            if (hex) setCustom(hex);
                            setText(hex ?? customHex);
                        }}
                    />
                    {isInvalid && (
                        <small id={errorId} role="alert">
                            Use a code like #0f766e
                        </small>
                    )}
                </div>
            )}
        </fieldset>
    );
}

/** Every appearance control. Shared by the drawer and the Settings page, so both always match. */
export default function AppearanceOptions() {
    const { appearance, layoutMode, textSize, density, pageWidth, radiusMode, animations, stickyHeader, update } = useAppearance();

    return (
        <div className="look">
            <Choices title="Theme" options={themes} value={appearance} onChange={(value) => update({ appearance: value })} />
            <AccentPicker />
            <div className="look-section">
                <Choices title="Navigation" options={layouts} value={layoutMode} onChange={(value) => update({ layoutMode: value })} />
                <label className="look-toggle">
                    <span>
                        Keep the top bar visible
                        <small>It stays in place while you scroll</small>
                    </span>
                    <input type="checkbox" role="switch" checked={stickyHeader} onChange={(event) => update({ stickyHeader: event.target.checked })} />
                </label>
            </div>
            <Choices title="Text size" options={textSizes} value={textSize} onChange={(value) => update({ textSize: value })} />
            <Choices title="Spacing" options={densities} value={density} onChange={(value) => update({ density: value })} />
            {/* Only shown on screens wide enough for it to make a difference. */}
            <div className="look-wide-only">
                <Choices title="Page width" options={pageWidths} value={pageWidth} onChange={(value) => update({ pageWidth: value })} />
            </div>
            <Choices title="Corners" options={corners} value={radiusMode} onChange={(value) => update({ radiusMode: value })} />
            <fieldset className="look-group">
                <legend>Animation</legend>
                <Segmented wide label="Animation" options={motions} value={animations} onChange={(value) => update({ animations: value })} />
            </fieldset>
        </div>
    );
}
