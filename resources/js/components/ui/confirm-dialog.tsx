import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import type { ReactNode } from 'react';
import '../../../css/confirm-dialog.css';

/** Asks before something that cannot be undone. Say in `children` what will happen, not only "are you sure". */
export default function ConfirmDialog({ title, children, confirmLabel, danger = true, processing = false, onConfirm, onClose }: {
    title: string; children: ReactNode; confirmLabel?: string; danger?: boolean; processing?: boolean; onConfirm?: () => void; onClose: () => void;
}) {
    return (
        <Dialog open onOpenChange={(open) => !open && onClose()}>
            <DialogContent showCloseButton={false} className="confirm-dialog" role="alertdialog">
                <DialogTitle>{title}</DialogTitle>
                <DialogDescription asChild>
                    <div className="confirm-text">{children}</div>
                </DialogDescription>
                <footer>
                    <button type="button" onClick={onClose}>{onConfirm ? 'Cancel' : 'Close'}</button>
                    {onConfirm && (
                        <button type="button" data-confirm={danger ? 'danger' : 'default'} disabled={processing} onClick={onConfirm}>
                            {confirmLabel}
                        </button>
                    )}
                </footer>
            </DialogContent>
        </Dialog>
    );
}
