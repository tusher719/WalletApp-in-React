import { useSyncExternalStore } from 'react';
import { version } from '../../../package.json';

export { version };

const KEY = 'wallet-seen-version';
const listeners = new Set<() => void>();

const seen = () => {
    try {
        return localStorage.getItem(KEY) === version;
    } catch {
        return true; // without storage the mark would never go away
    }
};

/** What is new in this version has been read on this device. */
export function markVersionSeen() {
    try {
        localStorage.setItem(KEY, version);
    } catch {
        return;
    }
    listeners.forEach((listener) => listener());
}

/** Whether this version is still new to the user on this device. */
export const useIsNewVersion = () => !useSyncExternalStore((listener) => { listeners.add(listener); return () => listeners.delete(listener); }, seen, () => true);
