import { useCallback, useEffect, useState } from 'react';

export type Appearance = 'light' | 'dark' | 'system';
export type AnimationMode = 'smooth' | 'fast' | 'reduced';
export type LayoutMode = 'vertical' | 'horizontal';
export type RadiusMode = 'modern' | 'sharp' | 'pill';

export interface AccentColor {
    id: string;
    name: string;
    light: string;
    dark: string;
    ring: string;
}

export const ACCENT_COLORS: AccentColor[] = [
    { id: 'emerald', name: 'Emerald', light: '#059669', dark: '#10b981', ring: '#10b981' },
    { id: 'indigo', name: 'Indigo', light: '#4f46e5', dark: '#6366f1', ring: '#6366f1' },
    { id: 'violet', name: 'Violet', light: '#7c3aed', dark: '#8b5cf6', ring: '#8b5cf6' },
    { id: 'blue', name: 'Ocean Blue', light: '#2563eb', dark: '#3b82f6', ring: '#3b82f6' },
    { id: 'rose', name: 'Rose', light: '#e11d48', dark: '#f43f5e', ring: '#f43f5e' },
    { id: 'amber', name: 'Sunset Amber', light: '#d97706', dark: '#f59e0b', ring: '#f59e0b' },
    { id: 'cyan', name: 'Cyber Cyan', light: '#0891b2', dark: '#06b6d4', ring: '#06b6d4' },
    { id: 'fuchsia', name: 'Neon Fuchsia', light: '#c026d3', dark: '#d946ef', ring: '#d946ef' },
];

export const THEME_CHANGE_EVENT = 'wallet-appearance-change';
export const ACCENT_CHANGE_EVENT = 'wallet-accent-change';
export const ANIM_CHANGE_EVENT = 'wallet-animation-change';
export const LAYOUT_CHANGE_EVENT = 'wallet-layout-change';
export const RADIUS_CHANGE_EVENT = 'wallet-radius-change';
export const GLASS_CHANGE_EVENT = 'wallet-glass-change';

export const prefersDark = () => {
    if (typeof window === 'undefined') {
        return false;
    }
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
};

const setCookie = (name: string, value: string, days = 365) => {
    if (typeof document === 'undefined') {
        return;
    }
    const maxAge = days * 24 * 60 * 60;
    document.cookie = `${name}=${value};path=/;max-age=${maxAge};SameSite=Lax`;
};

export const hexToRgb = (hex: string): { r: number; g: number; b: number } | null => {
    const cleaned = hex.replace(/^#/, '');
    if (cleaned.length === 3) {
        return {
            r: parseInt(cleaned[0] + cleaned[0], 16),
            g: parseInt(cleaned[1] + cleaned[1], 16),
            b: parseInt(cleaned[2] + cleaned[2], 16),
        };
    }
    if (cleaned.length === 6) {
        return {
            r: parseInt(cleaned.substring(0, 2), 16),
            g: parseInt(cleaned.substring(2, 4), 16),
            b: parseInt(cleaned.substring(4, 6), 16),
        };
    }
    return null;
};

export const getActivePrimaryHex = (accentId: string, isDark: boolean, customHex?: string): string => {
    if (accentId === 'custom' && customHex) {
        return customHex;
    }
    const found = ACCENT_COLORS.find((c) => c.id === accentId);
    if (found) {
        return isDark ? found.dark : found.light;
    }
    if (accentId && accentId.startsWith('#')) {
        return accentId;
    }
    return isDark ? '#10b981' : '#059669';
};

export const applyAccentColor = (accentId: string, isDark: boolean, customHex?: string) => {
    if (typeof document === 'undefined') return;
    const hex = getActivePrimaryHex(accentId, isDark, customHex);
    document.documentElement.style.setProperty('--primary', hex);
    document.documentElement.style.setProperty('--ring', hex);
    document.documentElement.style.setProperty('--sidebar-primary', hex);
    document.documentElement.style.setProperty('--sidebar-ring', hex);

    const rgb = hexToRgb(hex);
    if (rgb) {
        document.documentElement.style.setProperty('--primary-rgb', `${rgb.r}, ${rgb.g}, ${rgb.b}`);
    }
};

export const applyAnimationMode = (mode: AnimationMode) => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('reduce-motion', mode === 'reduced');
    document.documentElement.classList.toggle('anim-fast', mode === 'fast');
    document.documentElement.classList.toggle('anim-smooth', mode === 'smooth');
};

export const applyRadiusMode = (radius: RadiusMode) => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-radius', radius);
    if (radius === 'sharp') {
        document.documentElement.style.setProperty('--radius', '0.2rem');
    } else if (radius === 'pill') {
        document.documentElement.style.setProperty('--radius', '1.25rem');
    } else {
        document.documentElement.style.setProperty('--radius', '0.625rem');
    }
};

export const applyGlassEffect = (enabled: boolean) => {
    if (typeof document === 'undefined') return;
    document.documentElement.classList.toggle('glass-enabled', enabled);
    document.documentElement.classList.toggle('glass-disabled', !enabled);
};

