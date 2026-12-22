import { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { textOn } from '@/hooks/use-appearance';
import IconDisplay from '../../../Category/IconDisplay';

type Option = { value: string | number; label: string; description?: string; icon?: string; color?: string };

function Mark({ icon, color }: Option) {
    if (!color) return null;
    return icon ? <i className="transaction-select-icon" style={{ background: color, color: textOn(color) }}><IconDisplay iconName={icon} size="xs" showTooltip={false} /></i>
        : <i className="transaction-select-dot" style={{ background: color }} />;
}

interface Props {
    options: Option[];
    value: string | string[];
    onChange: (value: string) => void;
    placeholder: string;
    searchPlaceholder?: string;
    multiple?: boolean;
    label: string;
    emptyMessage?: string;
    onClear?: () => void;
}

export default function TransactionSelect({ options, value, onChange, onClear, placeholder, searchPlaceholder = 'Search...', multiple = false, label, emptyMessage = 'No results found' }: Props) {
    const id = useId();
    const root = useRef<HTMLDivElement>(null);
    const search = useRef<HTMLInputElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const [open, setOpen] = useState(false);
    const [up, setUp] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const selected = Array.isArray(value) ? value : [value];
    const selectedOptions = selected
        .map((id) => options.find((option) => String(option.value) === id))
        .filter((option): option is Option => Boolean(option));
    const filtered = options.filter((option) => option.label.toLowerCase().includes(query.trim().toLowerCase()));

    const close = (restoreFocus = false) => {
        setOpen(false);
        setQuery('');
        setActive(0);
        if (restoreFocus) trigger.current?.focus({ preventScroll: true });
    };
    const show = () => {
        const rect = root.current?.getBoundingClientRect();
        const scrollArea = root.current?.closest('.tm-body, .wallet-form-body')?.getBoundingClientRect();
        if (rect) {
            const top = scrollArea?.top ?? 0;
            const bottom = scrollArea?.bottom ?? window.innerHeight;
            setUp(bottom - rect.bottom < 240 && rect.top - top > bottom - rect.bottom);
        }
        setOpen(true);
    };

    useEffect(() => {
        if (!open) return;
        search.current?.focus({ preventScroll: true });
        const outside = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) {
                setOpen(false);
                setQuery('');
                setActive(0);
            }
        };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);

    const choose = (option: Option) => {
        onChange(String(option.value));
        if (!multiple) close(true);
        else {
            setQuery('');
            setActive(0);
            search.current?.focus({ preventScroll: true });
        }
    };

    return (
        <div className="transaction-select" ref={root}>
            <button ref={trigger} type="button" className={`transaction-select-trigger ${selectedOptions.length && onClear ? 'transaction-select-trigger--clearable' : ''}`} aria-label={label}
                aria-haspopup="listbox" aria-expanded={open} aria-controls={open ? id : undefined}
                onClick={() => open ? close() : show()}>
                {!multiple && selectedOptions[0] && <Mark {...selectedOptions[0]} />}
                <span className={selectedOptions.length ? '' : 'transaction-select-placeholder'}>
                    {selectedOptions.length
                        ? multiple ? selectedOptions.map((option) => option.label).join(', ') : selectedOptions[0].label
                        : placeholder}
                </span>
                <ChevronDown size={16} aria-hidden="true" />
            </button>
            {selectedOptions.length > 0 && onClear && (
                <button type="button" className="transaction-select-clear" aria-label={`Clear ${label}`}
                    onClick={() => { onClear(); close(); trigger.current?.focus({ preventScroll: true }); }}>
                    <X size={14} aria-hidden="true" />
                </button>
            )}
            {open && <div className={`transaction-select-menu ${up ? 'transaction-select-menu--up' : ''}`}
                onKeyDown={(event) => {
                    if (event.key === 'Escape') {
                        event.preventDefault();
                        event.stopPropagation();
                        close(true);
                    }
                }}>
                <div className="transaction-select-search">
                    <Search size={15} aria-hidden="true" />
                    <input ref={search} value={query} placeholder={searchPlaceholder} aria-label={searchPlaceholder}
                        role="combobox" aria-expanded="true" aria-controls={id}
                        aria-activedescendant={filtered[active] ? `${id}-${active}` : undefined}
                        onChange={(event) => { setQuery(event.target.value); setActive(0); }}
                        onKeyDown={(event) => {
                            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                                event.preventDefault();
                                const next = Math.max(0, Math.min(filtered.length - 1, active + (event.key === 'ArrowDown' ? 1 : -1)));
                                setActive(next);
                                document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' });
                            } else if (event.key === 'Enter' && filtered[active]) {
                                event.preventDefault();
                                choose(filtered[active]);
                            } else if (event.key === 'Tab') close();
                        }} />
                </div>
                <div className="transaction-select-options" role="listbox" id={id} aria-label={label} aria-multiselectable={multiple || undefined}>
                    {filtered.length ? filtered.map((option, index) => {
                        const checked = selected.includes(String(option.value));
                        return <button key={option.value} id={`${id}-${index}`} type="button" role="option"
                            aria-selected={checked} tabIndex={-1} data-active={index === active}
                            onMouseEnter={() => setActive(index)} onClick={() => choose(option)}>
                            <Mark {...option} />
                            <span>{option.label}{option.description && <small>{option.description}</small>}</span>
                            {checked && <Check size={15} aria-hidden="true" />}
                        </button>;
                    }) : <p className="transaction-select-empty">{emptyMessage}</p>}
                </div>
            </div>}
        </div>
    );
}
