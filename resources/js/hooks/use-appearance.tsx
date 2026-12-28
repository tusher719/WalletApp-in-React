import { useSyncExternalStore } from 'react';

/**
 * Appearance settings. One store for the whole app: every component that calls useAppearance()
 * sees the same values, and each choice is saved in this browser.
 */
export type Appearance = 'light' | 'dark' | 'system';
export type AnimationMode = 'smooth' | 'fast' | 'reduced';
export type LayoutMode = 'vertical' | 'horizontal';
export type RadiusMode = 'sharp' | 'modern' | 'pill';
export type TextSize = 'small' | 'default' | 'large';
export type Density = 'comfortable' | 'compact';
export type PageWidth = 'full' | 'centered';

export interface AppearanceSettings {
    appearance: Appearance;
    /** An ACCENT_COLORS id, or 'custom' to use customHex. */
    accentColor: string;
    customHex: string;
    layoutMode: LayoutMode;
    textSize: TextSize;
    density: Density;
    pageWidth: PageWidth;
    radiusMode: RadiusMode;
    animations: AnimationMode;
    stickyHeader: boolean;
}

export const ACCENT_COLORS = [
    { id: 'emerald', name: 'Emerald', light: '#059669', dark: '#10b981' },
    { id: 'cyan', name: 'Cyan', light: '#0891b2', dark: '#06b6d4' },
    { id: 'blue', name: 'Blue', light: '#2563eb', dark: '#3b82f6' },
    { id: 'indigo', name: 'Indigo', light: '#4f46e5', dark: '#6366f1' },
    { id: 'violet', name: 'Violet', light: '#7c3aed', dark: '#8b5cf6' },
    { id: 'fuchsia', name: 'Fuchsia', light: '#c026d3', dark: '#d946ef' },
    { id: 'rose', name: 'Rose', light: '#e11d48', dark: '#f43f5e' },
    { id: 'amber', name: 'Amber', light: '#d97706', dark: '#f59e0b' },
];

const DEFAULTS: AppearanceSettings = {
    appearance: 'system',
    accentColor: 'emerald',
    customHex: '#0f766e',
    layoutMode: 'vertical',
    textSize: 'default',
    density: 'comfortable',
    pageWidth: 'full',
    radiusMode: 'modern',
    animations: 'smooth',
    stickyHeader: true,
};

const STORAGE_KEYS: Record<keyof AppearanceSettings, string> = {
    appearance: 'appearance',
    accentColor: 'wallet-accent-color',
    customHex: 'wallet-custom-hex',
    layoutMode: 'wallet-layout-mode',
    textSize: 'wallet-text-size',
    density: 'wallet-density',
    pageWidth: 'wallet-page-width',
    radiusMode: 'wallet-radius-mode',
    animations: 'wallet-animations',
    stickyHeader: 'wallet-sticky-header',
};

/** Mantine's color scheme manager listens to this (see lib/mantine.ts). */
const THEME_CHANGE_EVENT = 'wallet-appearance-change';

const TEXT_SCALE: Record<TextSize, string> = { small: '93.75%', default: '100%', large: '112.5%' };
const RADIUS: Record<RadiusMode, string> = { sharp: '0.2rem', modern: '0.625rem', pill: '1.25rem' };

const isHex = (value: string) => /^#[0-9a-f]{6}$/i.test(value);

