import { Breadcrumbs } from '@/components/breadcrumbs';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import AppearanceToggleDropdown from '@/components/appearance-dropdown';
import { UserInfo } from '@/components/user-info';
import { UserMenuContent } from '@/components/user-menu-content';
import { type BreadcrumbItem as BreadcrumbItemType, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    HelpCircle,
    Sliders,
    Menu,
    ChevronDown,
    LayoutGrid,
    Wallet,
    ArrowLeftRight,
    Activity,
    TimerReset,
    Star,
    BadgeDollarSign,
    Target,
    FileText,
    FolderTree,
    Tag,
    Palette,
    ClipboardList,
    Sun,
    Moon,
    Search,
} from 'lucide-react';
import AppLogo from './app-logo';
import { useAppearance } from '@/hooks/use-appearance';

interface AppHorizontalHeaderProps {
    breadcrumbs?: BreadcrumbItemType[];
    onOpenCustomizer?: () => void;
}

export function AppHorizontalHeader({ breadcrumbs = [], onOpenCustomizer }: AppHorizontalHeaderProps) {
    const page = usePage<SharedData>();
    const { auth } = page.props;
    const { activePrimaryHex, actualTheme, updateAppearance } = useAppearance();
    const isDark = actualTheme === 'dark';

    const toggleDarkMode = () => {
        updateAppearance(isDark ? 'light' : 'dark');
    };

    const isCurrent = (url: string) => {
        return page.url === url || page.url.startsWith(url + '/');
    };

    const compoActive =
        isCurrent('/walletcat') ||
        isCurrent('/walletsubcat') ||
        isCurrent('/wallettags') ||
        isCurrent('/colors') ||
        isCurrent('/wallets/templates');

    const todoActive = isCurrent('/tasklists') || isCurrent('/tasks');

    return (
        <header
            className="app-topbar w-full border-b border-neutral-200/80 bg-white/95 backdrop-blur-md transition-colors dark:border-neutral-800/80 dark:bg-neutral-900/95 sticky top-0 z-40"
        >
            <div className="workspace-body flex h-16 w-full items-center justify-between">
                {/* Left: Mobile Menu & Logo */}
                <div className="flex items-center gap-4">
                    {/* Mobile Drawer Trigger */}
                    <div className="xl:hidden">
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button variant="ghost" size="icon" className="h-9 w-9">
                                    <Menu className="h-5 w-5" />
                                    <span className="sr-only">Toggle navigation</span>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="w-72 p-4">
                                <SheetTitle className="text-left font-bold text-base flex items-center gap-2 mb-4">
                                    <AppLogo />
                                </SheetTitle>
                                <nav className="flex flex-col gap-1 text-sm font-medium">
                                    <Link
                                        href="/dashboard"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/dashboard') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <LayoutGrid className="h-4 w-4" />
                                        Dashboard
                                    </Link>
                                    <Link
                                        href="/wallets"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/wallets') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <Wallet className="h-4 w-4" />
                                        Wallets
                                    </Link>
                                    <Link
                                        href="/account/index"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/account') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <Activity className="h-4 w-4" />
                                        Accounts
                                    </Link>
                                    <Link
                                        href="/wallet/records"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/wallet/records') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <TimerReset className="h-4 w-4" />
                                        Records
                                    </Link>
                                    <Link
                                        href="/wallet/budgets"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/wallet/budgets') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <BadgeDollarSign className="h-4 w-4" />
                                        Budgets
                                    </Link>
                                    <Link
                                        href="/wallet/goals"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/wallet/goals') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <Target className="h-4 w-4" />
                                        Goals
                                    </Link>
                                    <Link
                                        href="/transactions"
                                        className={`flex items-center gap-2.5 rounded-lg px-3 py-2 ${
                                            isCurrent('/transactions') ? 'bg-primary/10 text-primary font-bold' : 'hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                        }`}
                                    >
                                        <ArrowLeftRight className="h-4 w-4" />
                                        Loans
                                    </Link>
                                    <div className="border-t border-neutral-200 dark:border-neutral-800 my-2 pt-2">
                                        <p className="px-3 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                                            Components
                                        </p>
                                        <Link href="/walletcat" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <FileText className="h-3.5 w-3.5" /> Categories
                                        </Link>
                                        <Link href="/walletsubcat" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <FolderTree className="h-3.5 w-3.5" /> Subcategories
                                        </Link>
                                        <Link href="/wallettags" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <Tag className="h-3.5 w-3.5" /> Tags
                                        </Link>
                                        <Link href="/colors/all" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <Palette className="h-3.5 w-3.5" /> Colors
                                        </Link>
                                        <Link href="/wallets/templates" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <Star className="h-3.5 w-3.5" /> Templates
                                        </Link>
                                    </div>
                                    <div className="border-t border-neutral-200 dark:border-neutral-800 my-2 pt-2">
                                        <p className="px-3 text-xs font-semibold text-neutral-400 uppercase tracking-wider mb-1">
                                            Tasks
                                        </p>
                                        <Link href="/tasklists" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <ClipboardList className="h-3.5 w-3.5" /> Task Lists
                                        </Link>
                                        <Link href="/tasks" className="flex items-center gap-2 px-3 py-1.5 text-xs">
                                            <LayoutGrid className="h-3.5 w-3.5" /> All Tasks
                                        </Link>
                                    </div>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>

                    <Link href="/dashboard" prefetch className="flex items-center gap-2">
                        <AppLogo />
                    </Link>

                    {/* Desktop Horizontal Navigation Links */}
                    <nav className="app-topbar-nav hidden xl:flex items-center gap-1 ml-4 text-xs font-medium whitespace-nowrap">
                        <Link
                            href="/dashboard"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/dashboard')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <LayoutGrid className="h-3.5 w-3.5" />
                            Dashboard
                        </Link>

                        <Link
                            href="/wallets"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/wallets')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <Wallet className="h-3.5 w-3.5" />
                            Wallets
                        </Link>

                        <Link
                            href="/account/index"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/account')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <Activity className="h-3.5 w-3.5" />
                            Accounts
                        </Link>

                        <Link
                            href="/wallet/records"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/wallet/records')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <TimerReset className="h-3.5 w-3.5" />
                            Records
                        </Link>

                        <Link
                            href="/wallet/budgets"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/wallet/budgets')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <BadgeDollarSign className="h-3.5 w-3.5" />
                            Budgets
                        </Link>
                        <Link
                            href="/wallet/goals"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/wallet/goals')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <Target className="h-3.5 w-3.5" />
                            Goals
                        </Link>

                        <Link
                            href="/transactions"
                            className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 transition-colors ${
                                isCurrent('/transactions')
                                    ? 'bg-primary/10 text-primary font-bold'
                                    : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                            }`}
                        >
                            <ArrowLeftRight className="h-3.5 w-3.5" />
                            Loans
                        </Link>

                        {/* Components Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer outline-none ${
                                        compoActive
                                            ? 'bg-primary/10 text-primary font-bold'
                                            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                                    }`}
                                >
                                    <span>Components</span>
                                    <ChevronDown className="h-3 w-3 opacity-60" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="min-w-44 p-1">
                                <DropdownMenuItem asChild>
                                    <Link href="/walletcat" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <FileText className="h-3.5 w-3.5" /> Categories
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/walletsubcat" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <FolderTree className="h-3.5 w-3.5" /> Subcategories
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/wallettags" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <Tag className="h-3.5 w-3.5" /> Tags
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/colors/all" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <Palette className="h-3.5 w-3.5" /> Colors
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/wallets/templates" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <Star className="h-3.5 w-3.5" /> Templates
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>

                        {/* Todos Dropdown */}
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <button
                                    className={`flex items-center gap-1 rounded-lg px-2.5 py-1.5 transition-colors cursor-pointer outline-none ${
                                        todoActive
                                            ? 'bg-primary/10 text-primary font-bold'
                                            : 'text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white'
                                    }`}
                                >
                                    <span>Todos</span>
                                    <ChevronDown className="h-3 w-3 opacity-60" />
                                </button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="start" className="min-w-40 p-1">
                                <DropdownMenuItem asChild>
                                    <Link href="/tasklists" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <ClipboardList className="h-3.5 w-3.5" /> Task Lists
                                    </Link>
                                </DropdownMenuItem>
                                <DropdownMenuItem asChild>
                                    <Link href="/tasks" className="flex items-center gap-2 text-xs cursor-pointer">
                                        <LayoutGrid className="h-3.5 w-3.5" /> All Tasks
                                    </Link>
                                </DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </nav>
                </div>

                {/* Right: Search, Dark Mode, Appearance Button, Appearance Dropdown & User Avatar */}
                <div className="flex items-center gap-2">
                    {/* Global Search Trigger */}
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new CustomEvent('wallet-open-search'))}
                        className="hidden sm:flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400 bg-neutral-100/80 dark:bg-neutral-800/80 hover:bg-neutral-200/80 dark:hover:bg-neutral-700/80 border border-neutral-200 dark:border-neutral-700 rounded-lg px-2.5 py-1.5 transition-colors focus:outline-none"
                        title="Search anything (Ctrl+K or ⌘K)"
                    >
                        <Search className="h-3.5 w-3.5" />
                        <span className="hidden 2xl:inline">Search...</span>
                        <kbd className="hidden 2xl:inline text-[10px] font-mono bg-white dark:bg-neutral-900 border border-neutral-300 dark:border-neutral-700 px-1 py-0.5 rounded shadow-2xs">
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

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onOpenCustomizer || (() => window.dispatchEvent(new CustomEvent('wallet-open-customizer')))}
                        className="h-9 w-9 rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                        title="Appearance"
                    >
                        <Sliders className="h-4 w-4" />
                        <span className="sr-only">Open appearance settings</span>
                    </Button>

                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => window.dispatchEvent(new CustomEvent('wallet-open-help'))}
                        className="h-9 w-9 rounded-md text-neutral-600 hover:bg-neutral-100 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:hover:text-white"
                        title="Help"
                        aria-label="Help"
                    >
                        <HelpCircle className="h-4 w-4" />
                    </Button>

                    <AppearanceToggleDropdown />

                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <button className="flex items-center gap-2 rounded-full p-1 hover:bg-neutral-100 dark:hover:bg-neutral-800 cursor-pointer outline-none">
                                <UserInfo user={auth.user} />
                            </button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="w-56" align="end">
                            <UserMenuContent user={auth.user} />
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </div>

            {/* Breadcrumb sub-bar */}
            {breadcrumbs && breadcrumbs.length > 0 && (
                <div className="workspace-body border-t border-neutral-200/60 bg-neutral-50/70 py-2 dark:border-neutral-800/60 dark:bg-neutral-900/60">
                    <div className="w-full">
                        <Breadcrumbs breadcrumbs={breadcrumbs} />
                    </div>
                </div>
            )}
        </header>
    );
}
