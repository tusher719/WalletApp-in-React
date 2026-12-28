import type { ReactNode } from 'react';

/** The filters beside the page. Only the fields scroll, so the reset button is always in reach. */
export default function FilterSide({ count, canReset, onReset, children }: { count: number; canReset: boolean; onReset: () => void; children: ReactNode }) {
    return <aside className="dash-panel rec-side" aria-label="Filters">
        <h2>Filters{count > 0 && <b aria-label={`${count} in use`}>{count}</b>}</h2>
        {children}
        <footer><button type="button" className="rec-button" disabled={!canReset} onClick={onReset}>Reset filters</button></footer>
    </aside>;
}