export const applyLayoutMode = (mode: LayoutMode) => {
    if (typeof document === 'undefined') return;
    document.documentElement.setAttribute('data-layout-mode', mode);
};

const applyTheme = (appearance: Appearance) => {
    if (typeof document === 'undefined') return;
    const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark());

    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-mantine-color-scheme', isDark ? 'dark' : 'light');
    document.documentElement.style.colorScheme = isDark ? 'dark' : 'light';

    try {
        localStorage.setItem('mantine-color-scheme-value', appearance === 'system' ? 'auto' : isDark ? 'dark' : 'light');
    } catch {}

    const savedAccent = localStorage.getItem('wallet-accent-color') || 'emerald';
    const savedCustomHex = localStorage.getItem('wallet-custom-hex') || '#10b981';
    applyAccentColor(savedAccent, isDark, savedCustomHex);
};

const mediaQuery = () => {
    if (typeof window === 'undefined') {
        return null;
    }
    return window.matchMedia('(prefers-color-scheme: dark)');
};

const handleSystemThemeChange = () => {
    const currentAppearance = (localStorage.getItem('appearance') as Appearance) || 'system';
    if (currentAppearance === 'system') {
        applyTheme('system');
        window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: 'system' }));
    }
};

export function initializeTheme() {
    if (typeof window === 'undefined') return;
    const savedAppearance = (localStorage.getItem('appearance') as Appearance) || 'system';
    const savedAccent = localStorage.getItem('wallet-accent-color') || 'emerald';
    const savedCustomHex = localStorage.getItem('wallet-custom-hex') || '#10b981';
    const savedAnim = (localStorage.getItem('wallet-animations') as AnimationMode) || 'smooth';
    const savedLayout = (localStorage.getItem('wallet-layout-mode') as LayoutMode) || 'vertical';
    const savedRadius = (localStorage.getItem('wallet-radius-mode') as RadiusMode) || 'modern';
    const savedGlass = localStorage.getItem('wallet-glass-effect') !== 'false';

    applyTheme(savedAppearance);
    applyAccentColor(savedAccent, savedAppearance === 'dark' || (savedAppearance === 'system' && prefersDark()), savedCustomHex);
    applyAnimationMode(savedAnim);
    applyLayoutMode(savedLayout);
    applyRadiusMode(savedRadius);
    applyGlassEffect(savedGlass);

    mediaQuery()?.addEventListener('change', handleSystemThemeChange);
}

