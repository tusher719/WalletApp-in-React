import { type NavItem } from '@/types';
import { Activity, ArrowLeftRight, BadgeDollarSign, ChartNoAxesCombined, ClipboardList, FileText, FolderTree, LayoutGrid, ListChecks, Palette, Repeat, Star, Tag, Target, TimerReset, Users, Wallet, WandSparkles } from 'lucide-react';

/** The app's pages. The sidebar and the search both read them from here, so their links cannot drift apart. */
export const mainNavItems: NavItem[] = [
    {
        title: 'Dashboard',
        href: '/dashboard',
        icon: LayoutGrid,
    },
    {
        title: 'Analytics',
        href: '/wallet/analytics',
        icon: ChartNoAxesCombined,
    },
    {
        title: 'Wallets',
        href: '/wallets',
        icon: Wallet,
    },
];

export const compoItems: NavItem[] = [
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
        title: 'Category rules',
        href: '/wallet/rules',
        icon: WandSparkles,
    },
    {
        title: 'Tags',
        href: '/wallettags',
        icon: Tag,
    },
    {
        title: 'Loans',
        href: '/transactions',
        icon: ArrowLeftRight,
    },
    {
        title: 'Colors',
        href: '/colors/all',
        icon: Palette,
    },
];

export const walletItems: NavItem[] = [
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
    {
        title: 'Templates',
        href: '/wallets/templates',
        icon: Star,
    },
    {
        title: 'Recurring',
        href: '/wallet/recurring',
        icon: Repeat,
    },
    {
        title: 'Budgets',
        href: '/wallet/budgets',
        icon: BadgeDollarSign,
    },
    {
        title: 'Goals',
        href: '/wallet/goals',
        icon: Target,
    },
    {
        title: 'Split',
        href: '/wallet/split',
        icon: Users,
    },
];

export const taskItems: NavItem[] = [
    {
        title: 'Task List',
        href: '/tasklists',
        icon: ClipboardList,
    },
    {
        title: 'Tasks',
        href: '/tasks',
        icon: ListChecks,
    },
];
