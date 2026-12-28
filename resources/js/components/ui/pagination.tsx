import { CollectionDropdown } from '@/pages/wallets/WalletCollection';
import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface PageLink { url: string | null; label: string; active: boolean }

const PER_PAGE = [10, 25, 50, 100, 200];

function PageStep({ url, label, children }: { url: string | null; label: string; children: ReactNode }) {
    if (!url) return <span aria-disabled="true" className="rec-page-step">{children}</span>;
    return <Link href={url} preserveState className="rec-page-step" aria-label={label}>{children}</Link>;
}

/** `links` as Laravel sends them: previous, the pages, next. */
export default function Pagination({ links, from, to, total, perPage, currentPage, lastPage }: {
    links: PageLink[]; from: number | null; to: number | null; total: number; perPage: number; currentPage: number; lastPage: number;
}) {
    if (total <= PER_PAGE[0]) return null;

    const changePerPage = (value: string) => {
        const url = new URL(window.location.href);
        url.searchParams.set('per_page', value);
        url.searchParams.delete('page');
        router.get(url.pathname + url.search, {}, { preserveState: true });
    };
    const pages = links.slice(1, -1);

    return <nav className="rec-pages" aria-label="Pages">
        <div>
            <span>{from}–{to} of {total}</span>
            <CollectionDropdown label="Records per page" prefix="Show" value={String(perPage)} onChange={changePerPage}
                options={[...new Set([...PER_PAGE, perPage])].sort((a, b) => a - b).map((count) => ({ value: String(count), label: String(count) }))} />
        </div>
        {lastPage > 1 && <div>
            <PageStep url={links[0].url} label="Previous page"><ChevronLeft aria-hidden="true" /></PageStep>
            <span className="rec-page-now">Page {currentPage} of {lastPage}</span>
            {pages.map((page, index) => page.url
                ? <Link key={index} href={page.url} preserveState className="rec-page" aria-current={page.active ? 'page' : undefined}>{page.label}</Link>
                : <span key={index} className="rec-page">…</span>)}
            <PageStep url={links[links.length - 1].url} label="Next page"><ChevronRight aria-hidden="true" /></PageStep>
        </div>}
    </nav>;
}