export function useAppearance() {
    const [appearance, setAppearance] = useState<Appearance>(() => {
        if (typeof window === 'undefined') return 'system';
        return (localStorage.getItem('appearance') as Appearance) || 'system';
    });

    const [accentColor, setAccentColor] = useState<string>(() => {
        if (typeof window === 'undefined') return 'emerald';
        return localStorage.getItem('wallet-accent-color') || 'emerald';
    });

    const [customHex, setCustomHex] = useState<string>(() => {
        if (typeof window === 'undefined') return '#10b981';
        return localStorage.getItem('wallet-custom-hex') || '#10b981';
    });

    const [animations, setAnimations] = useState<AnimationMode>(() => {
        if (typeof window === 'undefined') return 'smooth';
        return (localStorage.getItem('wallet-animations') as AnimationMode) || 'smooth';
    });

    const [layoutMode, setLayoutMode] = useState<LayoutMode>(() => {
        if (typeof window === 'undefined') return 'vertical';
        return (localStorage.getItem('wallet-layout-mode') as LayoutMode) || 'vertical';
    });

    const [radiusMode, setRadiusMode] = useState<RadiusMode>(() => {
        if (typeof window === 'undefined') return 'modern';
        return (localStorage.getItem('wallet-radius-mode') as RadiusMode) || 'modern';
    });

    const [glassEffect, setGlassEffect] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        return localStorage.getItem('wallet-glass-effect') !== 'false';
    });

    const [stickyHeader, setStickyHeader] = useState<boolean>(() => {
        if (typeof window === 'undefined') return true;
        return localStorage.getItem('wallet-sticky-header') !== 'false';
    });

    const isDark = appearance === 'dark' || (appearance === 'system' && prefersDark());

    const updateAppearance = useCallback((mode: Appearance) => {
        setAppearance(mode);
        localStorage.setItem('appearance', mode);
        setCookie('appearance', mode);
        applyTheme(mode);
        window.dispatchEvent(new CustomEvent(THEME_CHANGE_EVENT, { detail: mode }));
    }, []);

    const updateAccentColor = useCallback((colorId: string, customHexValue?: string) => {
        setAccentColor(colorId);
        localStorage.setItem('wallet-accent-color', colorId);

        if (customHexValue) {
            setCustomHex(customHexValue);
            localStorage.setItem('wallet-custom-hex', customHexValue);
        }

        const currentlyDark = document.documentElement.classList.contains('dark');
        applyAccentColor(colorId, currentlyDark, customHexValue || customHex);
        window.dispatchEvent(new CustomEvent(ACCENT_CHANGE_EVENT, {
            detail: { colorId, customHex: customHexValue || customHex }
        }));
    }, [customHex]);

    const updateCustomHex = useCallback((hex: string) => {
        setCustomHex(hex);
        localStorage.setItem('wallet-custom-hex', hex);
        setAccentColor('custom');
        localStorage.setItem('wallet-accent-color', 'custom');

        const currentlyDark = document.documentElement.classList.contains('dark');
        applyAccentColor('custom', currentlyDark, hex);
        window.dispatchEvent(new CustomEvent(ACCENT_CHANGE_EVENT, {
            detail: { colorId: 'custom', customHex: hex }
        }));
    }, []);

    const updateAnimations = useCallback((mode: AnimationMode) => {
        setAnimations(mode);
        localStorage.setItem('wallet-animations', mode);
        applyAnimationMode(mode);
        window.dispatchEvent(new CustomEvent(ANIM_CHANGE_EVENT, { detail: mode }));
    }, []);

    const updateLayoutMode = useCallback((mode: LayoutMode) => {
        setLayoutMode(mode);
        localStorage.setItem('wallet-layout-mode', mode);
        applyLayoutMode(mode);
        window.dispatchEvent(new CustomEvent(LAYOUT_CHANGE_EVENT, { detail: mode }));
    }, []);

    const updateRadiusMode = useCallback((mode: RadiusMode) => {
        setRadiusMode(mode);
        localStorage.setItem('wallet-radius-mode', mode);
        applyRadiusMode(mode);
        window.dispatchEvent(new CustomEvent(RADIUS_CHANGE_EVENT, { detail: mode }));
    }, []);

    const updateGlassEffect = useCallback((enabled: boolean) => {
        setGlassEffect(enabled);
        localStorage.setItem('wallet-glass-effect', String(enabled));
        applyGlassEffect(enabled);
        window.dispatchEvent(new CustomEvent(GLASS_CHANGE_EVENT, { detail: enabled }));
    }, []);

    const updateStickyHeader = useCallback((sticky: boolean) => {
        setStickyHeader(sticky);
        localStorage.setItem('wallet-sticky-header', String(sticky));
    }, []);

    const resetDefaults = useCallback(() => {
        updateAppearance('system');
        updateAccentColor('emerald', '#10b981');
        updateAnimations('smooth');
        updateLayoutMode('vertical');
        updateRadiusMode('modern');
        updateGlassEffect(true);
        updateStickyHeader(true);
    }, [updateAppearance, updateAccentColor, updateAnimations, updateLayoutMode, updateRadiusMode, updateGlassEffect, updateStickyHeader]);

    useEffect(() => {
        const handleThemeEvent = (e: any) => {
            if (e.detail && e.detail !== appearance) {
                setAppearance(e.detail);
            }
        };

        const handleAccentEvent = (e: any) => {
            if (e.detail) {
                if (typeof e.detail === 'string') {
                    setAccentColor(e.detail);
                } else if (e.detail.colorId) {
                    setAccentColor(e.detail.colorId);
                    if (e.detail.customHex) setCustomHex(e.detail.customHex);
                }
            }
        };

        const handleAnimEvent = (e: any) => {
            if (e.detail && e.detail !== animations) {
                setAnimations(e.detail);
            }
        };

        const handleLayoutEvent = (e: any) => {
            if (e.detail && e.detail !== layoutMode) {
                setLayoutMode(e.detail);
            }
        };

        const handleRadiusEvent = (e: any) => {
            if (e.detail && e.detail !== radiusMode) {
                setRadiusMode(e.detail);
            }
        };

        window.addEventListener(THEME_CHANGE_EVENT, handleThemeEvent);
        window.addEventListener(ACCENT_CHANGE_EVENT, handleAccentEvent);
        window.addEventListener(ANIM_CHANGE_EVENT, handleAnimEvent);
        window.addEventListener(LAYOUT_CHANGE_EVENT, handleLayoutEvent);
        window.addEventListener(RADIUS_CHANGE_EVENT, handleRadiusEvent);

        return () => {
            window.removeEventListener(THEME_CHANGE_EVENT, handleThemeEvent);
            window.removeEventListener(ACCENT_CHANGE_EVENT, handleAccentEvent);
            window.removeEventListener(ANIM_CHANGE_EVENT, handleAnimEvent);
            window.removeEventListener(LAYOUT_CHANGE_EVENT, handleLayoutEvent);
            window.removeEventListener(RADIUS_CHANGE_EVENT, handleRadiusEvent);
        };
    }, [appearance, accentColor, animations, layoutMode, radiusMode]);

    const actualTheme: 'light' | 'dark' = isDark ? 'dark' : 'light';
    const activePrimaryHex = getActivePrimaryHex(accentColor, isDark, customHex);

    return {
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
    } as const;
}
