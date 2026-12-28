import '@mantine/core/styles.css';
import '@mantine/dates/styles.css';
import '@mantine/notifications/styles.css';
import '../css/app.css';

import { type SharedData } from '@/types';
import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { initializeTheme } from './hooks/use-appearance';
import { TransactionModalProvider } from '@/contexts/TransactionModalContext';
import { ThemeProvider } from '@/components/ThemeProvider';
import { MantineProvider } from '@mantine/core';
import { Notifications } from '@mantine/notifications';
import { setPreferences } from '@/lib/preferences';
import { mantineTheme, syncedColorSchemeManager } from '@/lib/mantine';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => resolvePageComponent(`./pages/${name}.tsx`, import.meta.glob('./pages/**/*.tsx')),
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <MantineProvider theme={mantineTheme} colorSchemeManager={syncedColorSchemeManager} defaultColorScheme="auto">
                <Notifications position="top-right" zIndex={1000} limit={4} classNames={{ progress: 'ui-toast-time' }} />
                <ThemeProvider>
                    <TransactionModalProvider>
                        <App {...props}>
                            {({ Component, key, props: page }) => {
                                setPreferences((page as unknown as SharedData).auth?.user?.preferences);
                                return <Component key={key} {...page} />;
                            }}
                        </App>
                    </TransactionModalProvider>
                </ThemeProvider>
            </MantineProvider>
        );
    },
    progress: {
        color: '#16a34a',
    },
});

// This will set light / dark mode on load...
initializeTheme();
