import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import { textOn } from '@/hooks/use-appearance';
import IconDisplay from '../../../Category/IconDisplay';

type Option = { value: string | number; label: string; description?: string; icon?: string; color?: string };

function Mark({ icon, color }: Option) {
    if (!color) return null;
    return icon ? <i className="transaction-select-icon" style={{ background: color, color: textOn(color) }}><IconDisplay iconName={icon} size="xs" showTooltip={false} /></i>
        : <i className="transaction-select-dot" style={{ background: color }} />;
}

/** Puts the menu under its button, or above it where there is more room, and keeps it on the screen. */
function place(menu: HTMLElement, button: HTMLElement) {
    const rect = button.getBoundingClientRect();
    // On a phone the keyboard covers a part of the window.
    const top = window.visualViewport?.offsetTop ?? 0;
    const bottom = top + (window.visualViewport?.height ?? window.innerHeight);
    const below = bottom - rect.bottom - 12;
    const above = rect.top - top - 12;
    const up = below < 270 && above > below;
    const width = Math.min(Math.max(rect.width, 240), document.documentElement.clientWidth - 16);
    menu.style.width = `${width}px`;
    menu.style.left = `${Math.max(8, Math.min(rect.left, document.documentElement.clientWidth - width - 8))}px`;
    menu.style.maxHeight = `${Math.max(140, Math.min(270, up ? above : below))}px`;
    menu.style.top = up ? 'auto' : `${rect.bottom + 4}px`;
    menu.style.bottom = up ? `${window.innerHeight - Math.min(rect.top - 4, bottom - 8)}px` : 'auto';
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
    const menu = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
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

    // As a popover it lies above everything, so a dialog that scrolls cannot cut it off.
    useLayoutEffect(() => {
        const list = menu.current;
        const button = trigger.current;
        if (!open || !list || !button) return;
        const update = () => place(list, button);
        list.showPopover?.();
        update();
        window.addEventListener('scroll', update, true);
        window.addEventListener('resize', update);
        window.visualViewport?.addEventListener('resize', update);
        return () => {
            window.removeEventListener('scroll', update, true);
            window.removeEventListener('resize', update);
            window.visualViewport?.removeEventListener('resize', update);
        };
    }, [open]);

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
                onClick={() => open ? close() : setOpen(true)}>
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
            {open && <div ref={menu} popover="manual" className="transaction-select-menu"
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
