import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/**
 * Scroll Back To Top Button
 * Appears only at the end of a long page, so it never covers content mid-scroll
 */
export default function ScrollToTopButton() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            const distanceToEnd = document.documentElement.scrollHeight - window.innerHeight - window.scrollY;
            setVisible(window.scrollY > 300 && distanceToEnd < 24);
        };

        window.addEventListener('scroll', toggleVisibility, { passive: true });
        toggleVisibility();

        return () => window.removeEventListener('scroll', toggleVisibility);
    }, []);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        });
    };

    return (
        <button type="button" onClick={scrollToTop} className="back-to-top" data-visible={visible} aria-hidden={!visible} tabIndex={visible ? 0 : -1}>
            <span className="back-to-top-icon">
                <ArrowUp size={15} strokeWidth={2.5} aria-hidden="true" />
            </span>
            Back to top
        </button>
    );
}
