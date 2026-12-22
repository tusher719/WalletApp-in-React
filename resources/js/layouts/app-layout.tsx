import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { AppHorizontalHeader } from '@/components/app-horizontal-header';
import ThemeCustomizerDrawer from '@/components/ThemeCustomizerDrawer';
import GlobalTransactionModal from '@/components/GlobalTransactionModal';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import FloatingContactButton from '@/components/FloatingContactButton';
import CookieBanner from '@/components/CookieBanner';
import GlobalCommandSearch from '@/components/GlobalCommandSearch';
import { type BreadcrumbItem } from '@/types';
import { type ReactNode, useEffect, useState } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useAppearance } from '@/hooks/use-appearance';
import { Sliders } from 'lucide-react';

export interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    user?: any;
    [key: string]: any;
}

export default function AppLayout({ children, breadcrumbs = [], ...props }: AppLayoutProps) {
    const { actualTheme, activePrimaryHex, layoutMode } = useAppearance();
    const isDark = actualTheme === 'dark';
    const [customizerOpen, setCustomizerOpen] = useState(false);

    useEffect(() => {
        const handleOpen = () => setCustomizerOpen(true);
        window.addEventListener('wallet-open-customizer', handleOpen);
        return () => window.removeEventListener('wallet-open-customizer', handleOpen);
    }, []);

    return (
        <ConfigProvider
            theme={{
                algorithm: isDark ? antdTheme.darkAlgorithm : antdTheme.defaultAlgorithm,
                token: {
                    colorPrimary: activePrimaryHex,
                    borderRadius: 8,
                },
            }}
        >
            {/* Scroll Reading Depth Progress Indicator */}
            <ScrollProgressBar />

            {/* Accessibility: Skip to Content link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white shadow-2xl focus:outline-none focus:ring-2 focus:ring-emerald-400"
            >
                Skip to content
            </a>

            {layoutMode === 'horizontal' ? (
                /* Horizontal Layout with Top Navigation */
                <div className="min-h-screen flex flex-col bg-neutral-50/60 dark:bg-neutral-950/60 text-neutral-900 dark:text-neutral-100 transition-colors">
                    <AppHorizontalHeader
                        breadcrumbs={breadcrumbs}
                        onOpenCustomizer={() => setCustomizerOpen(true)}
                    />
                    <main id="main-content" tabIndex={-1} className="flex-1 w-full mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 focus:outline-none">
                        {children}
                    </main>
                </div>
            ) : (
                /* Vertical Layout with Sidebar */
                <AppShell variant="sidebar" {...props}>
                    <AppSidebar />
                    <AppContent variant="sidebar">
                        <AppSidebarHeader
                            breadcrumbs={breadcrumbs}
                            onOpenCustomizer={() => setCustomizerOpen(true)}
                        />
                        <div className="flex-1 w-full bg-neutral-50/60 dark:bg-neutral-950/60 text-neutral-900 dark:text-neutral-100 transition-colors">
                            <main id="main-content" tabIndex={-1} className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 w-full focus:outline-none">
                                {children}
                            </main>
                        </div>
                    </AppContent>
                </AppShell>
            )}

            {/* Floating Workspace Studio Trigger (Accessible Anywhere) */}
            <button
                type="button"
                onClick={() => setCustomizerOpen(true)}
                className="floating-settings-btn fixed bottom-6 right-6 z-40 flex h-11 w-11 items-center justify-center rounded-full text-white shadow-xl transition-all hover:scale-105 active:scale-95 cursor-pointer ring-2 ring-white/30 dark:ring-black/40 group"
                style={{ backgroundColor: activePrimaryHex }}
                title="Theme, Colors & Layout Studio"
            >
                <Sliders className="h-5 w-5 transition-transform group-hover:rotate-45" />
                <span className="sr-only">Customize Workspace Settings</span>
            </button>

            {/* Scroll Back To Top Button (Floats above bottom-right controls) */}
            <ScrollToTopButton />

            {/* Floating Contact, FAQ & Newsletter Support Widget */}
            <FloatingContactButton />

            {/* Global Command Search (Cmd+K / Ctrl+K) */}
            <GlobalCommandSearch />

            {/* Cookie Privacy Consent Banner */}
            <CookieBanner />

            {/* Centralized Workspace Theme & Appearance Drawer */}
            <ThemeCustomizerDrawer
                opened={customizerOpen}
                onClose={() => setCustomizerOpen(false)}
            />

            {/* Unified Single Instance of Global Transaction Modal */}
            <GlobalTransactionModal />
        </ConfigProvider>
    );
}

export { AppLayout as AuthenticatedLayout };
