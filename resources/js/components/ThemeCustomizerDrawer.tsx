import React, { useState } from 'react';
import { Drawer, Button, Badge } from '@mantine/core';
import {
    Sun,
    Moon,
    Monitor,
    Palette,
    Sliders,
    Sparkles,
    RotateCcw,
    Check,
    Columns,
    Rows,
    Zap,
    ZapOff,
    Paintbrush,
    Layers,
    Eye,
} from 'lucide-react';
import {
    useAppearance,
    ACCENT_COLORS,
    Appearance,
    AnimationMode,
    LayoutMode,
    RadiusMode,
} from '@/hooks/use-appearance';

interface ThemeCustomizerDrawerProps {
    opened: boolean;
    onClose: () => void;
}

export default function ThemeCustomizerDrawer({ opened, onClose }: ThemeCustomizerDrawerProps) {
    const {
        appearance,
        actualTheme,
        updateAppearance,
        accentColor,
        customHex,
        activePrimaryHex,
        updateAccentColor,
        updateCustomHex,
        animations,
        updateAnimations,
        layoutMode,
        updateLayoutMode,
        radiusMode,
        updateRadiusMode,
        glassEffect,
        updateGlassEffect,
        stickyHeader,
        updateStickyHeader,
        resetDefaults,
    } = useAppearance();

    const [hexInput, setHexInput] = useState(customHex || '#10b981');

    const handleHexChange = (val: string) => {
        setHexInput(val);
        if (/^#[0-9A-Fa-f]{6}$/.test(val)) {
            updateCustomHex(val);
        }
    };

    const isCustomActive = accentColor === 'custom' || accentColor.startsWith('#');

    return (
        <Drawer
            opened={opened}
            onClose={onClose}
            position="right"
            size="md"
            title={
                <div className="flex items-center gap-3">
                    <div
                        className="flex h-9 w-9 items-center justify-center rounded-xl shadow-xs text-white"
                        style={{ backgroundColor: activePrimaryHex }}
                    >
                        <Sliders className="h-4 w-4" />
                    </div>
                    <div>
                        <h3 className="text-base font-bold text-neutral-900 dark:text-white flex items-center gap-2">
                            Workspace Studio
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                        </h3>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Custom theme, animations & layouts
                        </p>
                    </div>
                </div>
            }
            overlayProps={{ backgroundOpacity: 0.45, blur: 4 }}
            padding="lg"
            radius="md"
        >
            <div className="flex flex-col gap-6 py-1 pb-8">
                {/* 1. Theme Mode (Custom Theme) */}
                <div>
                    <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Sparkles className="h-3.5 w-3.5 text-amber-500" />
                            Theme Mode
                        </span>
                        <Badge size="xs" variant="light" color="gray" className="capitalize">
                            {actualTheme} Active
                        </Badge>
                    </div>

                    <div className="grid grid-cols-3 gap-2.5">
                        {[
                            { id: 'light' as Appearance, label: 'Light', icon: Sun, desc: 'Clean & Bright' },
                            { id: 'dark' as Appearance, label: 'Dark', icon: Moon, desc: 'OLED / Low Light' },
                            { id: 'system' as Appearance, label: 'System', icon: Monitor, desc: 'Match OS' },
                        ].map((item) => {
                            const Icon = item.icon;
                            const isSelected = appearance === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => updateAppearance(item.id)}
                                    className={`relative flex flex-col items-center justify-center gap-1.5 rounded-xl border p-3 transition-all cursor-pointer ${
                                        isSelected
                                            ? 'border-emerald-500 bg-emerald-50/70 shadow-sm dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                                            : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700'
                                    }`}
                                >
                                    {isSelected && (
                                        <div className="absolute top-1.5 right-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-emerald-600 text-white">
                                            <Check className="h-2 w-2" />
                                        </div>
                                    )}
                                    <Icon
                                        className={`h-5 w-5 ${
                                            isSelected
                                                ? 'text-emerald-600 dark:text-emerald-400'
                                                : 'text-neutral-500 dark:text-neutral-400'
                                        }`}
                                    />
                                    <span
                                        className={`text-xs font-bold ${
                                            isSelected
                                                ? 'text-emerald-700 dark:text-emerald-300'
                                                : 'text-neutral-800 dark:text-neutral-200'
                                        }`}
                                    >
                                        {item.label}
                                    </span>
                                    <span className="text-[10px] text-neutral-400">{item.desc}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 2. Layout Orientation (Horizontal - Vertical) */}
                <div>
                    <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Columns className="h-3.5 w-3.5 text-blue-500" />
                            Layout Orientation
                        </span>
                        <span className="text-[11px] font-semibold text-neutral-500 capitalize">
                            {layoutMode} Layout
                        </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2.5">
                        <button
                            type="button"
                            onClick={() => updateLayoutMode('vertical')}
                            className={`group relative flex flex-col gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                layoutMode === 'vertical'
                                    ? 'border-blue-500 bg-blue-50/70 shadow-sm dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500'
                                    : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                            }`}
                        >
                            {layoutMode === 'vertical' && (
                                <div className="absolute top-2 right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-600 text-white">
                                    <Check className="h-2 w-2" />
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <Columns className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-xs font-bold text-neutral-900 dark:text-white">Vertical Sidebar</span>
                            </div>
                            {/* Mini Wireframe */}
                            <div className="h-10 w-full rounded-md border border-neutral-200 bg-neutral-100 p-1 flex gap-1 dark:border-neutral-700 dark:bg-neutral-800">
                                <div className="w-1/4 h-full rounded-xs bg-blue-500/70" />
                                <div className="flex-1 flex flex-col gap-1">
                                    <div className="h-2 w-full rounded-xs bg-neutral-300 dark:bg-neutral-600" />
                                    <div className="flex-1 rounded-xs bg-neutral-200 dark:bg-neutral-700" />
                                </div>
                            </div>
                            <span className="text-[10px] text-neutral-500">Standard left navigation bar</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => updateLayoutMode('horizontal')}
                            className={`group relative flex flex-col gap-2 rounded-xl border p-3 text-left transition-all cursor-pointer ${
                                layoutMode === 'horizontal'
                                    ? 'border-blue-500 bg-blue-50/70 shadow-sm dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500'
                                    : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                            }`}
                        >
                            {layoutMode === 'horizontal' && (
                                <div className="absolute top-2 right-2 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-blue-600 text-white">
                                    <Check className="h-2 w-2" />
                                </div>
                            )}
                            <div className="flex items-center gap-2">
                                <Rows className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                                <span className="text-xs font-bold text-neutral-900 dark:text-white">Horizontal Topbar</span>
                            </div>
                            {/* Mini Wireframe */}
                            <div className="h-10 w-full rounded-md border border-neutral-200 bg-neutral-100 p-1 flex flex-col gap-1 dark:border-neutral-700 dark:bg-neutral-800">
                                <div className="h-2.5 w-full rounded-xs bg-blue-500/70" />
                                <div className="flex-1 rounded-xs bg-neutral-200 dark:bg-neutral-700" />
                            </div>
                            <span className="text-[10px] text-neutral-500">Full-width top navigation bar</span>
                        </button>
                    </div>
                </div>

                {/* 3. Custom Colors & Primary Palettes */}
                <div>
                    <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Palette className="h-3.5 w-3.5 text-purple-500" />
                            Custom Colors & Accent
                        </span>
                        <div className="flex items-center gap-1.5">
                            <span
                                className="h-3 w-3 rounded-full border border-white shadow-xs"
                                style={{ backgroundColor: activePrimaryHex }}
                            />
                            <span className="text-[11px] font-mono font-medium text-neutral-500 uppercase">
                                {activePrimaryHex}
                            </span>
                        </div>
                    </div>

                    {/* Curated Presets */}
                    <div className="grid grid-cols-4 gap-2 mb-3">
                        {ACCENT_COLORS.map((color) => {
                            const isSelected = accentColor === color.id;
                            const previewHex = actualTheme === 'dark' ? color.dark : color.light;
                            return (
                                <button
                                    key={color.id}
                                    type="button"
                                    onClick={() => updateAccentColor(color.id, previewHex)}
                                    className={`relative flex flex-col items-center justify-center gap-1.5 rounded-xl border p-2 transition-all cursor-pointer ${
                                        isSelected
                                            ? 'border-neutral-900 bg-neutral-100 dark:border-white dark:bg-neutral-800 ring-2'
                                            : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                    }`}
                                    style={isSelected ? { borderColor: previewHex } : {}}
                                >
                                    <span
                                        className="h-5 w-5 rounded-full shadow-xs flex items-center justify-center text-white"
                                        style={{ backgroundColor: previewHex }}
                                    >
                                        {isSelected && <Check className="h-3 w-3" />}
                                    </span>
                                    <span className="text-[10px] font-semibold text-neutral-700 dark:text-neutral-300 truncate w-full text-center">
                                        {color.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Custom Hex Color Picker */}
                    <div className="flex items-center gap-2 rounded-xl border border-neutral-200 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="relative flex items-center justify-center">
                            <input
                                type="color"
                                value={activePrimaryHex}
                                onChange={(e) => {
                                    handleHexChange(e.target.value);
                                    updateCustomHex(e.target.value);
                                }}
                                className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                                title="Click to pick custom color"
                            />
                        </div>
                        <div className="flex-1">
                            <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                Custom Color (Hex)
                            </label>
                            <input
                                type="text"
                                value={hexInput}
                                onChange={(e) => handleHexChange(e.target.value)}
                                placeholder="#10b981"
                                maxLength={7}
                                className="w-full font-mono text-xs font-semibold bg-transparent text-neutral-900 dark:text-neutral-100 border-none outline-none focus:ring-0 p-0"
                            />
                        </div>
                        <Button
                            size="compact-xs"
                            variant={isCustomActive ? 'filled' : 'subtle'}
                            color="gray"
                            onClick={() => updateCustomHex(hexInput)}
                            className="text-xs"
                        >
                            Apply
                        </Button>
                    </div>
                </div>

                {/* 4. Motion & Animations (Custom Animation) */}
                <div>
                    <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Zap className="h-3.5 w-3.5 text-emerald-500" />
                            Custom Animation
                        </span>
                        <span className="text-[11px] font-semibold text-neutral-500 capitalize">
                            {animations}
                        </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                        {[
                            { id: 'smooth' as AnimationMode, label: 'Smooth', icon: Zap, desc: 'Fluid spring (300ms)' },
                            { id: 'fast' as AnimationMode, label: 'Fast', icon: Sparkles, desc: 'Snappy (100ms)' },
                            { id: 'reduced' as AnimationMode, label: 'None', icon: ZapOff, desc: 'Zero motion' },
                        ].map((item) => {
                            const Icon = item.icon;
                            const isSelected = animations === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => updateAnimations(item.id)}
                                    className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border p-2.5 transition-all cursor-pointer ${
                                        isSelected
                                            ? 'border-emerald-500 bg-emerald-50/70 shadow-sm dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                                            : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                    }`}
                                >
                                    {isSelected && (
                                        <div className="absolute top-1.5 right-1.5 flex h-3 w-3 items-center justify-center rounded-full bg-emerald-600 text-white">
                                            <Check className="h-1.5 w-1.5" />
                                        </div>
                                    )}
                                    <Icon
                                        className={`h-4 w-4 ${
                                            isSelected ? 'text-emerald-600 dark:text-emerald-400' : 'text-neutral-400'
                                        }`}
                                    />
                                    <span
                                        className={`text-xs font-bold ${
                                            isSelected ? 'text-emerald-700 dark:text-emerald-300' : 'text-neutral-800 dark:text-neutral-200'
                                        }`}
                                    >
                                        {item.label}
                                    </span>
                                    <span className="text-[9px] text-neutral-400 text-center leading-tight">
                                        {item.desc}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 5. Surface & Radius Settings */}
                <div>
                    <div className="mb-2.5 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Layers className="h-3.5 w-3.5 text-indigo-500" />
                            Corner Radius & Effects
                        </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2 mb-3">
                        {[
                            { id: 'sharp' as RadiusMode, label: 'Sharp', radiusClass: 'rounded-xs' },
                            { id: 'modern' as RadiusMode, label: 'Modern', radiusClass: 'rounded-lg' },
                            { id: 'pill' as RadiusMode, label: 'Pill', radiusClass: 'rounded-full' },
                        ].map((item) => {
                            const isSelected = radiusMode === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => updateRadiusMode(item.id)}
                                    className={`flex items-center justify-center gap-2 rounded-xl border p-2.5 transition-all cursor-pointer ${
                                        isSelected
                                            ? 'border-indigo-500 bg-indigo-50/70 shadow-sm dark:border-indigo-500 dark:bg-indigo-950/40 ring-1 ring-indigo-500 text-indigo-700 dark:text-indigo-300 font-bold'
                                            : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 text-neutral-700 dark:text-neutral-300'
                                    }`}
                                >
                                    <div
                                        className={`h-4 w-4 border-2 border-current ${item.radiusClass}`}
                                    />
                                    <span className="text-xs">{item.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Toggles */}
                    <div className="flex flex-col gap-2 rounded-xl border border-neutral-200 bg-neutral-50/60 p-2.5 dark:border-neutral-800 dark:bg-neutral-900/60">
                        <div className="flex items-center justify-between">
                            <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                                Glassmorphism Blur
                            </span>
                            <input
                                type="checkbox"
                                checked={glassEffect}
                                onChange={(e) => updateGlassEffect(e.target.checked)}
                                className="h-4 w-4 rounded-sm text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                            />
                        </div>
                        <div className="flex items-center justify-between border-t border-neutral-200/60 pt-2 dark:border-neutral-800/60">
                            <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200">
                                Sticky Navigation Bar
                            </span>
                            <input
                                type="checkbox"
                                checked={stickyHeader}
                                onChange={(e) => updateStickyHeader(e.target.checked)}
                                className="h-4 w-4 rounded-sm text-emerald-600 focus:ring-emerald-500 cursor-pointer"
                            />
                        </div>
                    </div>
                </div>

                {/* 6. Live Interactive Preview Card */}
                <div>
                    <div className="mb-2 flex items-center justify-between">
                        <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-neutral-600 dark:text-neutral-300">
                            <Eye className="h-3.5 w-3.5 text-neutral-500" />
                            Live Preview
                        </span>
                    </div>

                    <div className="rounded-xl border border-neutral-200 bg-white p-3.5 shadow-xs dark:border-neutral-800 dark:bg-neutral-900">
                        <div className="flex items-center justify-between mb-3">
                            <div className="flex items-center gap-2">
                                <span
                                    className="h-2.5 w-2.5 rounded-full"
                                    style={{ backgroundColor: activePrimaryHex }}
                                />
                                <span className="text-xs font-semibold text-neutral-900 dark:text-white">
                                    Sample Account Card
                                </span>
                            </div>
                            <span
                                className="rounded-full px-2 py-0.5 text-[10px] font-bold"
                                style={{
                                    backgroundColor: `${activePrimaryHex}20`,
                                    color: activePrimaryHex,
                                }}
                            >
                                Active
                            </span>
                        </div>
                        <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-neutral-900 dark:text-white">
                                $24,580.00
                            </span>
                            <button
                                type="button"
                                className="rounded-lg px-3 py-1.5 text-xs font-bold text-white shadow-xs transition-transform active:scale-95"
                                style={{ backgroundColor: activePrimaryHex }}
                            >
                                Action Button
                            </button>
                        </div>
                    </div>
                </div>

                {/* Footer Buttons */}
                <div className="mt-2 flex items-center justify-between border-t border-neutral-200 pt-4 dark:border-neutral-800">
                    <Button
                        variant="subtle"
                        color="gray"
                        size="xs"
                        leftSection={<RotateCcw className="h-3.5 w-3.5" />}
                        onClick={resetDefaults}
                        className="cursor-pointer"
                    >
                        Reset Defaults
                    </Button>

                    <Button
                        variant="filled"
                        size="xs"
                        onClick={onClose}
                        style={{ backgroundColor: activePrimaryHex }}
                        className="cursor-pointer text-white font-bold"
                    >
                        Done & Close
                    </Button>
                </div>
            </div>
        </Drawer>
    );
}
