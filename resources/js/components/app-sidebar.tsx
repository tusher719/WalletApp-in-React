import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { Link } from '@inertiajs/react';
import { compoItems, mainNavItems, taskItems, walletItems } from '@/lib/navigation';
import AppLogo from './app-logo';

export function AppSidebar() {
    return (
        <Sidebar collapsible="icon" variant="sidebar">
            <SidebarHeader className="workspace-sidebar-header">
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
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
