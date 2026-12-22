import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Link } from '@inertiajs/react';
import dayjs from 'dayjs';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { ItemIcon, StatusBadge } from './WalletCollection';

/** `transactionsUrl` is left out for items without transactions, where the list would be empty. */
export function WalletDetails({ title, description, color, icon, status, fields, transactionsUrl, children, onEdit, onDelete, onClose }: {
    title: string; description: string; color?: string; icon?: string; status: string;
    fields: [label: string, value: ReactNode][]; transactionsUrl?: string; children?: ReactNode;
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
            <div className="col-details-body">
                <dl>{fields.map(([label, value]) => value && <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
                {children}
            </div>
            <footer>
                {transactionsUrl && <Link href={transactionsUrl}>View transactions</Link>}
                <button type="button" onClick={onDelete}>Delete</button>
                <button type="button" onClick={onEdit}>Edit</button>
            </footer>
        </DialogContent>
    </Dialog>;
}

export const detailDate = (value?: string) => (value && dayjs(value).isValid() ? dayjs(value).format('D MMM YYYY') : '');
