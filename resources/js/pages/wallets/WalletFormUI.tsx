import { useEffect, useRef, type ReactNode } from 'react';
import { RotateCcw, X } from 'lucide-react';
import IconPicker from '@/components/IconPicker';
import WalletColorPicker from './WalletColorPicker';
import { CollectionDropdown, ItemIcon, StatusBadge } from './WalletCollection';
import TransactionSelect from './Records/components/Form/TransactionSelect';
import './Records/components/Modals/transaction-modal.css';
import './WalletFormUI.css';

export function WalletFormDialog({ open, onClose, title, description, icon, color, name = '', caption, status = 'active', children, onSubmit, onReset, processing, submitLabel, onCreateAnother, footer }: {
    open: boolean; onClose: () => void; title: string; description: string;
    /** The icon sits beside the title, as it will look. With a `caption` it gets a row of its own, with the name of what the form is about. */
    icon?: string; color?: string; name?: string; caption?: ReactNode; status?: string; children: ReactNode;
    onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; onReset: () => void;
    processing: boolean; submitLabel: string; onCreateAnother?: (event: React.FormEvent<HTMLFormElement>) => void;
    /** Other buttons than the usual ones, for a form in steps. */
    footer?: ReactNode;
}) {
    const panel = useRef<HTMLDivElement>(null);
    const form = useRef<HTMLFormElement>(null);
    const another = useRef(false);
    const closeRef = useRef(onClose);
    closeRef.current = onClose;
    useEffect(() => {
        if (!open) return;
        const previous = document.activeElement as HTMLElement | null;
        const oldOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        // Focusing a field on a phone would open the keyboard over the form.
        const name = matchMedia('(hover: hover)').matches ? panel.current?.querySelector<HTMLElement>('input[data-autofocus]') : null;
        (name ?? panel.current)?.focus({ preventScroll: true });
        const keydown = (event: KeyboardEvent) => {
            // The icon and color pickers open on top and handle their own keys.
            if (event.defaultPrevented || document.querySelector('.mantine-Modal-content, .wallet-color-dialog')) return;
            if (event.key === 'Escape') closeRef.current();
            if (event.key !== 'Tab' || !panel.current) return;
            const items = Array.from(panel.current.querySelectorAll<HTMLElement>('button, input, textarea, select, a[href]'))
                .filter((item) => !item.matches(':disabled, [tabindex="-1"], [type="radio"]:not(:checked)') && item.offsetParent);
            const [first, last] = [items[0], items[items.length - 1]];
            const active = document.activeElement;
            const inside = panel.current.contains(active) && active !== panel.current;
            if (event.shiftKey ? active === first || !inside : active === last || !inside) {
                event.preventDefault();
                (event.shiftKey ? last : first)?.focus();
            }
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
        <div className="wallet-form-backdrop">
            <div ref={panel} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="wallet-form-title" className="wallet-form-dialog">
                <header className="wallet-form-header">
                    {icon !== undefined && !caption && <ItemIcon icon={icon} color={color} />}
                    <div className="min-w-0 flex-1">
                        <h2 id="wallet-form-title">{title}{!caption && <StatusBadge status={status} />}</h2>
                        <p>{description}</p>
                    </div>
                    <button type="button" className="wallet-form-close" aria-label="Close dialog" onClick={onClose}><X size={18} /></button>
                </header>
                <form ref={form} onSubmit={(event) => {
                    const createAnother = another.current;
                    another.current = false;
                    if (createAnother && onCreateAnother) onCreateAnother(event);
                    else onSubmit(event);
                }} className="wallet-form-form">
                    <div className="wallet-form-body">
                        {icon !== undefined && caption && <div className="wallet-form-preview">
                            <ItemIcon icon={icon} color={color} />
                            <div className="min-w-0 flex-1">
                                <span className="wallet-form-preview-label">{caption}</span>
                                <div className="truncate font-semibold">{name.trim() || 'Untitled'}</div>
                            </div>
                            <StatusBadge status={status} />
                        </div>}
                        {children}
                    </div>
                    <footer className="wallet-form-footer">{footer ?? <>
                        <button type="button" className="wallet-form-secondary wallet-form-reset" onClick={onReset}><RotateCcw size={15} /> Reset</button>
                        <button type="button" className="wallet-form-secondary wallet-form-cancel" onClick={onClose}>Cancel</button>
                        {/* Not a submit button, so that Enter in a field always saves and closes. */}
                        {onCreateAnother && <button type="button" className="wallet-form-secondary" disabled={processing}
                            onClick={() => { another.current = true; form.current?.requestSubmit(); }}>Save and add another</button>}
                        <button type="submit" className="wallet-form-submit" disabled={processing}>{processing ? 'Saving…' : submitLabel}</button>
                    </>}</footer>
                </form>
            </div>
        </div>
    );
}

export function WalletField({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
    return <div className="wallet-form-field"><div className="wallet-form-label">{label}</div>{children}{error && <p className="wallet-form-error">{error}</p>}</div>;
}

export function WalletName({ value, onChange, error, placeholder }: { value: string; onChange: (value: string) => void; error?: string; placeholder: string }) {
    return <WalletField label="Name" error={error}><input className="wallet-form-input" aria-label="Name" data-autofocus required maxLength={255} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} /></WalletField>;
}

export function WalletSelect({ label, value, onChange, options, error }: {
    label: string; value: string; onChange: (value: string) => void; options: { value: string | number; label: string; description?: string; icon?: string; color?: string }[]; error?: string;
}) {
    return <WalletField label={label} error={error}><TransactionSelect label={label} value={value} onChange={onChange} options={options}
        placeholder={`Choose ${label.toLowerCase()}`} searchPlaceholder={`Search ${label.toLowerCase()}...`} /></WalletField>;
}

/** Name and short choices, two to a row. An odd one out takes the full row (see WalletFormUI.css). */
export function WalletFields({ children }: { children: ReactNode }) {
    return <div className="wallet-form-pairs">{children}</div>;
}

/** A menu for a few fixed options. Use WalletSelect for long lists, which need a search. */
export function WalletChoice({ label, value, onChange, options, error, hint }: {
    label: string; value: string; onChange: (value: string) => void; options: { value: string; label: string }[]; error?: string; hint?: string;
}) {
    return <WalletField label={label} error={error}>
        <CollectionDropdown field label={label} value={value} onChange={onChange} options={options} />
        {hint && <p className="wallet-form-hint">{hint}</p>}
    </WalletField>;
}

const choices = (values: string[]) => values.map((value) => ({ value, label: value[0].toUpperCase() + value.slice(1) }));
export const natureOptions = choices(['none', 'want', 'need', 'must']);
export const typeOptions = choices(['expense', 'income', 'transfer']);

export function WalletStatus({ value, onChange, archive = false, error, hint }: {
    value: string; onChange: (value: string) => void; archive?: boolean; error?: string; hint?: string;
}) {
    const options = choices(['active', 'inactive']);
    return <WalletChoice label="Status" value={value} onChange={onChange} error={error} hint={value === 'active' ? undefined : hint}
        options={archive ? [...options, { value: 'archive', label: 'Archived' }] : options} />;
}

export function WalletAppearance({ icon, color, onIcon, onColor, recentColors = [], iconError, colorError }: {
    icon: string; color: string; onIcon: (value: string) => void; onColor: (value: string) => void;
    recentColors?: string[]; iconError?: string; colorError?: string;
}) {
    return <div className="wallet-form-appearance">
        <IconPicker compact label="Icon" color={color} selectedIcon={icon} onSelectIcon={onIcon} error={iconError} />
        <WalletColorPicker value={color} onChange={onColor} error={colorError} recentColors={recentColors} />
    </div>;
}
