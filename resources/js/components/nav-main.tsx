import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

interface NavMainProps {
    items?: NavItem[];
    title?: string;
}

const defaultProps: NavMainProps = {
    items: [],
    title: 'Platform',
};

export function NavMain({ items = defaultProps.items, title = defaultProps.title }: NavMainProps) {
    const page = usePage();

    return (
        <SidebarGroup className="px-2 py-0">
            <SidebarGroupLabel>{title}</SidebarGroupLabel>
            <SidebarMenu>
                {items?.map((item) => {
                    // ✅ FIXED: Special handling for Records page to preserve filters
                    let linkHref = item.href;

                    // If this is the Records link AND we're currently on Records page
                    if (item.href === '/wallet/records' && page.url.startsWith('/wallet/records')) {
                        // ✅ Preserve current URL with all query params
                        linkHref = page.url;
                    }

                    // If this is the Records link AND we're NOT on Records page
                    // Try to restore filters from localStorage
                    if (item.href === '/wallet/records' && !page.url.startsWith('/wallet/records')) {
                        try {
                            const savedFilters = localStorage.getItem('records_filters');
                            const datePickerRange = localStorage.getItem('date_picker_range');

                            if (savedFilters || datePickerRange) {
                                const params = new URLSearchParams();

                                // Add saved filters
                                if (savedFilters) {
                                    const filters = JSON.parse(savedFilters);
                                    Object.entries(filters).forEach(([key, value]) => {
                                        if (value && (Array.isArray(value) ? value.length > 0 : value !== '')) {
                                            if (Array.isArray(value)) {
                                                params.set(key, (value as any[]).join(','));
                                            } else {
                                                params.set(key, String(value));
                                            }
                                        }
                                    });
                                }

                                // ✅ IMPROVED: Handle both date formats
                                if (datePickerRange) {
                                    const dateData = JSON.parse(datePickerRange);

                                    // Try direct start_date/end_date first
                                    if (dateData.start_date && dateData.end_date) {
                                        params.set('start_date', dateData.start_date);
                                        params.set('end_date', dateData.end_date);
                                    }
                                    // Fallback: Convert from/to ISO format to YYYY-MM-DD
                                    else if (dateData.from && dateData.to) {
                                        const startDate = new Date(dateData.from).toISOString().split('T')[0];
                                        const endDate = new Date(dateData.to).toISOString().split('T')[0];
                                        params.set('start_date', startDate);
                                        params.set('end_date', endDate);
                                    }
                                }

                                const queryString = params.toString();
                                if (queryString) {
                                    linkHref = `/wallet/records?${queryString}`;
                                }
                            }
                        } catch (e) {
                            console.error('Error building Records URL:', e);
                        }
                    }

                    return (
                        <SidebarMenuItem key={item.title}>
                            <SidebarMenuButton
                                asChild
                                isActive={`${page.url.split('?')[0]}/`.startsWith(`${item.href}/`)}
                                tooltip={{ children: item.title }}
                            >
                                <Link href={linkHref} prefetch>
                                    {item.icon && <item.icon />}
                                    <span>{item.title}</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    );
                })}
            </SidebarMenu>
        </SidebarGroup>
    );
}

NavMain.defaultProps = defaultProps;
