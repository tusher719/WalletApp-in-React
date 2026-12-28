import { AppContent } from '@/components/app-content';
import { AppShell } from '@/components/app-shell';
import { AppSidebar } from '@/components/app-sidebar';
import { AppSidebarHeader } from '@/components/app-sidebar-header';
import { AppHorizontalHeader } from '@/components/app-horizontal-header';
import ThemeCustomizerDrawer from '@/components/ThemeCustomizerDrawer';
import GlobalTransactionModal from '@/components/GlobalTransactionModal';
import ScrollProgressBar from '@/components/ScrollProgressBar';
import ScrollToTopButton from '@/components/ScrollToTopButton';
import HelpCenter from '@/components/HelpCenter';
import PageBody from '@/components/page-body';
import CookieBanner from '@/components/CookieBanner';
import GlobalCommandSearch from '@/components/GlobalCommandSearch';
import { type BreadcrumbItem } from '@/types';
import { type ReactNode, useEffect, useState } from 'react';
import { ConfigProvider, theme as antdTheme } from 'antd';
import { useAppearance } from '@/hooks/use-appearance';

export interface AppLayoutProps {
    children: ReactNode;
    breadcrumbs?: BreadcrumbItem[];
    [key: string]: unknown;
}

export default function AppLayout({ children, breadcrumbs = [], ...props }: AppLayoutProps) {
    const { actualTheme, activePrimaryHex, layoutMode, radiusMode, animations } = useAppearance();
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
                    borderRadius: { sharp: 3, modern: 8, pill: 16 }[radiusMode] ?? 8,
                    motion: animations !== 'reduced',
                },
            }}
        >
            {/* Scroll Reading Depth Progress Indicator */}
            <ScrollProgressBar />

            {/* Accessibility: Skip to Content link */}
            <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 rounded-xl bg-primary px-4 py-2.5 text-xs font-semibold text-primary-foreground shadow-2xl focus:outline-none focus:ring-2 focus:ring-primary/40"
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
                    <main id="main-content" tabIndex={-1} className="workspace-body flex-1 w-full py-6 focus:outline-none">
                        <PageBody>{children}</PageBody>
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
                            <main id="main-content" tabIndex={-1} className="workspace-body py-6 w-full focus:outline-none">
                                <PageBody>{children}</PageBody>
                            </main>
                        </div>
                    </AppContent>
                </AppShell>
            )}

            {/* Scroll Back To Top Button */}
            <ScrollToTopButton />

            {/* Help dialog, opened from the sidebar or top navigation */}
            <HelpCenter />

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
