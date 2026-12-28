import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar } from '@/components/ui/sidebar';
import { useNavGroup } from '@/hooks/use-nav-groups';
import { useNavLinks } from '@/hooks/use-nav-links';
import { type NavItem } from '@/types';
import { Link } from '@inertiajs/react';
import { ChevronRight } from 'lucide-react';

/** A branch of the menu. Closed, it still shows the page that is open. */
export function NavMain({ items = [], title = 'Platform' }: { items?: NavItem[]; title?: string }) {
    const { isCurrent, hrefOf } = useNavLinks();
    const { state, isMobile } = useSidebar();
    const [open, setOpen] = useNavGroup(title);
    // The narrow sidebar has no titles to open a group with.
    const narrow = state === 'collapsed' && !isMobile;

    const row = (item: NavItem) => (
        <SidebarMenuItem key={item.title}>
            <SidebarMenuButton asChild isActive={isCurrent(item.href)} tooltip={{ children: item.title }}>
                <Link href={hrefOf(item.href)} prefetch>
                    {item.icon && <item.icon />}
                    <span>{item.title}</span>
                </Link>
            </SidebarMenuButton>
        </SidebarMenuItem>
    );
    const current = items.filter((item) => isCurrent(item.href));

    return (
        <Collapsible open={open || narrow} onOpenChange={setOpen} asChild>
            <SidebarGroup className="nav-tree px-2 py-0">
                <SidebarGroupLabel asChild>
                    <CollapsibleTrigger tabIndex={narrow ? -1 : undefined}>
                        <ChevronRight aria-hidden="true" />
                        {title}
                    </CollapsibleTrigger>
                </SidebarGroupLabel>
                {!open && !narrow && current.length > 0 && <SidebarMenu>{current.map(row)}</SidebarMenu>}
                <CollapsibleContent className="nav-tree-items">
                    <SidebarMenu>{items.map(row)}</SidebarMenu>
                </CollapsibleContent>
            </SidebarGroup>
        </Collapsible>
    );
}
