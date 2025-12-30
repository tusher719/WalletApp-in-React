import { SidebarGroup, SidebarGroupLabel, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem } from '@/types';
import { Link, usePage } from '@inertiajs/react';

// Define props with default values using a cleaner approach
interface NavMainProps {
    items?: NavItem[];
    title?: string;
}

const defaultProps: NavMainProps = {
    items: [],
    title: 'Platform',
};

// Main component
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

                                // ✅ FIXED: Add date range with proper timezone handling
                                if (datePickerRange) {
                                    const dateData = JSON.parse(datePickerRange);
                                    if (dateData.from && dateData.to) {
                                        // ✅ FIXED: Use local timezone instead of UTC
                                        const fromDate = new Date(dateData.from);
                                        const toDate = new Date(dateData.to);

                                        // ✅ Format dates in local timezone
                                        const startDate = `${fromDate.getFullYear()}-${String(fromDate.getMonth() + 1).padStart(2, '0')}-${String(fromDate.getDate()).padStart(2, '0')}`;
                                        const endDate = `${toDate.getFullYear()}-${String(toDate.getMonth() + 1).padStart(2, '0')}-${String(toDate.getDate()).padStart(2, '0')}`;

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
                                isActive={item.href === page.url}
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
