import AppLogoIcon from '@/components/app-logo-icon';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { type PropsWithChildren, useEffect, useState } from 'react';
import { RefreshCw, Sparkles, Star } from 'lucide-react';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

interface AuthVisual {
    image: string;
    badge: string;
    category: string;
    title: string;
    description: string;
    quote: {
        message: string;
        author: string;
    };
    highlights: string[];
}

const AUTH_VISUALS: AuthVisual[] = [
    {
        image: '/images/auth/auth-1.jpg',
        badge: 'Focused Productivity',
        category: 'Clean Desk & Financial Clarity',
        title: 'Minimalist habits for lasting financial peace.',
        description: 'Track daily expenses, categorize transactions effortlessly, and maintain a calm, organized workflow.',
        quote: {
            message: 'Beware of little expenses. A small leak will sink a great ship.',
            author: 'Benjamin Franklin',
        },
        highlights: ['✦ Quick Logging', '✦ Clean Dashboard', '✦ Zero Clutter'],
    },
    {
        image: '/images/auth/auth-2.jpg',
        badge: 'Smooth Money Flow',
        category: 'Fluid Budget Planning',
        title: 'Let your budget guide your goals seamlessly.',
        description: 'Set realistic monthly category budgets, watch real-time progress bars, and avoid surprises.',
        quote: {
            message: 'A budget is telling your money where to go instead of wondering where it went.',
            author: 'Dave Ramsey',
        },
        highlights: ['✦ Dynamic Budgets', '✦ Auto Calculations', '✦ Trend Analysis'],
    },
    {
        image: '/images/auth/auth-3.jpg',
        badge: 'Tranquil Living',
        category: 'Serene Architecture & Growth',
        title: 'Create space for what truly matters in life.',
        description: 'Simplify your multi-account management with clean visual analytics and mindful financial tracking.',
        quote: {
            message: 'Do not save what is left after spending, but spend what is left after saving.',
            author: 'Warren Buffett',
        },
        highlights: ['✦ Multi-Accounts', '✦ Visual Graphs', '✦ Savings Growth'],
    },
    {
        image: '/images/auth/auth-4.jpg',
        badge: 'Fintech Precision',
        category: 'Sleek Modern Wallet',
        title: 'Precision control across all your cards and cash.',
        description: 'Monitor cash, bank transfers, credit cards, and mobile banking all in one unified, secure platform.',
        quote: {
            message: 'Financial freedom is available to those who learn about it and work for it.',
            author: 'Robert Kiyosaki',
        },
        highlights: ['✦ Bank-Grade Security', '✦ Multiple Currencies', '✦ Instant Export'],
    },
    {
        image: '/images/auth/auth-5.jpg',
        badge: 'Calm Horizon',
        category: 'Long-Term Financial Peace',
        title: 'Smooth horizons for your personal wealth.',
        description: 'Plan for the future with confidence, track recurring bills, and achieve your financial milestones.',
        quote: {
            message: 'The secret of getting ahead is getting started.',
            author: 'Mark Twain',
        },
        highlights: ['✦ Target Tracking', '✦ Recurring Schedules', '✦ History Archives'],
    },
];

