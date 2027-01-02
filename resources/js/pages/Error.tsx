import StatusScene from '@/components/StatusScene';
import { Head } from '@inertiajs/react';
import { useEffect, useState } from 'react';

const TEXT: Record<number, [title: string, text: string]> = {
    403: ['This is not yours to open', 'The page belongs to another account, or you are not allowed to see it.'],
    404: ['Page not found', 'It may have been deleted, or the address is not right. Your data is safe.'],
    500: ['Something went wrong', 'The page could not be opened. Please try again in a moment.'],
    503: ['Back in a moment', 'The app is being updated. This takes a minute or two, and your data is safe.'],
};

/** Looks every few seconds whether the update is over, and then opens the page that was asked for. */
function UpdateCheck() {
    const [done, setDone] = useState(false);

    useEffect(() => {
        let timer: ReturnType<typeof setTimeout>;
        let here = true;
        const look = async () => {
            // Any answer but "being updated" will do. Signed in, this address only sends on.
            const over = await fetch('/login', { method: 'HEAD', redirect: 'manual', cache: 'no-store' }).then((answer) => answer.type === 'opaqueredirect' || answer.ok, () => false);
            if (!here) return;
            if (over) setDone(true);
            timer = setTimeout(over ? () => location.reload() : look, over ? 900 : 8000);
        };
        timer = setTimeout(look, 8000);
        return () => { here = false; clearTimeout(timer); };
    }, []);

    return <div role="status">
        <div className={`status-bar${done ? ' is-done' : ''}`} />
        <p className="status-check">{done ? 'The app is back. Opening your page…' : 'This page opens by itself when the update is done.'}</p>
    </div>;
}

/** Shown by bootstrap/app.php. Plain links, because the page can't count on anything but its status. */
export default function ErrorPage({ status = 404 }: { status?: number }) {
    const [title, text] = TEXT[status] ?? TEXT[500];
    const again = status === 500 || status === 503;
    return <main className="status-page">
        <Head title={title} />
        <div>
            <StatusScene status={status} />
            {status !== 404 && <p className="status-code">Error {status}</p>}
            <h1>{title}</h1>
            <p>{text}</p>
            {status === 503 && <UpdateCheck />}
            <div className="status-actions">
                {again && <button type="button" className="is-main" onClick={() => location.reload()}>Try again</button>}
                {status !== 503 && <a href="/dashboard" className={again ? undefined : 'is-main'}>Go to the dashboard</a>}
                {!again && <button type="button" onClick={() => history.back()}>Go back</button>}
            </div>
        </div>
    </main>;
}
