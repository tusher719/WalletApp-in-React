import { useEffect, useState, useMemo } from 'react';
import { router } from '@inertiajs/react';
import {
    Search,
    Wallet,
    ArrowRightLeft,
    PiggyBank,
    ListChecks,
    Tag,
    Palette,
    Settings,
    FileText,
    TrendingUp,
    Sparkles,
} from 'lucide-react';

interface SearchItem {
    id: string;
    title: string;
    category: 'Navigation' | 'Actions' | 'Tools';
    icon: any;
    url?: string;
    action?: () => void;
    shortcut?: string;
}

export default function GlobalCommandSearch() {
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIndex, setSelectedIndex] = useState(0);

    const items: SearchItem[] = useMemo(
        () => [
            {
                id: 'nav-dashboard',
                title: 'Dashboard Overview',
                category: 'Navigation',
                icon: TrendingUp,
                url: route('dashboard'),
                shortcut: 'G D',
            },
            {
                id: 'nav-records',
                title: 'Transactions & Records',
                category: 'Navigation',
                icon: ArrowRightLeft,
                url: route('record.index'),
                shortcut: 'G T',
            },
            {
                id: 'nav-accounts',
                title: 'Accounts & Wallets',
                category: 'Navigation',
                icon: Wallet,
                url: '/account/index',
                shortcut: 'G A',
            },
            {
                id: 'nav-budgets',
                title: 'Monthly Budgets',
                category: 'Navigation',
                icon: PiggyBank,
                url: '/budgets',
                shortcut: 'G B',
            },
            {
                id: 'nav-tasklists',
                title: 'Task Lists & Projects',
                category: 'Navigation',
                icon: ListChecks,
                url: '/tasklists',
                shortcut: 'G L',
            },
            {
                id: 'nav-categories',
                title: 'Categories & Subcategories',
                category: 'Navigation',
                icon: Tag,
                url: '/walletcat',
            },
            {
                id: 'nav-templates',
                title: 'Transaction Templates',
                category: 'Navigation',
                icon: FileText,
                url: '/templates',
            },
            {
                id: 'nav-appearance',
                title: 'Theme & Appearance Settings',
                category: 'Navigation',
                icon: Palette,
                url: route('appearance'),
            },
            {
                id: 'nav-settings',
                title: 'Account Settings',
                category: 'Navigation',
                icon: Settings,
                url: route('profile.edit'),
            },
            {
                id: 'action-new-tx',
                title: 'Quick Add Transaction',
                category: 'Actions',
                icon: Sparkles,
                action: () => {
                    window.dispatchEvent(new CustomEvent('wallet-open-create-transaction'));
                },
                shortcut: 'N',
            },
            {
                id: 'action-customize',
                title: 'Open Workspace Theme Studio',
                category: 'Tools',
                icon: Palette,
                action: () => {
                    window.dispatchEvent(new CustomEvent('wallet-open-customizer'));
                },
            },
        ],
        []
    );

    // Keyboard shortcut to open Cmd+K / Ctrl+K
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen((prev) => !prev);
            } else if (e.key === 'Escape' && isOpen) {
                setIsOpen(false);
            }
        };

        const handleCustomOpen = () => setIsOpen(true);
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('wallet-open-search', handleCustomOpen);

        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('wallet-open-search', handleCustomOpen);
        };
    }, [isOpen]);

    const filteredItems = useMemo(() => {
        if (!query.trim()) return items;
        const q = query.toLowerCase();
        return items.filter(
            (item) =>
                item.title.toLowerCase().includes(q) ||
                item.category.toLowerCase().includes(q)
        );
    }, [items, query]);

    const handleSelect = (item: SearchItem) => {
        setIsOpen(false);
        setQuery('');
        if (item.action) {
            item.action();
        } else if (item.url) {
            router.visit(item.url);
        }
    };

    // Keyboard arrow navigation
    const handleInputKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex((prev) =>
                prev === 0 ? filteredItems.length - 1 : prev - 1
            );
        } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
            e.preventDefault();
            handleSelect(filteredItems[selectedIndex]);
        }
    };

    if (!isOpen) return null;

    return (
        <div
            className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-150"
            onClick={() => setIsOpen(false)}
        >
            <div
                className="relative w-full max-w-xl overflow-hidden rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900 shadow-2xl animate-in zoom-in-95 duration-150"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Search Bar */}
                <div className="flex items-center gap-3 px-4 py-3 border-b border-neutral-200 dark:border-neutral-800">
                    <Search className="h-5 w-5 text-neutral-400" />
                    <input
                        type="text"
                        autoFocus
                        placeholder="Search pages, transactions, tools... (or press Esc to close)"
                        value={query}
                        onChange={(e) => {
                            setQuery(e.target.value);
                            setSelectedIndex(0);
                        }}
                        onKeyDown={handleInputKeyDown}
                        className="flex-1 bg-transparent text-sm text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none"
                    />
                    <kbd className="hidden sm:inline-block rounded-md border border-neutral-300 dark:border-neutral-700 bg-neutral-100 dark:bg-neutral-800 px-2 py-0.5 text-[10px] font-mono text-neutral-500">
                        ESC
                    </kbd>
                </div>

                {/* Results List */}
                <div className="max-h-80 overflow-y-auto p-2">
                    {filteredItems.length === 0 ? (
                        <div className="p-8 text-center text-xs text-neutral-500 dark:text-neutral-400">
                            No matching items found for &ldquo;{query}&rdquo;
                        </div>
                    ) : (
                        filteredItems.map((item, idx) => {
                            const IconComponent = item.icon;
                            const isSelected = idx === selectedIndex;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => handleSelect(item)}
                                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs transition-colors text-left ${
                                        isSelected
                                            ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 font-semibold'
                                            : 'text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800'
                                    }`}
                                >
                                    <div className="flex items-center gap-2.5">
                                        <div
                                            className={`flex h-7 w-7 items-center justify-center rounded-lg ${
                                                isSelected
                                                    ? 'bg-emerald-500 text-white'
                                                    : 'bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400'
                                            }`}
                                        >
                                            <IconComponent className="h-4 w-4" />
                                        </div>
                                        <span>{item.title}</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-[10px] font-normal text-neutral-400">
                                            {item.category}
                                        </span>
                                        {item.shortcut && (
                                            <kbd className="hidden sm:inline-block rounded border border-neutral-200 dark:border-neutral-700 px-1.5 py-0.5 text-[10px] font-mono text-neutral-400">
                                                {item.shortcut}
                                            </kbd>
                                        )}
                                    </div>
                                </button>
                            );
                        })
                    )}
                </div>

                {/* Footer hints */}
                <div className="flex items-center justify-between border-t border-neutral-200 dark:border-neutral-800 bg-neutral-50/50 dark:bg-neutral-950/50 px-4 py-2 text-[11px] text-neutral-500">
                    <div className="flex items-center gap-3">
                        <span>
                            <kbd className="font-mono">↑</kbd> <kbd className="font-mono">↓</kbd> to navigate
                        </span>
                        <span>
                            <kbd className="font-mono">↵</kbd> to select
                        </span>
                    </div>
                    <span>Global Command Palette</span>
                </div>
            </div>
        </div>
    );
}
