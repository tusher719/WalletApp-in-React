import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Link } from '@inertiajs/react';
import { compoItems, mainNavItems, taskItems, walletItems } from '@/lib/navigation';
import { useIsNewVersion, version } from '@/lib/version';
import '../../css/about.css';
import AppLogo from './app-logo';

export function AppSidebar() {
    const isNew = useIsNewVersion();
    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="workspace-sidebar-header">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo link />
                            </Link>
                        </SidebarMenuButton>
                        <Link href="/about" className="app-version" title="What’s new">Version {version}{isNew && <><i aria-hidden="true" /><span className="sr-only">, new</span></>}</Link>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="workspace-sidebar-content">
                <NavMain items={mainNavItems} />
                <NavMain items={compoItems} title="Components" />
                <NavMain items={walletItems} title="Wallets" />
                <NavMain items={taskItems} title="Todos" />
            </SidebarContent>

            <SidebarFooter className="workspace-sidebar-footer">
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
