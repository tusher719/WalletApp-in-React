import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import HeadingSmall from '@/components/heading-small';
import { type BreadcrumbItem } from '@/types';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { useAppearance, ACCENT_COLORS, AnimationMode, LayoutMode } from '@/hooks/use-appearance';
import { Palette, Zap, ZapOff, Check, RotateCcw, Columns, Rows, Sparkles, Sliders } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';

const breadcrumbs: BreadcrumbItem[] = [
    {
        title: 'Appearance settings',
        href: '/settings/appearance',
    },
];

export default function Appearance() {
    const {
        actualTheme,
        accentColor,
        customHex,
        activePrimaryHex,
        updateAccentColor,
        updateCustomHex,
        animations,
        updateAnimations,
        layoutMode,
        updateLayoutMode,
        resetDefaults,
    } = useAppearance();

    const [hexInput, setHexInput] = useState(customHex || '#10b981');

    const handleHexApply = () => {
        if (/^#[0-9A-Fa-f]{6}$/.test(hexInput)) {
            updateCustomHex(hexInput);
        }
    };

    return (
        <AppLayout breadcrumbs={breadcrumbs}>
            <Head title="Appearance settings" />

            <SettingsLayout>
                <div className="space-y-8">
                    {/* Header with Quick Studio Trigger */}
                    <div className="flex items-center justify-between border-b border-neutral-200/80 pb-4 dark:border-neutral-800/80">
                        <div>
                            <h2 className="text-base font-bold text-neutral-900 dark:text-white">Workspace Studio</h2>
                            <p className="text-xs text-neutral-500">Customize theme, animations, layout & brand colors</p>
                        </div>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => window.dispatchEvent(new CustomEvent('wallet-open-customizer'))}
                            className="flex items-center gap-2 text-xs cursor-pointer"
                        >
                            <Sliders className="h-3.5 w-3.5" />
                            <span>Open Studio Panel</span>
                        </Button>
                    </div>

                    {/* Theme Mode */}
                    <div className="space-y-3">
                        <HeadingSmall
                            title="Color Theme"
                            description="Select how the interface looks for your current device"
                        />
                        <AppearanceTabs />
                    </div>

                    {/* Layout Orientation */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Columns className="h-4 w-4 text-blue-500" />
                            <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                Navigation Layout
                            </h4>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Choose between a classic vertical sidebar or a modern horizontal top navigation bar
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md">
                            <button
                                type="button"
                                onClick={() => updateLayoutMode('vertical')}
                                className={`flex items-center gap-3 rounded-xl border p-3.5 transition-all text-left cursor-pointer ${
                                    layoutMode === 'vertical'
                                        ? 'border-blue-500 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500'
                                        : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                }`}
                            >
                                <Columns className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                <div>
                                    <p className="text-xs font-bold text-neutral-900 dark:text-white">Vertical Sidebar</p>
                                    <p className="text-[10px] text-neutral-500">Standard collapsible left bar</p>
                                </div>
                                {layoutMode === 'vertical' && <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 ml-auto" />}
                            </button>

                            <button
                                type="button"
                                onClick={() => updateLayoutMode('horizontal')}
                                className={`flex items-center gap-3 rounded-xl border p-3.5 transition-all text-left cursor-pointer ${
                                    layoutMode === 'horizontal'
                                        ? 'border-blue-500 bg-blue-50/70 shadow-xs dark:border-blue-500 dark:bg-blue-950/40 ring-1 ring-blue-500'
                                        : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                }`}
                            >
                                <Rows className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                <div>
                                    <p className="text-xs font-bold text-neutral-900 dark:text-white">Horizontal Topbar</p>
                                    <p className="text-[10px] text-neutral-500">Full-width top navigation</p>
                                </div>
                                {layoutMode === 'horizontal' && <Check className="h-4 w-4 text-blue-600 dark:text-blue-400 ml-auto" />}
                            </button>
                        </div>
                    </div>

                    {/* Accent Colors */}
                    <div className="space-y-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Palette className="h-4 w-4 text-purple-500" />
                                <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                    Primary Accent Color
                                </h4>
                            </div>
                            <span className="text-xs font-mono font-bold uppercase text-neutral-500">
                                {activePrimaryHex}
                            </span>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Choose your preferred brand accent color used for buttons, rings, and active states
                        </p>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 max-w-lg">
                            {ACCENT_COLORS.map((color) => {
                                const isSelected = accentColor === color.id;
                                const previewHex = actualTheme === 'dark' ? color.dark : color.light;
                                return (
                                    <button
                                        key={color.id}
                                        type="button"
                                        onClick={() => updateAccentColor(color.id, previewHex)}
                                        className={`flex items-center gap-2 rounded-xl border p-2.5 transition-all text-left cursor-pointer ${
                                            isSelected
                                                ? 'border-neutral-900 bg-neutral-100/90 shadow-xs dark:border-neutral-200 dark:bg-neutral-800 ring-1 ring-neutral-400'
                                                : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900 dark:hover:border-neutral-700'
                                        }`}
                                    >
                                        <span
                                            className="h-4 w-4 rounded-full shadow-xs flex-shrink-0"
                                            style={{ backgroundColor: previewHex }}
                                        />
                                        <span className="text-xs font-medium text-neutral-800 dark:text-neutral-200 flex-1 truncate">
                                            {color.name}
                                        </span>
                                        {isSelected && <Check className="h-3.5 w-3.5 text-neutral-700 dark:text-neutral-200 ml-auto" />}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Custom Hex Picker */}
                        <div className="flex items-center gap-2.5 max-w-sm rounded-xl border border-neutral-200 bg-neutral-50/80 p-2.5 dark:border-neutral-800 dark:bg-neutral-900">
                            <input
                                type="color"
                                value={activePrimaryHex}
                                onChange={(e) => {
                                    setHexInput(e.target.value);
                                    updateCustomHex(e.target.value);
                                }}
                                className="h-8 w-8 cursor-pointer rounded-lg border-0 bg-transparent p-0"
                            />
                            <div className="flex-1">
                                <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                    Custom Hex Color
                                </span>
                                <input
                                    type="text"
                                    value={hexInput}
                                    onChange={(e) => setHexInput(e.target.value)}
                                    placeholder="#10b981"
                                    maxLength={7}
                                    className="w-full font-mono text-xs font-semibold bg-transparent text-neutral-900 dark:text-neutral-100 border-none outline-none focus:ring-0 p-0"
                                />
                            </div>
                            <Button size="sm" variant="secondary" onClick={handleHexApply} className="text-xs">
                                Apply
                            </Button>
                        </div>
                    </div>

                    {/* Animations */}
                    <div className="space-y-3">
                        <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4 text-emerald-500" />
                            <h4 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">
                                Interface Animations
                            </h4>
                        </div>
                        <p className="text-xs text-neutral-500 dark:text-neutral-400">
                            Configure animation speed and motion responsiveness
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg">
                            <button
                                type="button"
                                onClick={() => updateAnimations('smooth')}
                                className={`flex items-center gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                                    animations === 'smooth'
                                        ? 'border-emerald-500 bg-emerald-50/70 shadow-xs dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                                        : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                }`}
                            >
                                <Zap className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                                <div className="text-left">
                                    <p className="text-xs font-semibold text-neutral-900 dark:text-white">Smooth</p>
                                    <p className="text-[10px] text-neutral-500">Fluid (300ms)</p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => updateAnimations('fast')}
                                className={`flex items-center gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                                    animations === 'fast'
                                        ? 'border-emerald-500 bg-emerald-50/70 shadow-xs dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                                        : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                }`}
                            >
                                <Sparkles className="h-4 w-4 text-amber-500" />
                                <div className="text-left">
                                    <p className="text-xs font-semibold text-neutral-900 dark:text-white">Fast</p>
                                    <p className="text-[10px] text-neutral-500">Snappy (100ms)</p>
                                </div>
                            </button>

                            <button
                                type="button"
                                onClick={() => updateAnimations('reduced')}
                                className={`flex items-center gap-3 rounded-xl border p-3 transition-all cursor-pointer ${
                                    animations === 'reduced'
                                        ? 'border-emerald-500 bg-emerald-50/70 shadow-xs dark:border-emerald-500 dark:bg-emerald-950/40 ring-1 ring-emerald-500'
                                        : 'border-neutral-200 bg-white hover:border-neutral-300 dark:border-neutral-800 dark:bg-neutral-900'
                                }`}
                            >
                                <ZapOff className="h-4 w-4 text-neutral-500" />
                                <div className="text-left">
                                    <p className="text-xs font-semibold text-neutral-900 dark:text-white">Reduced</p>
                                    <p className="text-[10px] text-neutral-500">Zero motion</p>
                                </div>
                            </button>
                        </div>
                    </div>

                    {/* Reset Button */}
                    <div className="pt-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={resetDefaults}
                            className="flex items-center gap-2 text-xs cursor-pointer"
                        >
                            <RotateCcw className="h-3.5 w-3.5" />
                            <span>Reset All to Defaults</span>
                        </Button>
                    </div>
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}
