import { useEffect, useRef } from 'react';

const FOLLOW_MS = 90;

/** The line around the "Back to top" button that shows how far down the page is. It glides to its place on every frame, without rendering React. */
export default function ScrollProgressLine() {
    const line = useRef<SVGRectElement>(null);

    useEffect(() => {
        const page = document.documentElement;
        let shown = 0;
        let last = 0;
        let frame = 0;

        const draw = (now: number) => {
            const length = page.scrollHeight - window.innerHeight;
            const target = length > 0 ? Math.min(1, Math.max(0, window.scrollY / length)) : 0;
            const still = page.classList.contains('reduce-motion') || window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            // The same speed on a 60 Hz and a 144 Hz screen.
            shown += (target - shown) * (1 - Math.exp(-Math.max(0, now - last) / FOLLOW_MS));
            if (still || Math.abs(target - shown) < 0.0005) shown = target;
            last = now;

            if (line.current) line.current.style.strokeDasharray = `${shown} 2`;
            frame = shown === target ? 0 : requestAnimationFrame(draw);
        };
        const start = () => {
            if (frame) return;
            last = performance.now();
            frame = requestAnimationFrame(draw);
        };

        // The page also gets longer or shorter without scrolling, when a list loads or a filter is set.
        const size = new ResizeObserver(start);
        size.observe(document.body);
        window.addEventListener('scroll', start, { passive: true });
        window.addEventListener('resize', start);

        return () => {
            cancelAnimationFrame(frame);
            size.disconnect();
            window.removeEventListener('scroll', start);
            window.removeEventListener('resize', start);
        };
    }, []);

    return <svg className="back-to-top-line" aria-hidden="true"><rect ref={line} pathLength={1} /></svg>;
}
