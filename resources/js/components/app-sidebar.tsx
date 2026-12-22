import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { BookOpen, Folder, FolderOpen, LayoutGrid, Wallet, ArrowLeftRight, Tag, FolderTree, Palette, ClipboardList, PiggyBank, Star, Activity, TimerIcon, TimerReset, BadgeDollarSign, FileText } from 'lucide-react'; // ✅ Added Star
import AppLogo from './app-logo';

const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Wallets',
        href: '/wallets',
        icon: Wallet,
    },
];

const compoItems: NavItem[] = [
    {
        title: 'Categories',
        href: '/walletcat',
        icon: FileText,
    },
    {
        title: 'Subcategory',
        href: '/walletsubcat',
        icon: FolderTree,
    },
    {
        title: 'Tags',
        href: '/wallettags',
        icon: Tag,
    },
    {
        title: 'Savings Goals',
        href: '/transactions',
        icon: ArrowLeftRight,
    },
    {
        title: 'Colors',
        href: '/colors/all',
        icon: Palette,
    },
];

const walletItems: NavItem[] = [
    {
        title: 'Accounts',
        href: '/account/index',
        icon: Activity,
    },
    {
        title: 'Records',
        href: '/wallet/records',
        icon: TimerReset,
    },
    // ✅ NEW: Templates
    {
        title: 'Templates',
        href: '/wallets/templates',
        icon: Star,
    },
    {
        title: 'Budgets',
        href: '/wallet/budgets',
        icon: BadgeDollarSign,
    },
];

const taskItems: NavItem[] = [
    {
        title: 'Task List',
        href: '/tasklists',
        icon: ClipboardList,
    },
    {
        title: 'Tasks',
        href: '/tasks',
        icon: LayoutGrid,
    }
];

const footerNavItems: NavItem[] = [
    {
        title: 'Repository',
        href: 'https://github.com/laravel/react-starter-kit',
        icon: Folder,
    },
    {
        title: 'Documentation',
        href: 'https://laravel.com/docs/starter-kits',
        icon: BookOpen,
    },
];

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
                <NavFooter items={footerNavItems} className="mt-auto" />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
