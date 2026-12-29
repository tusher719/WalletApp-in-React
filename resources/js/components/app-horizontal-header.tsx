import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { Breadcrumbs } from '@/components/breadcrumbs';
import NoticeBell from '@/components/NoticeBell';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { useNavGroup } from '@/hooks/use-nav-groups';
import { useNavLinks } from '@/hooks/use-nav-links';
import { compoItems, mainNavItems, taskItems, walletItems } from '@/lib/navigation';
import { type BreadcrumbItem, type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import * as NavigationMenu from '@radix-ui/react-navigation-menu';
import { ChevronDown, ChevronRight, Menu, Search, Sliders } from 'lucide-react';
import { useState, type MouseEvent, type ReactNode } from 'react';
import AppLogo from './app-logo';

/** These stand in the bar itself. Any other page of lib/navigation goes into Components. */
const IN_BAR = ['/dashboard', '/wallet/analytics', '/wallets', '/account/index', '/wallet/records', '/wallet/budgets', '/wallet/goals', '/transactions'];
const pages = [...mainNavItems, ...compoItems, ...walletItems];
const barItems = IN_BAR.flatMap((href) => pages.find((item) => item.href === href) ?? []);
const menus = [
    { title: 'Components', items: pages.filter((item) => !IN_BAR.includes(item.href)) },
    { title: 'Todos', items: taskItems },
];
const drawerGroups = [
    { title: 'Platform', items: mainNavItems },
    { title: 'Components', items: compoItems },
    { title: 'Wallets', items: walletItems },
    { title: 'Todos', items: taskItems },
];

/** The mouse has opened the menu by then, so its click must not close it. Enter and a finger still open and close it. */
const keepOpen = (event: MouseEvent) => {
    if (event.detail > 0 && matchMedia('(hover: hover)').matches) event.preventDefault();
};

function DrawerGroup({ title, children }: { title: string; children: ReactNode }) {
    const [open, setOpen] = useNavGroup(title);
    return <Collapsible open={open} onOpenChange={setOpen} className="nav-tree">
        <CollapsibleTrigger><ChevronRight aria-hidden="true" />{title}</CollapsibleTrigger>
        <CollapsibleContent className="nav-tree-items"><ul>{children}</ul></CollapsibleContent>
    </Collapsible>;
}

const openWindow = (name: string) => window.dispatchEvent(new CustomEvent(name));

export function AppHorizontalHeader({ breadcrumbs = [], onOpenCustomizer }: { breadcrumbs?: BreadcrumbItem[]; onOpenCustomizer?: () => void }) {
    const { user } = usePage<SharedData>().props.auth;
    const { isCurrent, hrefOf } = useNavLinks();
    const [drawer, setDrawer] = useState(false);

    const link = (item: NavItem) => ({ href: hrefOf(item.href), 'aria-current': isCurrent(item.href) ? 'page' as const : undefined });
    const content = (item: NavItem) => <>{item.icon && <item.icon aria-hidden="true" />}<span>{item.title}</span></>;

    return (
        <header className="app-topbar">
            <div className="workspace-body app-topbar-row">
                <Sheet open={drawer} onOpenChange={setDrawer}>
                    <SheetTrigger asChild>
                        <Button variant="ghost" size="icon" className="workspace-icon-button app-topbar-toggle" aria-label="Open the menu">
                            <Menu size={20} />
                        </Button>
                    </SheetTrigger>
                    <SheetContent side="left" className="app-drawer" aria-describedby={undefined}>
                        <SheetTitle className="app-drawer-title"><AppLogo /></SheetTitle>
                        <nav aria-label="Pages">
                            {drawerGroups.map(({ title, items }) => (
                                <DrawerGroup key={title} title={title}>
                                    {items.map((item) => <li key={item.href}><Link {...link(item)} className="app-nav-link" onClick={() => setDrawer(false)}>{content(item)}</Link></li>)}
                                </DrawerGroup>
                            ))}
                        </nav>
                    </SheetContent>
                </Sheet>

                <Link href="/dashboard" prefetch className="app-topbar-logo" aria-label="Wallet App, dashboard"><AppLogo /></Link>

                <NavigationMenu.Root className="app-topbar-nav" aria-label="Pages" delayDuration={60}>
                    <NavigationMenu.List>
                        {barItems.map((item) => (
                            <NavigationMenu.Item key={item.href}>
                                <NavigationMenu.Link asChild><Link {...link(item)} prefetch className="app-nav-link">{item.title}</Link></NavigationMenu.Link>
                            </NavigationMenu.Item>
                        ))}
                        {menus.map(({ title, items }) => (
                            <NavigationMenu.Item key={title}>
                                <NavigationMenu.Trigger className="app-nav-link" onClick={keepOpen} data-current={items.some((item) => isCurrent(item.href)) || undefined}>
                                    {title}<ChevronDown aria-hidden="true" />
                                </NavigationMenu.Trigger>
                                <NavigationMenu.Content className="app-nav-menu">
                                    <ul>{items.map((item) => <li key={item.href}><NavigationMenu.Link asChild><Link {...link(item)}>{content(item)}</Link></NavigationMenu.Link></li>)}</ul>
                                </NavigationMenu.Content>
                            </NavigationMenu.Item>
                        ))}
                    </NavigationMenu.List>
                </NavigationMenu.Root>

                <div className="workspace-header-actions">
                    <button type="button" className="workspace-search" onClick={() => openWindow('wallet-open-search')} aria-label="Search workspace" title="Search (Ctrl K)">
                        <Search size={17} aria-hidden="true" />
                        <span className="workspace-search-label">Search</span>
                        <kbd>Ctrl K</kbd>
                    </button>
                    <Button variant="ghost" size="icon" className="workspace-icon-button" title="Customize workspace" aria-label="Customize workspace"
                        onClick={onOpenCustomizer ?? (() => openWindow('wallet-open-customizer'))}>
                        <Sliders size={18} />
                    </Button>
                    <NoticeBell />
                    <AppearanceToggleDropdown className="workspace-theme-control" />
                    <span className="workspace-header-divider" aria-hidden="true" />
                    <DropdownMenu>
                        <DropdownMenuTrigger className="app-topbar-user" aria-label={`${user.name}, profile menu`}>
                            <UserInfo user={user} /><ChevronDown aria-hidden="true" />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="workspace-user-menu w-56" align="end" sideOffset={8}>
                            <UserMenuContent user={user} onHelp={() => openWindow('wallet-open-help')} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* The title of a page says enough where there is no page above it. */}
            {breadcrumbs.length > 1 && <div className="workspace-body app-topbar-path workspace-breadcrumbs"><Breadcrumbs breadcrumbs={breadcrumbs} /></div>}
        </header>
    );
}
