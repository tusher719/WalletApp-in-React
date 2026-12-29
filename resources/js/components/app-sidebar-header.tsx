import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Breadcrumbs } from '@/components/breadcrumbs';
import NoticeBell from '@/components/NoticeBell';
import { Button } from '@/components/ui/button';
import { SidebarTrigger } from '@/components/ui/sidebar';
import { type BreadcrumbItem } from '@/types';
import { LayoutDashboard, Search, Sliders } from 'lucide-react';
import '../../css/workspace-navigation.css';

export function AppSidebarHeader({
    breadcrumbs = [],
    onOpenCustomizer,
}: {
    breadcrumbs?: BreadcrumbItem[];
    onOpenCustomizer?: () => void;
}) {
    const openSearch = () => window.dispatchEvent(new CustomEvent('wallet-open-search'));
    const openCustomizer = () => {
        if (onOpenCustomizer) onOpenCustomizer();
        else window.dispatchEvent(new CustomEvent('wallet-open-customizer'));
    };

    return (
        <header className="workspace-header sticky top-0 z-30">
            <div className="workspace-header-location">
                <SidebarTrigger className="workspace-icon-button" />
                <span className="workspace-header-divider" aria-hidden="true" />
                <div className="workspace-breadcrumbs">
                    {breadcrumbs.length === 1 && breadcrumbs[0].title === 'Dashboard' && (
                        <LayoutDashboard className="workspace-page-icon" size={18} aria-hidden="true" />
                    )}
                    <Breadcrumbs breadcrumbs={breadcrumbs} />
                </div>
            </div>

            <div className="workspace-header-actions">
                <button type="button" className="workspace-search" onClick={openSearch} aria-label="Search workspace">
                    <Search size={17} aria-hidden="true" />
                    <span className="workspace-search-label">Search workspace</span>
                    <kbd>Ctrl K</kbd>
                </button>
                <span className="workspace-header-divider workspace-actions-divider" aria-hidden="true" />
                <Button variant="ghost" size="icon" className="workspace-icon-button" onClick={openCustomizer} title="Customize workspace" aria-label="Customize workspace">
                    <Sliders size={18} />
                </Button>
                <NoticeBell />
                <AppearanceToggleDropdown className="workspace-theme-control" />
            </div>
        </header>
    );
}
