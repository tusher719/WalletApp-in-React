// resources/js/components/ThemeProvider.tsx
// VERSION: 2.0 - Unified with canonical useAppearance system

import React, { createContext, useContext } from 'react';
import { useAppearance, Appearance } from '@/hooks/use-appearance';

interface ThemeContextType {
    theme: Appearance;
    actualTheme: 'light' | 'dark';
    setTheme: (theme: Appearance) => void;
    toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const { appearance, updateAppearance } = useAppearance();

    const actualTheme: 'light' | 'dark' =
        appearance === 'dark' ||
        (appearance === 'system' && typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches)
            ? 'dark'
            : 'light';

    const toggleTheme = () => {
        updateAppearance(actualTheme === 'dark' ? 'light' : 'dark');
    };

    return (
        <ThemeContext.Provider value={{ theme: appearance, actualTheme, setTheme: updateAppearance, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        return {
            theme: 'system' as Appearance,
            actualTheme: (typeof document !== 'undefined' && document.documentElement.classList.contains('dark') ? 'dark' : 'light') as 'light' | 'dark',
            setTheme: () => {},
            toggleTheme: () => {},
        };
    }
    return context;
}
