import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import ScrollProgressLine from './ScrollProgressLine';

/**
 * Scroll Back To Top Button
 * Appears after a little scrolling and stays until the top is reached
 */
export default function ScrollToTopButton() {
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const toggleVisibility = () => {
            setVisible(window.scrollY > 200);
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
            <ScrollProgressLine />
            <span className="back-to-top-icon">
                <ArrowUp size={15} strokeWidth={2.5} aria-hidden="true" />
            </span>
            <span className="back-to-top-text">Back to top</span>
        </button>
    );
}
