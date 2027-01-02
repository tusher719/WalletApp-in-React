import { router } from '@inertiajs/react';
import { Wifi, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import '../../css/status-page.css';

/** Tells when the internet goes away and comes back. The page stays as it is, so nothing that was typed is lost. */
export default function OfflineNotice() {
    const [state, setState] = useState<'online' | 'offline' | 'back'>(() => navigator.onLine ? 'online' : 'offline');

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        const away = () => { clearTimeout(timer); setState('offline'); };
        const back = () => { setState('back'); timer = setTimeout(() => setState('online'), 3000); };
        window.addEventListener('offline', away);
        window.addEventListener('online', back);

        // A link that is clicked without internet does nothing by itself. Opened the plain way, the browser gets public/offline.html from public/sw.js.
        let link: string | null = null;
        const offStart = router.on('start', ({ detail: { visit } }) => {
            link = visit.method === 'get' && !visit.only.length && !visit.except.length && !visit.prefetch && !visit.async ? visit.url.href : null;
        });
        const offException = router.on('exception', () => {
            if (!link || navigator.onLine || !navigator.serviceWorker?.controller) return;
            location.href = link;
            return false;
        });
        return () => { clearTimeout(timer); window.removeEventListener('offline', away); window.removeEventListener('online', back); offStart(); offException(); };
    }, []);

    if (state === 'online') return null;
    return <div className={`offline-note${state === 'back' ? ' is-back' : ''}`} role="status">
        {state === 'back' ? <Wifi aria-hidden="true" /> : <WifiOff aria-hidden="true" />}
        {state === 'back' ? 'You are online again' : 'No internet. You can’t save until it is back.'}
    </div>;
}
