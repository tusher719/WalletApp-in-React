import { router } from '@inertiajs/react';
import { useEffect, useState } from 'react';

/** True once something has been loading for a while, so that a quick answer does not flash a placeholder. */
export function useSlow(loading: boolean, after = 250) {
    const [slow, setSlow] = useState(false);
    useEffect(() => {
        if (!loading) return setSlow(false);
        const timer = window.setTimeout(() => setSlow(true), after);
        return () => window.clearTimeout(timer);
    }, [loading, after]);
    return loading && slow;
}

/** The address of another page that is taking long to open, or null. */
export function useSlowPage() {
    const [path, setPath] = useState<string | null>(null);
    useEffect(() => {
        const stopStart = router.on('start', ({ detail: { visit } }) => {
            const elsewhere = visit.method === 'get' && !visit.prefetch && !visit.async && visit.only.length === 0 && visit.url.pathname !== window.location.pathname;
            setPath(elsewhere ? visit.url.pathname : null);
        });
        const stopFinish = router.on('finish', () => setPath(null));
        return () => { stopStart(); stopFinish(); };
    }, []);
    return useSlow(path !== null) ? path : null;
}
