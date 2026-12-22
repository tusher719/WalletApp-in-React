import React from 'react';
import { ColorInput } from '@mantine/core';

interface ColorPickerProps {
    value: string;
    onChange: (color: string) => void;
    recentColors?: string[];
    label?: string;
    description?: string;
    error?: string;
    placeholder?: string;
    required?: boolean;
    className?: string;
}

const DEFAULT_SWATCHES = [
    '#10b981', '#16a34a', '#059669', '#14b8a6', '#06b6d4',
    '#3b82f6', '#2563eb', '#6366f1', '#8b5cf6', '#a855f7',
    '#d946ef', '#ec4899', '#f43f5e', '#ef4444', '#dc2626',
    '#f97316', '#f59e0b', '#eab308', '#64748b', '#334155'
];

export default function ColorPicker({
    value = '#10b981',
    onChange,
    recentColors = [],
    label = 'Color',
    description,
    error,
    placeholder = 'Pick a color',
    required = false,
    className,
}: ColorPickerProps) {
    const swatches = React.useMemo(() => {
        const combined = [...recentColors.filter(Boolean), ...DEFAULT_SWATCHES];
        return Array.from(new Set(combined)).slice(0, 15);
    }, [recentColors]);

    return (
        <div className={className}>
            <ColorInput
                label={label}
                description={description}
                error={error}
                required={required}
                placeholder={placeholder}
                value={value || '#10b981'}
                onChange={(val) => onChange?.(val)}
                format="hex"
                swatches={swatches}
                swatchesPerRow={7}
                closeOnColorSwatchClick
                eyeDropperIcon
                size="sm"
                radius="md"
            />
        </div>
    );
}

export { ColorPicker };
