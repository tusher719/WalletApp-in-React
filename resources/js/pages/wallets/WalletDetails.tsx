import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { CalendarDays, CircleDot, FolderTree, Hash, Layers, Palette, Shapes, Sparkles, UserRound, X } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';

export function WalletDetails({ open, onClose, title, description, color, icon, status, children }: {
    open: boolean; onClose: () => void; title: string; description: string; color?: string;
    icon: ReactNode; status: string; children: ReactNode;
}) {
    return <Dialog open={open} onOpenChange={(next) => { if (!next) onClose(); }}>
        <DialogContent showCloseButton={false} style={{ '--detail-color': color || 'var(--primary)' } as CSSProperties}
            className="wallet-details flex max-h-[85vh] w-[calc(100%-2rem)] max-w-lg flex-col gap-0 overflow-hidden rounded-2xl p-0 sm:max-w-lg">
            <div className="wallet-details-header relative flex shrink-0 items-center gap-3 overflow-hidden border-b border-border px-4 py-4">
                <div className="wallet-details-icon relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white">{icon}</div>
                <div className="min-w-0 flex-1">
                    <DialogTitle className="truncate text-xl font-semibold tracking-tight">{title}</DialogTitle>
                    <DialogDescription className="text-xs">{description}</DialogDescription>
                </div>
                <span className={`relative inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium capitalize ${status === 'active' ? 'wallet-details-active' : 'border-border bg-muted text-muted-foreground'}`}>
                    <span className="h-1.5 w-1.5 rounded-full bg-current" />{status}
                </span>
                <button type="button" onClick={onClose} aria-label="Close" className="relative rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"><X className="h-4 w-4" /></button>
            </div>
            <div className="min-h-0 space-y-3 overflow-y-auto p-4">{children}</div>
        </DialogContent>
    </Dialog>;
}

export function DetailGrid({ children }: { children: ReactNode }) {
    return <div className="wallet-detail-grid relative grid grid-cols-2">{children}</div>;
}

export function DetailField({ label, children }: { label: string; children: ReactNode }) {
    const fields: Record<string, [typeof Layers, string]> = {
        Type: [Layers, '#3b82f6'], Nature: [Sparkles, '#a855f7'], Color: [Palette, '#ec4899'],
        Icon: [Shapes, '#f59e0b'], 'Created by': [UserRound, '#06b6d4'], Created: [CalendarDays, '#14b8a6'],
        'Parent category': [FolderTree, '#6366f1'], Slug: [Hash, '#8b5cf6'],
        Status: [CircleDot, '#10b981'], Email: [UserRound, '#0ea5e9'],
    };
    const [FieldIcon, color] = fields[label] || [CircleDot, '#64748b'];
    return <div className="flex min-h-12 min-w-0 items-center gap-2.5 px-3 py-2">
        <span className="wallet-detail-field-icon flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
            style={{ '--field-color': color } as CSSProperties}><FieldIcon className="h-3.5 w-3.5" /></span>
        <div className="min-w-0">
            <p className="text-xs text-muted-foreground">{label}</p>
            <div className="break-words text-sm font-semibold text-foreground">{children}</div>
        </div>
    </div>;
}

export function detailDate(value?: string) {
    if (!value) return 'N/A';
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

export function DetailColor({ color }: { color?: string }) {
    return <span className="inline-flex items-center gap-2 font-mono text-xs">
        <span className="h-4 w-4 rounded border border-border" style={{ backgroundColor: color || 'transparent' }} />{color || 'None'}
    </span>;
}
