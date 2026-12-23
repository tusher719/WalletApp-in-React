import { createTheme, MantineColorsTuple, MantineColorScheme, MantineColorSchemeManager } from '@mantine/core';

// Custom modern Emerald/Green color palette matching the wallet theme
const walletGreen: MantineColorsTuple = [
    '#eefdf4',
    '#dcfce7',
    '#bbf7d0',
    '#86efac',
    '#4ade80',
    '#22c55e',
    '#16a34a',
    '#15803d',
    '#166534',
    '#14532d',
];

export const syncedColorSchemeManager: MantineColorSchemeManager = {
    get: (defaultValue: MantineColorScheme): MantineColorScheme => {
        if (typeof window === 'undefined') return defaultValue;
        try {
            const appearance = window.localStorage.getItem('appearance');
            if (appearance === 'dark') return 'dark';
            if (appearance === 'light') return 'light';
            return 'auto';
        } catch {
            return defaultValue;
        }
    },
    set: (value: MantineColorScheme) => {
        if (typeof window === 'undefined') return;
        try {
            const appearance = value === 'auto' ? 'system' : value;
            window.localStorage.setItem('appearance', appearance);
            window.localStorage.setItem('mantine-color-scheme-value', value);
        } catch {
            // Private windows can refuse storage; the choice then lasts until the page closes.
        }
    },
    subscribe: (onUpdate: (colorScheme: MantineColorScheme) => void) => {
        if (typeof window === 'undefined') return;
        const handler = (e: Event) => {
            const app = (e as CustomEvent<string>).detail;
            if (app === 'dark') onUpdate('dark');
            else if (app === 'light') onUpdate('light');
            else onUpdate('auto');
        };
        window.addEventListener('wallet-appearance-change', handler);
    },
    unsubscribe: () => {},
    clear: () => {
        if (typeof window === 'undefined') return;
        window.localStorage.removeItem('appearance');
    },
};

export const mantineTheme = createTheme({
    primaryColor: 'emerald',
    colors: {
        emerald: walletGreen,
    },
    fontFamily: 'Instrument Sans, system-ui, -apple-system, sans-serif',
    defaultRadius: 'md',
    components: {
        Button: {
            defaultProps: {
                size: 'sm',
                radius: 'md',
                color: 'emerald',
            },
        },
        Input: {
            defaultProps: {
                size: 'sm',
            },
        },
        Select: {
            defaultProps: {
                size: 'sm',
            },
        },
        Modal: {
            defaultProps: {
                centered: true,
                overlayProps: {
                    backgroundOpacity: 0.55,
                    blur: 3,
                },
            },
        },
    },
});
