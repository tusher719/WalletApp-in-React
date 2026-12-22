import { Head, Link } from '@inertiajs/react';
import { Home, LayoutDashboard, ArrowLeft, Search, Wallet, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useState } from 'react';
import AppLogoIcon from '@/components/app-logo-icon';

interface ErrorProps {
    status?: number;
    message?: string;
}

export default function ErrorPage({ status = 404, message }: ErrorProps) {
    const [searchQuery, setSearchQuery] = useState('');

    const titleMap: Record<number, string> = {
        404: 'Page Not Found',
        403: 'Access Forbidden',
        500: 'Internal Server Error',
        503: 'Service Unavailable',
    };

    const descriptionMap: Record<number, string> = {
        404: "Looks like this financial route doesn't exist or has been relocated to another ledger. Don't worry, your money and data are completely safe!",
        403: 'You do not have permission to access this financial vault or resource.',
        500: 'Our servers experienced a temporary bump while calculating this ledger. Please refresh or check back shortly.',
        503: 'We are currently upgrading our financial systems to provide a faster experience.',
    };

    const pageTitle = titleMap[status] || 'Error';
    const pageDescription = message || descriptionMap[status] || 'An unexpected error occurred.';

    const handleSearchSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            window.location.href = `/records?search=${encodeURIComponent(searchQuery)}`;
        }
    };

    return (
        <div className="min-h-screen flex flex-col justify-between bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 p-6 sm:p-10">
            <Head title={`${status} - ${pageTitle}`} />

            {/* Header */}
            <div className="flex items-center justify-between mx-auto w-full max-w-5xl">
                <Link href="/" className="flex items-center gap-2.5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:bg-emerald-500/20 dark:text-emerald-400">
                        <AppLogoIcon className="h-5 w-5 fill-current" />
                    </div>
                    <span className="font-bold text-lg tracking-tight">WalletApp</span>
                </Link>
                <Link
                    href="/"
                    className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
                >
                    Back to Home
                </Link>
            </div>

            {/* Center Visual & Message */}
            <div className="my-auto mx-auto max-w-2xl text-center py-12 px-4">
                {/* 404 Badge */}
                <div className="relative inline-flex items-center justify-center mb-6">
                    <div className="absolute inset-0 rounded-full bg-emerald-500/20 blur-2xl animate-pulse"></div>
                    <div className="relative rounded-2xl border border-emerald-500/30 bg-emerald-500/10 px-6 py-2 backdrop-blur-md">
                        <span className="text-5xl sm:text-7xl font-extrabold tracking-tighter text-emerald-600 dark:text-emerald-400 font-mono">
                            {status}
                        </span>
                    </div>
                </div>

                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-neutral-900 dark:text-white">
                    {pageTitle}
                </h1>
                <p className="mt-3 text-sm sm:text-base text-neutral-600 dark:text-neutral-400 max-w-lg mx-auto leading-relaxed">
                    {pageDescription}
                </p>

                {/* Quick Search */}
                <form onSubmit={handleSearchSubmit} className="mt-8 max-w-md mx-auto flex gap-2">
                    <div className="relative flex-1">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-400" />
                        <input
                            type="text"
                            placeholder="Search your records or accounts..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full h-10 pl-10 pr-4 text-xs rounded-xl border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-900 text-neutral-900 dark:text-white placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                        />
                    </div>
                    <Button
                        type="submit"
                        size="sm"
                        className="h-10 px-4 text-xs bg-primary hover:bg-primary/90 text-primary-foreground rounded-xl"
                    >
                        Search
                    </Button>
                </form>

                {/* Quick Navigation Cards */}
                <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto">
                    <Link
                        href={route('dashboard')}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 shadow-sm transition-all hover:scale-105 hover:border-emerald-500/50 hover:shadow-md group"
                    >
                        <LayoutDashboard className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mb-2 transition-transform group-hover:scale-110" />
                        <span className="text-xs font-bold text-neutral-900 dark:text-white">Dashboard</span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400">View balances</span>
                    </Link>

                    <Link
                        href={route('record.index')}
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 shadow-sm transition-all hover:scale-105 hover:border-emerald-500/50 hover:shadow-md group"
                    >
                        <Wallet className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mb-2 transition-transform group-hover:scale-110" />
                        <span className="text-xs font-bold text-neutral-900 dark:text-white">Transactions</span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400">All records</span>
                    </Link>

                    <Link
                        href="/"
                        className="flex flex-col items-center justify-center p-4 rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-900/60 shadow-sm transition-all hover:scale-105 hover:border-emerald-500/50 hover:shadow-md group"
                    >
                        <Home className="h-5 w-5 text-emerald-600 dark:text-emerald-400 mb-2 transition-transform group-hover:scale-110" />
                        <span className="text-xs font-bold text-neutral-900 dark:text-white">Homepage</span>
                        <span className="text-[10px] text-neutral-500 dark:text-neutral-400">Main landing</span>
                    </Link>
                </div>
            </div>

            {/* Footer */}
            <div className="text-center text-xs text-neutral-400 dark:text-neutral-500">
                &copy; {new Date().getFullYear()} WalletApp. All rights reserved.
            </div>
        </div>
    );
}
