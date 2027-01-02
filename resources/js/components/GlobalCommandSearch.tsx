import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { useTransactionModal } from '@/contexts/TransactionModalContext';
import { useAppearance } from '@/hooks/use-appearance';
import { compoItems, mainNavItems, taskItems, walletItems } from '@/lib/navigation';
import { router } from '@inertiajs/react';
import { Command, defaultFilter } from 'cmdk';
import { FileUp, HelpCircle, Info, KeyRound, type LucideIcon, Moon, Plus, Search, SlidersHorizontal, Sun, UserRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import '../../css/command-search.css';

interface SearchItem {
    title: string;
    icon?: LucideIcon | null;
    keywords?: string[];
    run: () => void;
}

/** Other words people may type for a page, including romanised Bangla. */
const PAGE_KEYWORDS: Record<string, string[]> = {
    '/dashboard': ['home', 'overview', 'safe to spend'],
    '/wallet/records': ['transactions', 'history', 'income', 'expense', 'khoroch', 'hishab'],
    '/account/index': ['balance', 'bank', 'cash', 'bkash', 'nagad', 'taka'],
    '/wallet/budgets': ['limit', 'monthly', 'plan'],
    '/wallet/rules': ['automatic', 'auto category', 'keyword', 'note'],
    '/wallet/goals': ['save', 'saving', 'target', 'wish'],
    '/wallet/split': ['friends', 'share', 'tour', 'trip', 'event', 'settle'],
    '/transactions': ['lend', 'borrow', 'debt', 'owe', 'dhar', 'dar', 'pawna'],
    '/wallets/templates': ['quick', 'repeat'],
    '/tasklists': ['todo', 'project'],
    '/tasks': ['todo'],
};

const visit = (url: string) => () => router.visit(url);
const send = (event: string) => () => window.dispatchEvent(new CustomEvent(event));

const pages: SearchItem[] = [...mainNavItems, ...walletItems, ...compoItems, ...taskItems].map((page) => ({
    title: page.title,
    icon: page.icon,
    keywords: PAGE_KEYWORDS[page.href],
    run: visit(page.href),
}));

/**
 * Scores the title and each keyword on their own. cmdk joins them into one text by default,
 * and then finds letters scattered over several words, such as "task" in "Add transaction".
 */
const filter: typeof defaultFilter = (title, search, keywords = []) =>
    Math.max(defaultFilter(title, search), ...keywords.map((keyword) => defaultFilter(keyword, search) * 0.9));

/** Search for pages and actions. Opens with Ctrl+K, ⌘K or a `wallet-open-search` event. */
export default function GlobalCommandSearch() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState('');
    const { openModal } = useTransactionModal();
    const { actualTheme, updateAppearance } = useAppearance();
    const isDark = actualTheme === 'dark';

    useEffect(() => {
        const handleKeyDown = (event: KeyboardEvent) => {
            if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
            event.preventDefault();
            // Another dialog would cover the search.
            if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
            setOpen((current) => !current);
        };
        const handleOpen = () => setOpen(true);

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('wallet-open-search', handleOpen);
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('wallet-open-search', handleOpen);
        };
    }, []);

    useEffect(() => {
        if (open) setQuery('');
    }, [open]);

    const groups: { heading: string; items: SearchItem[] }[] = [
        {
            heading: 'Actions',
            items: [
                { title: 'Add transaction', icon: Plus, keywords: ['new', 'record', 'income', 'expense', 'transfer', 'khoroch'], run: () => openModal() },
                { title: 'Import transactions', icon: FileUp, keywords: ['csv', 'excel', 'bank statement', 'upload', 'budgetbakers'], run: visit('/wallet/records/import') },
                { title: 'Create budget', icon: Plus, keywords: ['new', 'add', 'limit'], run: visit('/wallet/budgets/create') },
                {
                    title: isDark ? 'Switch to light theme' : 'Switch to dark theme',
                    icon: isDark ? Sun : Moon,
                    keywords: ['mode', 'night', 'day'],
                    run: () => updateAppearance(isDark ? 'light' : 'dark'),
                },
            ],
        },
        { heading: 'Pages', items: pages },
        {
            heading: 'Settings',
            items: [
                { title: 'Appearance', icon: SlidersHorizontal, keywords: ['theme', 'color', 'text size', 'layout'], run: send('wallet-open-customizer') },
                { title: 'Profile', icon: UserRound, keywords: ['account', 'name', 'email'], run: visit('/settings/profile') },
                { title: 'Password', icon: KeyRound, keywords: ['security', 'change'], run: visit('/settings/password') },
                { title: 'Help', icon: HelpCircle, keywords: ['faq', 'support'], run: send('wallet-open-help') },
                { title: 'About', icon: Info, keywords: ['what’s new', 'whats new', 'version', 'update', 'changelog', 'app info'], run: visit('/about') },
            ],
        },
    ];

    // One list while searching, so the best match comes first whatever group it is in.
    const visibleGroups = query.trim() ? [{ heading: 'Results', items: groups.flatMap((group) => group.items) }] : groups;

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogContent showCloseButton={false} className="cmd-dialog">
                <DialogTitle className="sr-only">Search</DialogTitle>
                <DialogDescription className="sr-only">Find a page or an action</DialogDescription>
                <Command label="Search" loop filter={filter}>
                    <div className="cmd-search">
                        <Search aria-hidden="true" />
                        <Command.Input value={query} onValueChange={setQuery} placeholder="Search pages and actions" />
                        <button type="button" onClick={() => setOpen(false)}>
                            Close
                        </button>
                    </div>
                    <Command.List>
                        <Command.Empty>Nothing found. Try a page name, such as budgets.</Command.Empty>
                        {visibleGroups.map(({ heading, items }) => (
                            <Command.Group key={heading} heading={heading}>
                                {items.map(({ title, icon: Icon, keywords, run }) => (
                                    <Command.Item
                                        key={title}
                                        value={title}
                                        keywords={keywords}
                                        onSelect={() => {
                                            setOpen(false);
                                            run();
                                        }}
                                    >
                                        {Icon && <Icon aria-hidden="true" />}
                                        {title}
                                    </Command.Item>
                                ))}
                            </Command.Group>
                        ))}
                    </Command.List>
                </Command>
            </DialogContent>
        </Dialog>
    );
}
