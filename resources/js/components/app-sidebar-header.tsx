import { Breadcrumbs } from '@/components/breadcrumbs';
import { SidebarTrigger } from '@/components/ui/sidebar';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Button } from '@/components/ui/button';
import { Sliders, Search, Sun, Moon } from 'lucide-react';
import { type BreadcrumbItem as BreadcrumbItemType } from '@/types';
import { useAppearance } from '@/hooks/use-appearance';

export function AppSidebarHeader({
    breadcrumbs = [],
    onOpenCustomizer,
}: {
    breadcrumbs?: BreadcrumbItemType[];
    onOpenCustomizer?: () => void;
}) {
    const { actualTheme, updateAppearance } = useAppearance();
    const isDark = actualTheme === 'dark';

    const handleOpen = () => {
        if (onOpenCustomizer) {
            onOpenCustomizer();
        } else {
            window.dispatchEvent(new CustomEvent('wallet-open-customizer'));
        }
    };

    const toggleDarkMode = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    const openSearch = () => {
        window.dispatchEvent(new CustomEvent('wallet-open-search'));
    };

    return (
        <header className="sticky top-0 z-30 border-sidebar-border/50 bg-background/95 backdrop-blur-md flex h-16 shrink-0 items-center justify-between gap-2 border-b px-6 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 md:px-4">
            <div className="flex items-center gap-2">
                <SidebarTrigger className="-ml-1" />
                <Breadcrumbs breadcrumbs={breadcrumbs} />
            </div>

            <div className="flex items-center gap-2">
                {/* Global Search Trigger */}
                <button
                    type="button"
                    onClick={openSearch}
                    className="hidden sm:flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-100/80 dark:bg-neutral-800/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-700/80 border border-neutral-200 dark:border-neutral-700 rounded-lg px-2.5 py-1.5 transition-colors focus:outline-none"
                    title="Search anything (Ctrl+K or ⌘K)"
                >
                    <Search className="h-3.5 w-3.5" />
                    <span>Search...</span>
                    <kbd className="text-[10px] font-mono bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 px-1 py-0.5 rounded shadow-2xs">
                        ⌘K
                    </kbd>
                </button>

                {/* 1-Click Dark Mode Toggle */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={toggleDarkMode}
                    className="h-9 w-9 rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white transition-all active:scale-95"
                    title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                    aria-label="Toggle dark mode"
                >
                    {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4" />}
                </Button>

                {/* Theme & Customization Studio */}
                <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleOpen}
                    className="h-9 w-9 rounded-lg text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white transition-all active:scale-95"
                    title="Theme & Customization Studio"
                >
                    <Sliders className="h-4 w-4" />
                    <span className="sr-only">Customize theme</span>
                </Button>

                <AppearanceToggleDropdown />
            </div>
        </header>
    );
}
