import { Wallet } from 'lucide-react';
import { Head } from '@inertiajs/react';

const TEXT: Record<number, [title: string, text: string]> = {
    403: ['This is not yours to open', 'The page belongs to another account, or you are not allowed to see it.'],
    404: ['Page not found', 'It may have been deleted, or the address is not right. Your data is safe.'],
    500: ['Something went wrong', 'The page could not be opened. Please try again in a moment.'],
    503: ['Back in a moment', 'The app is being updated. Please try again in a few minutes.'],
};

/** Shown by bootstrap/app.php. Plain links, because the page can't count on anything but its status. */
export default function ErrorPage({ status = 404 }: { status?: number }) {
    const [title, text] = TEXT[status] ?? TEXT[500];
    return <main className="grid min-h-dvh place-items-center bg-background p-6 text-foreground">
        <Head title={title} />
        <div className="max-w-md text-center">
            <span className="mx-auto mb-6 grid h-12 w-12 place-items-center rounded-xl bg-primary text-primary-foreground"><Wallet className="h-6 w-6" /></span>
            <p className="text-sm text-muted-foreground">Error {status}</p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-muted-foreground">{text}</p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
                <a href="/dashboard" className="inline-flex min-h-10 items-center rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">Go to the dashboard</a>
                <button type="button" onClick={() => history.back()} className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border px-4 text-sm font-semibold">Go back</button>
            </div>
        </div>
    </main>;
}
