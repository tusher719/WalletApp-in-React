import { useEffect, useRef, type ReactNode } from 'react';
import { RotateCcw, X } from 'lucide-react';
import IconPicker from '@/components/IconPicker';
import WalletColorPicker from './WalletColorPicker';
import IconDisplay from './Category/IconDisplay';
import TransactionSelect from './Records/components/Form/TransactionSelect';
import './Records/components/Modals/transaction-modal.css';
import './WalletFormUI.css';

export function WalletFormDialog({ open, onClose, title, description, icon, color, name, status, children, onSubmit, onReset, processing, submitLabel, onCreateAnother }: {
    open: boolean; onClose: () => void; title: string; description: string;
    icon: string; color: string; name: string; status: string; children: ReactNode;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; onReset: () => void;
    processing: boolean; submitLabel: string; onCreateAnother?: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
    const panel = useRef<HTMLDivElement>(null);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement as HTMLElement | null;
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        panel.current?.focus({ preventScroll: true });
        const keydown = (event: KeyboardEvent) => {
            if (event.key === 'Escape' && !event.defaultPrevented && !document.querySelector('.mantine-Modal-root')) closeRef.current();
        };
        document.addEventListener('keydown', keydown);
        return () => {
            document.body.style.overflow = oldOverflow;
            document.removeEventListener('keydown', keydown);
            previous?.focus({ preventScroll: true });
        };
    }, [open]);
    if (!open) return null;
    return (
        <div className="wallet-form-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
            <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wallet-form-title" className="wallet-form-dialog">
                <header className="wallet-form-header">
                    <div className="min-w-0">
                        <h2 id="wallet-form-title">{title}</h2>
                        <p>{description}</p>
                    </div>
                    <button type="button" className="wallet-form-close" aria-label="Close dialog" onClick={onClose}><X size={18} /></button>
                </header>
                <form onSubmit={(event) => {
                    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
                    if (submitter?.dataset.another && onCreateAnother) onCreateAnother(event);
                    else onSubmit(event);
                }} className="wallet-form-form">
                    <div className="wallet-form-body">
                        <div className="wallet-form-preview" style={{ '--preview-color': /^#[0-9a-f]{6}$/i.test(color) ? color : '#a855f7' } as React.CSSProperties}>
                            <span className="wallet-form-preview-icon"><IconDisplay iconName={icon} showTooltip={false} size="lg" /></span>
                            <div className="min-w-0 flex-1">
                                <span className="wallet-form-preview-label">Preview</span>
                                <div className="truncate font-semibold">{name.trim() || 'Untitled'}</div>
                            </div>
                            <span className="wallet-form-preview-status">{status}</span>
                        </div>
                        {children}
                    </div>
                    <footer className="wallet-form-footer">
                        <div className="wallet-form-footer-actions">
                            <button type="button" className="wallet-form-secondary" onClick={onReset}><RotateCcw size={15} /> Reset</button>
                            <button type="button" className="wallet-form-secondary" onClick={onClose}>Cancel</button>
                            {onCreateAnother && <button type="submit" data-another="true" className="wallet-form-secondary" disabled={processing}>Create another</button>}
                        </div>
                        <button type="submit" className="wallet-form-submit" disabled={processing}>{processing ? 'Saving…' : submitLabel}</button>
                    </footer>
                </form>
            </div>
        </div>
    );
}

export function WalletField({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return <div className="wallet-form-field"><div className="wallet-form-label">{label}</div>{children}{error && <p className="wallet-form-error">{error}</p>}</div>;
}

export function WalletName({ value, onChange, error, placeholder }: { value: string; onChange: (value: string) => void; error?: string; placeholder: string }) {
    return <WalletField label="Name" error={error}><input className="wallet-form-input" aria-label="Name" value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></WalletField>;
}

export function WalletSelect({ label, value, onChange, options, error }: {
    label: string; value: string; onChange: (value: string) => void; options: { value: string | number; label: string }[]; error?: string;
}) {
    return <WalletField label={label} error={error}><TransactionSelect label={label} value={value} onChange={onChange} options={options}
        placeholder={`Choose ${label.toLowerCase()}`} searchPlaceholder={`Search ${label.toLowerCase()}...`} /></WalletField>;
}

export const natureOptions = ['none', 'want', 'need', 'must'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
export const typeOptions = ['expense', 'income', 'transfer'].map(value => ({ value, label: value[0].toUpperCase() + value.slice(1) }));

export function WalletStatus({ value, onChange, archive = false, error }: { value: string; onChange: (value: string) => void; archive?: boolean; error?: string }) {
    const options = archive ? ['active', 'inactive', 'archive'] : ['active', 'inactive'];
    return <WalletSelect label="Status" value={value} onChange={onChange} error={error}
        options={options.map(option => ({ value: option, label: option[0].toUpperCase() + option.slice(1) }))} />;
}

export function WalletAppearance({ icon, color, onIcon, onColor, recentColors = [], iconError, colorError }: {
    icon: string; color: string; onIcon: (value: string) => void; onColor: (value: string) => void;
    recentColors?: string[]; iconError?: string; colorError?: string;
}) {
    return <div className="wallet-form-appearance">
        <div className="wallet-form-section-title">Appearance</div>
        <div className="wallet-form-grid">
            <div><IconPicker compact label="Icon" selectedIcon={icon} onSelectIcon={onIcon} error={iconError} /></div>
            <WalletColorPicker value={color} onChange={onColor} error={colorError} recentColors={recentColors} />
        </div>
    </div>;
}
