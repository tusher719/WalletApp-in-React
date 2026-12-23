import { formatDate } from '@/lib/preferences';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { ItemIcon, StatusBadge } from './WalletCollection';

/** `transactionsUrl` is left out for items without transactions, where the list would be empty. `summary` stays in place while the rest scrolls. */
export function WalletDetails({ title, description, color, icon, status, fields, summary, transactionsUrl, action, children, onEdit, onDelete, onClose }: {
    title: string; description: string; color?: string; icon?: string; status: string;
    fields?: [label: string, value: ReactNode][]; summary?: ReactNode; transactionsUrl?: string; action?: ReactNode; children?: ReactNode;
    onEdit: () => void; onDelete: () => void; onClose: () => void;
}) {
    return <Dialog open onOpenChange={(open) => !open && onClose()}>
        <DialogContent showCloseButton={false} className="col-details">
            <header>
                <ItemIcon icon={icon} color={color} />
                <div>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{description}</DialogDescription>
                </div>
                <StatusBadge status={status} />
                <button type="button" className="col-details-close" aria-label="Close" onClick={onClose}><X aria-hidden="true" /></button>
            </header>
            {summary}
            <div className="col-details-body">
                {fields && <dl>{fields.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
                {children}
            </div>
            <footer>
                {transactionsUrl && <Link href={transactionsUrl}>View transactions</Link>}
                {action}
                <button type="button" onClick={onDelete}>Delete</button>
                <button type="button" onClick={onEdit}>Edit</button>
            </footer>
        </DialogContent>
    </Dialog>;
}

export const detailDate = (value?: string) => (value && dayjs(value).isValid() ? formatDate(value) : '');
