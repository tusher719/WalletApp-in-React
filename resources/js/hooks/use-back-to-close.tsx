import { useEffect, useRef } from 'react';

let panel: (() => void) | null = null;
let skips = 0;

/**
 * Takes the steps back that belong to a panel, so that the page does not react to them.
 * Must be called before Inertia starts: listeners on the window run in the order they were added.
 */
export function watchBackButton() {
    window.addEventListener('popstate', (event) => {
        if (skips > 0) skips--;
        else if (panel) {
            const close = panel;
            panel = null;
            close();
        } else return;
        event.stopImmediatePropagation();
    });
}

/** Lets the back button of a phone close an open panel instead of leaving the page. Links in the panel need `replace`. */
export function useBackToClose(onClose: () => void) {
    const close = useRef(onClose);
    useEffect(() => { close.current = onClose; });

    useEffect(() => {
        const path = window.location.pathname;
        const own = () => close.current();
        panel = own;
        window.history.pushState(window.history.state, '', window.location.href);
        return () => {
            if (panel !== own) return;
            panel = null;
            // Closed in another way: take back the step that was added. After a link that step is the new page.
            if (window.location.pathname === path) {
                skips++;
                window.history.back();
            }
        };
    }, []);
}
