import { useEffect, useState } from 'react';

/**
 * Scroll Progress Bar
 * Displays reading/scroll depth progress fixed at the top of the viewport
 */
export default function ScrollProgressBar() {
    const [progress, setProgress] = useState(0);

    useEffect(() => {
        const handleScroll = () => {
            const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
            if (totalHeight > 0) {
                const currentProgress = (window.scrollY / totalHeight) * 100;
                setProgress(Math.min(100, Math.max(0, currentProgress)));
            } else {
                setProgress(0);
            }
        };

        window.addEventListener('scroll', handleScroll, { passive: true });
        handleScroll();

        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    if (progress <= 0) return null;

    return (
        <div
            className="fixed top-0 left-0 right-0 h-[3px] z-[100] pointer-events-none transition-all duration-150"
            style={{
                background: 'linear-gradient(90deg, #10b981 0%, #06b6d4 50%, #3b82f6 100%)',
                width: `${progress}%`,
                boxShadow: '0 0 8px rgba(16, 185, 129, 0.6)',
            }}
            role="progressbar"
            aria-valuenow={Math.round(progress)}
            aria-valuemin={0}
            aria-valuemax={100}
        />
    );
}
