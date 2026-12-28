import AppLogoIcon from '@/components/app-logo-icon';
import { type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import { type PropsWithChildren, useState } from 'react';
import '../../../css/auth-layout.css';

interface AuthLayoutProps {
    title?: string;
    description?: string;
}

interface AuthVisual {
    image: string;
    badge: string;
    title: string;
    description: string;
}

const AUTH_VISUALS: AuthVisual[] = [
    {
        image: '/images/auth/auth-1.jpg',
        badge: 'Transactions',
        title: 'A clearer view of daily spending.',
        description: 'Record income and expenses, then find transactions by category or tag.',
    },
    {
        image: '/images/auth/auth-2.jpg',
        badge: 'Budgets',
        title: 'Keep your monthly budget on track.',
        description: 'Set spending limits for each category and follow your progress throughout the month.',
    },
    {
        image: '/images/auth/auth-3.jpg',
        badge: 'Accounts',
        title: 'See all your accounts in one place.',
        description: 'Track balances across cash, bank and mobile banking accounts.',
    },
    {
        image: '/images/auth/auth-4.jpg',
        badge: 'Account activity',
        title: 'Keep track of cash and cards.',
        description: 'Review account activity and see how transfers affect your balances.',
    },
    {
        image: '/images/auth/auth-5.jpg',
        badge: 'Planning',
        title: 'Plan for regular expenses.',
        description: 'Organise recurring transactions and review your spending history.',
    },
];

export default function AuthSplitLayout({ children, title, description }: PropsWithChildren<AuthLayoutProps>) {
    const { name } = usePage<SharedData>().props;
    const [selectedIndex, setSelectedIndex] = useState(0);
    const visual = AUTH_VISUALS[selectedIndex];

    return (
        <main className="auth-layout">
            <aside className="auth-gallery" aria-label="Wallet features">
                <div className="auth-gallery-image" style={{ backgroundImage: `url('${visual.image}')` }} />
                <div className="auth-gallery-content">
                    <p className="auth-gallery-label">WalletApp / Features</p>
                    <h2>{visual.title}</h2>
                    <p className="auth-gallery-description">{visual.description}</p>
                    <nav className="auth-gallery-nav" aria-label="Feature slides">
                        {AUTH_VISUALS.map((slide, index) => (
                            <button
                                key={slide.image}
                                type="button"
                                aria-label={`Show feature ${index + 1}: ${slide.badge}`}
                                aria-current={index === selectedIndex ? 'true' : undefined}
                                onClick={() => setSelectedIndex(index)}
                            >
                                <span />
                            </button>
                        ))}
                    </nav>
                </div>
            </aside>

            <section className="auth-form-panel">
                <header className="auth-panel-header">
                    <Link href={route('home')} className="auth-brand">
                        <span className="auth-brand-icon">
                            <AppLogoIcon className="size-5 fill-current" />
                        </span>
                        <span className="auth-brand-copy">
                            <span>{name || 'WalletApp'}</span>
                            <span className="auth-brand-description">Personal finance</span>
                        </span>
                    </Link>
                </header>

                <div className="auth-form-content">
                    <div className="auth-form-heading">
                        <h1>{title}</h1>
                        {description && <p>{description}</p>}
                    </div>
                    {children}
                </div>

                <footer className="auth-panel-footer">
                    <span>&copy; {new Date().getFullYear()} {name || 'WalletApp'}</span>
                    <Link href={route('home')} className="auth-footer-link">
                        Back to home
                    </Link>
                </footer>
            </section>
        </main>
    );
}
