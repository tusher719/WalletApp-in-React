import { Link, usePage } from '@inertiajs/react';
import { Palette, ShieldCheck, UserRound } from 'lucide-react';
import { type PropsWithChildren } from 'react';
import '../../../css/settings.css';
import ProfileHero from './ProfileHero';

const tabs = [
    { title: 'Profile', href: '/settings/profile', icon: UserRound },
    { title: 'Security', href: '/settings/password', icon: ShieldCheck },
    { title: 'Appearance', href: '/settings/appearance', icon: Palette },
];

export default function SettingsLayout({ children }: PropsWithChildren) {
    const path = usePage().url.split('?')[0];

    return (
        <div className="settings">
            <div className="settings-card settings-hero">
                <ProfileHero />
                <nav className="settings-tabs" aria-label="Settings">
                    {tabs.map((tab) => (
                        <Link key={tab.href} href={tab.href} prefetch preserveScroll aria-current={path === tab.href ? 'page' : undefined}>
                            <tab.icon aria-hidden="true" />
                            {tab.title}
                        </Link>
                    ))}
                </nav>
            </div>
            {children}
        </div>
    );
}
