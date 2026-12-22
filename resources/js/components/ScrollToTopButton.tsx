import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Scroll Back To Top Button
 * Appears when user scrolls past 300px and smoothly scrolls back to the top
 */
export default function ScrollToTopButton() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            if (window.scrollY > 300) {
                setVisible(true);
            } else {
                setVisible(false);
            }
        };

        window.addEventListener('scroll', toggleVisibility, { passive: true });
        toggleVisibility();

        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth',
        });
    };

    if (!visible) return null;

    return (
        <button
            type="button"
            onClick={scrollToTop}
            className="fixed bottom-6 right-6 z-40 flex h-10 w-10 items-center justify-center rounded-full bg-neutral-900/90 dark:bg-white/90 text-white dark:text-neutral-900 shadow-xl backdrop-blur-md transition-all hover:scale-110 active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-500 hover:bg-emerald-600 dark:hover:bg-emerald-400 dark:hover:text-white"
            aria-label="Scroll back to top"
            title="Back to top"
        >
            <ArrowUp className="h-5 w-5" />
        </button>
    );
}
