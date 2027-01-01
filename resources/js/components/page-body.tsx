import { PageSkeleton } from '@/components/ui/skeleton';
import { useSlowPage } from '@/hooks/use-slow';
import type { ReactNode } from 'react';

const CARDS = ['/walletcat', '/walletsubcat', '/wallettags', '/wallets', '/transactions', '/colors', '/account/index', '/wallets/templates', '/wallet/budgets', '/wallet/goals', '/wallet/split', '/tasklists'];

const kindOf = (path: string) => (path === '/dashboard' || path === '/wallet/analytics' || path.startsWith('/account/activity') ? 'dashboard' as const : CARDS.includes(path) ? 'cards' as const : 'rows' as const);

/** The page, or the shape of the next one while that takes long to open. The old page is only hidden, because the visit can still fail. */
export default function PageBody({ children }: { children: ReactNode }) {
    const next = useSlowPage();
    return <>
        {next && <PageSkeleton kind={kindOf(next)} />}
        <div hidden={next !== null}>{children}</div>
    </>;
}