/** Accepts "0f766e", "#0F766E" or "#abc"; returns "#rrggbb", or null when it is not a color. */
export function normalizeHex(value: string): string | null {
    let hex = value.trim().replace(/^#/, '');
    if (/^[0-9a-f]{3}$/i.test(hex)) hex = [...hex].map((digit) => digit + digit).join('');
    return isHex(`#${hex}`) ? `#${hex.toLowerCase()}` : null;
}

const channels = (hex: string) => [1, 3, 5].map((start) => parseInt(hex.slice(start, start + 2), 16));

/** White on most colors; near-black on light ones such as amber, where white is unreadable. */
export function textOn(hex: string) {
    const [r, g, b] = channels(hex).map((channel) => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.42 ? '#17211c' : '#ffffff';
}

const darkQuery = () => (typeof window === 'undefined' ? null : window.matchMedia('(prefers-color-scheme: dark)'));

function load(): AppearanceSettings {
    if (typeof window === 'undefined') return DEFAULTS;
    const settings = { ...DEFAULTS };
    try {
        for (const key of Object.keys(DEFAULTS) as (keyof AppearanceSettings)[]) {
            const saved = localStorage.getItem(STORAGE_KEYS[key]);
            if (saved !== null) Object.assign(settings, { [key]: key === 'stickyHeader' ? saved !== 'false' : saved });
        }
    } catch {
        // Storage can be blocked; the defaults still work.
    }
    if (!isHex(settings.customHex)) settings.customHex = DEFAULTS.customHex;
    return settings;
}

const derive = (settings: AppearanceSettings) => {
    const isDark = settings.appearance === 'dark' || (settings.appearance === 'system' && Boolean(darkQuery()?.matches));
    const preset = ACCENT_COLORS.find((color) => color.id === settings.accentColor);
    return {
        ...settings,
        actualTheme: (isDark ? 'dark' : 'light') as 'light' | 'dark',
        activePrimaryHex: preset ? preset[isDark ? 'dark' : 'light'] : settings.customHex,
        isDefault: (Object.keys(DEFAULTS) as (keyof AppearanceSettings)[]).every(
            (key) => key === 'customHex' || settings[key] === DEFAULTS[key],
        ),
    };
};

const serverState = derive(DEFAULTS);
let state = derive(load());
const listeners = new Set<() => void>();

function apply() {
    const root = document.documentElement;
    const isDark = state.actualTheme === 'dark';
    const hex = state.activePrimaryHex;

    root.classList.toggle('dark', isDark);
    root.setAttribute('data-mantine-color-scheme', state.actualTheme);
    root.style.colorScheme = state.actualTheme;

    for (const name of ['--primary', '--ring', '--sidebar-primary', '--sidebar-ring']) root.style.setProperty(name, hex);
    for (const name of ['--primary-foreground', '--sidebar-primary-foreground']) root.style.setProperty(name, textOn(hex));
    root.style.setProperty('--primary-rgb', channels(hex).join(', '));

    root.style.fontSize = TEXT_SCALE[state.textSize] ?? TEXT_SCALE.default;
    root.setAttribute('data-text-size', state.textSize);
    root.setAttribute('data-density', state.density);
    root.setAttribute('data-page-width', state.pageWidth);
    root.style.setProperty('--radius', RADIUS[state.radiusMode] ?? RADIUS.modern);
    root.setAttribute('data-radius', state.radiusMode);
    root.setAttribute('data-layout-mode', state.layoutMode);
    root.setAttribute('data-sticky-header', state.stickyHeader ? 'on' : 'off');

    root.classList.toggle('reduce-motion', state.animations === 'reduced');
    root.classList.toggle('anim-fast', state.animations === 'fast');
    root.classList.toggle('anim-smooth', state.animations === 'smooth');
}

function commit(settings: AppearanceSettings) {
    state = derive(settings);
    apply();
    listeners.forEach((listener) => listener());
    window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: state.appearance }));
}

function update(patch: Partial<AppearanceSettings>) {
    try {
        for (const [key, value] of Object.entries(patch)) localStorage.setItem(STORAGE_KEYS[key as keyof AppearanceSettings], String(value));
    } catch {
        // Still applies to this page view.
    }
    // The server reads this cookie to render the right theme on first paint.
    if (patch.appearance) document.cookie = `appearance=${patch.appearance};path=/;max-age=31536000;SameSite=Lax`;
    commit({ ...state, ...patch });
}

/** Back to the defaults. The saved custom color is kept, so it can be chosen again. */
const resetDefaults = () => update({ ...DEFAULTS, customHex: state.customHex });
const updateAppearance = (appearance: Appearance) => update({ appearance });

const subscribe = (listener: () => void) => {
    listeners.add(listener);
    return () => void listeners.delete(listener);
};

export function initializeTheme() {
    if (typeof window === 'undefined') return;
    apply();
    darkQuery()?.addEventListener('change', () => commit(state));
    // Another tab changed a setting.
    window.addEventListener('storage', (event) => {
        if (event.key === null || Object.values(STORAGE_KEYS).includes(event.key)) commit(load());
    });
}

export function useAppearance() {
    const current = useSyncExternalStore(
        subscribe,
        () => state,
        () => serverState,
    );
    return { ...current, update, updateAppearance, resetDefaults };
}
