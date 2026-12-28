import { useState } from 'react';

const KEY = 'wallet-nav-closed';

function read(): string[] {
    try {
        const closed = JSON.parse(localStorage.getItem(KEY) ?? '[]');
        return Array.isArray(closed) ? closed : [];
    } catch {
        return [];
    }
}

/** Whether a group of the menu is open. The browser remembers the ones that were closed. */
export function useNavGroup(title: string) {
    const [open, setOpen] = useState(() => !read().includes(title));
    const change = (next: boolean) => {
        setOpen(next);
        try {
            localStorage.setItem(KEY, JSON.stringify([...read().filter((name) => name !== title), ...(next ? [] : [title])]));
        } catch {
            // Without storage the choice lasts until the page closes.
        }
    };
    return [open, change] as const;
}