export default function AuthSplitLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    const { name, quote: pageQuote } = usePage<SharedData>().props;

    // Changes on every page refresh / initial load
    const [selectedIndex, setSelectedIndex] = useState(0);

    useEffect(() => {
        // Pick a random simple visual on every page load or refresh
        const randomIndex = Math.floor(Math.random() * AUTH_VISUALS.length);
        setSelectedIndex(randomIndex);
    }, []);

    const visual = AUTH_VISUALS[selectedIndex] || AUTH_VISUALS[0];
    const displayQuote = pageQuote?.message ? pageQuote : visual.quote;

    const handleCycleVisual = (e: React.MouseEvent) => {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % AUTH_VISUALS.length);
    };

    return (
        <div className="relative grid min-h-screen w-full flex-col items-center justify-center lg:max-w-none lg:grid-cols-2 lg:px-0 bg-background">
            {/* Left Panel: Clean, modern Auth Form */}
            <div className="flex min-h-screen w-full flex-col justify-between p-6 sm:p-10 lg:p-14">
                {/* Header branding on form side */}
                <div className="flex items-center justify-between">
                    <Link
                        href={route('home')}
                        className="flex items-center gap-2.5 text-base font-bold text-neutral-900 dark:text-white group"
                    >
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/10 text-primary dark:bg-primary/20 transition-transform group-hover:scale-105">
                            <AppLogoIcon className="h-5 w-5 fill-current text-primary" />
                        </div>
                        <span className="tracking-tight text-lg font-bold">{name || 'WalletApp'}</span>
                    </Link>

                    <Link
                        href={route('home')}
                        className="text-xs font-semibold text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white transition-colors"
                    >
                        ← Back to Home
                    </Link>
                </div>

                {/* Form Content */}
                <div className="mx-auto flex w-full flex-col justify-center space-y-6 sm:w-[380px] my-auto py-8">
                    <div className="flex flex-col space-y-2 text-left">
                        <h1 className="text-2xl font-bold tracking-tight text-neutral-900 dark:text-white">
                            {title}
                        </h1>
                        {description && (
                            <p className="text-sm text-neutral-500 dark:text-neutral-400">{description}</p>
                        )}
                    </div>
                    {children}
                </div>

                {/* Footer copyright */}
                <div className="text-xs text-neutral-400 dark:text-neutral-500 text-center sm:text-left">
                    &copy; {new Date().getFullYear()} {name || 'WalletApp'}. All rights reserved.
                </div>
            </div>

            {/* Right Panel: Clean, Simple Visual Showcase (Randomizes on every refresh) */}
            <div className="relative hidden h-full min-h-screen flex-col justify-between overflow-hidden p-10 text-white lg:flex border-l border-neutral-200/20 dark:border-neutral-800/40">
                {/* Background Image Layer with smooth fade */}
                <div
                    key={visual.image}
                    className="absolute inset-0 bg-cover bg-center transition-all duration-700 scale-100 animate-fadeIn"
                    style={{
                        backgroundImage: `url('${visual.image}')`,
                    }}
                />

                {/* Dark Gradient Overlay for high text readability */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-black/35 backdrop-blur-[0.5px]" />

                {/* Top Badge & Shuffle Trigger */}
                <div className="relative z-20 flex items-center justify-between">
                    <div className="flex items-center gap-2 rounded-full bg-black/40 px-3.5 py-1.5 backdrop-blur-md border border-white/10">
                        <Sparkles className="h-4 w-4 text-emerald-400" />
                        <span className="text-xs font-semibold text-emerald-300">{visual.badge}</span>
                    </div>

                    <button
                        type="button"
                        onClick={handleCycleVisual}
                        title="Change image"
                        className="group flex items-center gap-1.5 rounded-full bg-black/40 px-3 py-1 text-xs font-medium text-neutral-300 backdrop-blur-md border border-white/10 transition-colors hover:bg-black/60 hover:text-white"
                    >
                        <RefreshCw className="h-3 w-3 transition-transform group-hover:rotate-180" />
                        <span>Shuffle</span>
                    </button>
                </div>

                {/* Center Content & Features */}
                <div className="relative z-20 my-auto flex flex-col gap-4 max-w-md">
                    <div className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-400 backdrop-blur-sm border border-emerald-500/30">
                        {visual.category}
                    </div>
                    <h2 className="text-3xl font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                        {visual.title}
                    </h2>
                    <p className="text-sm text-neutral-200 leading-relaxed drop-shadow-sm">
                        {visual.description}
                    </p>

                    <div className="flex flex-wrap gap-2.5 pt-2">
                        {visual.highlights.map((highlight, idx) => (
                            <span
                                key={idx}
                                className="rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-white backdrop-blur-md border border-white/15 shadow-sm"
                            >
                                {highlight}
                            </span>
                        ))}
                    </div>
                </div>

                {/* Bottom Quote & Trust Badge Card */}
                <div className="relative z-20 flex flex-col gap-3">
                    <div className="rounded-2xl bg-white/10 p-5 backdrop-blur-md border border-white/15 shadow-2xl">
                        <div className="flex items-center gap-1 text-amber-400 mb-2">
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            <Star className="h-3.5 w-3.5 fill-amber-400" />
                            <span className="text-[11px] font-semibold text-neutral-200 ml-1.5">
                                Trusted personal wallet
                            </span>
                        </div>
                        <blockquote className="space-y-1">
                            <p className="text-sm font-medium text-white leading-snug">
                                &ldquo;{displayQuote.message}&rdquo;
                            </p>
                            <footer className="text-xs text-emerald-300 font-medium">
                                — {displayQuote.author}
                            </footer>
                        </blockquote>
                    </div>

                    {/* Subtle Dots Indicator */}
                    <div className="flex items-center justify-center gap-1.5 pt-1">
                        {AUTH_VISUALS.map((_, idx) => (
                            <button
                                key={idx}
                                type="button"
                                onClick={() => setSelectedIndex(idx)}
                                className={`h-1.5 rounded-full transition-all duration-300 ${
                                    idx === selectedIndex
                                        ? 'w-6 bg-emerald-400'
                                        : 'w-1.5 bg-white/40 hover:bg-white/70'
                                }`}
                                aria-label={`View slide ${idx + 1}`}
                            />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
