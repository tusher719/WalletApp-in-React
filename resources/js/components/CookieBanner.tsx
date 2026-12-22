import { useEffect, useState } from 'react';
import { Cookie, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

const COOKIE_KEY = 'walletapp_cookie_consent';

export default function CookieBanner() {
    const [isOpen, setIsOpen] = useState(false);

    useEffect(() => {
        const consent = localStorage.getItem(COOKIE_KEY);
        if (!consent) {
            setIsOpen(true);
        }
    }, []);

    const handleAccept = () => {
        localStorage.setItem(COOKIE_KEY, 'accepted');
        setIsOpen(false);
    };

    const handleDecline = () => {
        localStorage.setItem(COOKIE_KEY, 'declined');
        setIsOpen(false);
    };

    if (!isOpen) return null;

    return (
        <aside
            aria-label="Cookie consent"
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 animate-slideUp"
        >
            <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-neutral-900/95 p-4 shadow-2xl backdrop-blur-md">
                <div className="flex items-start gap-3">
                    <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-400">
                        <Cookie className="h-5 w-5" />
                    </div>
                    <div className="flex-1 text-xs">
                        <p className="font-semibold text-neutral-900 dark:text-white">
                            We value your privacy & security
                        </p>
                        <p className="mt-1 text-neutral-600 dark:text-neutral-400 leading-relaxed">
                            We use cookies to preserve your theme preferences, session authentication, and optimize performance.
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                            <Button
                                size="sm"
                                onClick={handleAccept}
                                className="h-8 px-3 text-xs bg-primary hover:bg-primary/90 text-primary-foreground font-medium rounded-lg"
                            >
                                Accept All
                            </Button>
                            <Button
                                size="sm"
                                variant="outline"
                                onClick={handleDecline}
                                className="h-8 px-3 text-xs border-neutral-300 dark:border-neutral-700 text-neutral-700 dark:text-neutral-300 hover:bg-neutral-100 dark:hover:bg-neutral-800 rounded-lg"
                            >
                                Essential Only
                            </Button>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={handleDecline}
                        className="text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200 transition-colors p-1"
                        aria-label="Dismiss cookie banner"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </aside>
    );
}
