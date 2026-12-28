import { notifications } from '@mantine/notifications';
import { CircleCheck, CircleX, Info, TriangleAlert, Undo2, type LucideIcon } from 'lucide-react';

type Tone = 'good' | 'bad' | 'info' | 'warn';

interface Action { label: string; onClick: () => void }

const ICONS: Record<Tone, LucideIcon> = { good: CircleCheck, bad: CircleX, info: Info, warn: TriangleAlert };
const classNames = { root: 'ui-toast', icon: 'ui-toast-icon', body: 'ui-toast-body', title: 'ui-toast-title', description: 'ui-toast-text', closeButton: 'ui-toast-close' };

function show(tone: Tone, title: string, message?: string, action?: Action) {
    const Icon = ICONS[tone];
    // Something to press or to read needs more time than "Saved".
    const time = action ? 8000 : tone === 'bad' ? 6000 : message ? 5000 : 3500;
    const id = crypto.randomUUID?.() ?? String(Math.random());
    notifications.show({
        id, title, autoClose: time, withAutoCloseProgress: !!action, icon: <Icon aria-hidden="true" />, classNames, 'data-tone': tone,
        closeButtonProps: { 'aria-label': 'Close' },
        message: !message && !action ? '' : <>
            {message}
            {action && <div><button type="button" className="ui-toast-action" onClick={() => { notifications.hide(id); action.onClick(); }}><Undo2 aria-hidden="true" />{action.label}</button></div>}
        </>,
    } as Parameters<typeof notifications.show>[0]);
}

export const notify = {
    success: (title: string, message?: string) => show('good', title, message),
    error: (title: string, message?: string) => show('bad', title, message),
    info: (title: string, message?: string) => show('info', title, message),
    warning: (title: string, message?: string) => show('warn', title, message),
    /** Says what was done, with a button that takes it back. */
    undo: (title: string, onUndo: () => void) => show('good', title, undefined, { label: 'Undo', onClick: onUndo }),
};
