import { useEffect, useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react';
import { ChevronDown, X } from 'lucide-react';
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
    const box = useRef<HTMLDivElement>(null);
    const menu = useRef<HTMLDivElement>(null);
    const [open, setOpen] = useState(false);
    /** Every option is in the list, also while nothing is typed. With more than one to choose, only the icon does this. */
    const [browse, setBrowse] = useState(false);
    const [query, setQuery] = useState('');
    const [active, setActive] = useState(0);
    const selected = Array.isArray(value) ? value : [value];
    const selectedOptions = selected
        .map((id) => options.find((option) => String(option.value) === id))
        .filter((option): option is Option => Boolean(option));
    const chosen = multiple ? undefined : selectedOptions[0];
    // With more than one to choose, the chosen ones are in the field, so the list has only the others.
    const filtered = options.filter((option) => !(multiple && selected.includes(String(option.value))) && option.label.toLowerCase().includes(query.trim().toLowerCase()));

    const listed = open && (browse || Boolean(query.trim()));

    const close = (restoreFocus = false) => {
        setOpen(false);
        setBrowse(false);
        setQuery('');
        setActive(0);
        if (restoreFocus) (multiple ? search : trigger).current?.focus({ preventScroll: true });
    };

    // As a popover it lies above everything, so a dialog that scrolls cannot cut it off.
    useLayoutEffect(() => {
        const list = menu.current;
        const button = box.current ?? trigger.current;
        if (!listed || !list || !button) return;
        const update = () => place(list, button);
        list.showPopover?.();
        update();
        list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
        // The field grows when what is chosen needs another row.
        const resized = new ResizeObserver(update);
        resized.observe(button);
        window.addEventListener('scroll', update, true);
        window.addEventListener('resize', update);
        window.visualViewport?.addEventListener('resize', update);
        return () => {
            resized.disconnect();
            window.removeEventListener('scroll', update, true);
            window.removeEventListener('resize', update);
            window.visualViewport?.removeEventListener('resize', update);
        };
    }, [listed]);

    useEffect(() => {
        if (!open) return;
        search.current?.focus({ preventScroll: true });
    }, [open, browse]);

    useEffect(() => {
        if (!open) return;
        const outside = (event: PointerEvent) => {
            if (!root.current?.contains(event.target as Node)) {
                setOpen(false);
                setBrowse(false);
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
            // The next one moves up to the place of the one that leaves the list.
            setActive(query ? 0 : Math.max(0, Math.min(active, filtered.length - 2)));
            search.current?.focus({ preventScroll: true });
        }
    };

    // Choosing one again takes it out.
    const remove = (option: Option) => {
        onChange(String(option.value));
        search.current?.focus({ preventScroll: true });
    };

    const input = <input ref={search} className="transaction-select-search" value={query} placeholder={multiple ? selectedOptions.length ? 'Add another' : placeholder : chosen?.label || searchPlaceholder} aria-label={multiple ? label : searchPlaceholder}
        role="combobox" autoComplete="off" aria-autocomplete="list" aria-expanded={listed} aria-controls={listed ? id : undefined}
        aria-activedescendant={listed && filtered[active] ? `${id}-${active}` : undefined}
        onFocus={() => setOpen(true)} onChange={(event) => { setOpen(true); setQuery(event.target.value); setActive(0); }}
        onKeyDown={(event) => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                event.preventDefault();
                if (!listed) {
                    setOpen(true);
                    return setBrowse(true);
                }
                const next = Math.max(0, Math.min(filtered.length - 1, active + (event.key === 'ArrowDown' ? 1 : -1)));
                setActive(next);
                document.getElementById(`${id}-${next}`)?.scrollIntoView({ block: 'nearest' });
            } else if (event.key === 'Enter' && listed) {
                event.preventDefault();
                if (filtered[active]) choose(filtered[active]);
            } else if (multiple && event.key === 'Backspace' && !query && selectedOptions.length) {
                event.preventDefault();
                remove(selectedOptions[selectedOptions.length - 1]);
            } else if (event.key === 'Tab') close();
        }} />;

    return (
        <div className="transaction-select" ref={root} data-open={open || undefined}
            onKeyDown={(event) => {
                if ((listed || query) && event.key === 'Escape') {
                    event.preventDefault();
                    event.stopPropagation();
                    close(true);
                }
            }}>
            {multiple ? <div ref={box} className="transaction-select-box" onClick={(event) => { if (event.target === event.currentTarget) search.current?.focus(); }}>
                {selectedOptions.map((option) => <span key={option.value} className="transaction-select-chip"
                    style={option.color ? { '--chip': option.color, '--chip-text': textOn(option.color) } as CSSProperties : undefined}>
                    <Mark {...option} /><span>{option.label}</span>
                    <button type="button" title="Remove" aria-label={`Remove ${option.label}`} onClick={() => remove(option)}><X aria-hidden="true" /></button>
                </span>)}
                <span className="transaction-select-type">
                    {input}
                    {selectedOptions.length > 1 && onClear && <button type="button" title="Remove all" aria-label={`Clear ${label}`}
                        onClick={() => { onClear(); setQuery(''); setActive(0); search.current?.focus({ preventScroll: true }); }}><X aria-hidden="true" /></button>}
                    {/* The arrow down key does the same, so Tab can skip it. */}
                    <button type="button" tabIndex={-1} title="Show all" aria-label={`Show all ${label.toLowerCase()}`} aria-expanded={listed} onMouseDown={(event) => event.preventDefault()}
                        onClick={() => { if (listed) return close(true); setOpen(true); setBrowse(true); }}><ChevronDown aria-hidden="true" /></button>
                </span>
            </div> : <>
                <button ref={trigger} type="button" className={`transaction-select-trigger ${chosen && onClear ? 'transaction-select-trigger--clearable' : ''}`} aria-label={label}
                    aria-haspopup="listbox" aria-expanded={listed} aria-controls={listed ? id : undefined}
                    onClick={() => {
                        if (listed) return close(true);
                        setOpen(true);
                        setBrowse(true);
                        // Starts at the chosen one.
                        setActive(Math.max(0, chosen ? options.indexOf(chosen) : 0));
                    }}>
                    {chosen && <Mark {...chosen} />}
                    <span className={chosen ? '' : 'transaction-select-placeholder'}>
                        {chosen?.label || placeholder}
                    </span>
                    <ChevronDown size={16} aria-hidden="true" />
                </button>
                {/* Lies over the text of the button, so the search is typed in the field itself. */}
                {open && input}
                {chosen && onClear && (
                    <button type="button" className="transaction-select-clear" aria-label={`Clear ${label}`}
                        onClick={() => { onClear(); close(); trigger.current?.focus({ preventScroll: true }); }}>
                        <X size={14} aria-hidden="true" />
                    </button>
                )}
            </>}
            {listed && <div ref={menu} popover="manual" className="transaction-select-menu">
                <div className="transaction-select-options" role="listbox" id={id} aria-label={label} aria-multiselectable={multiple || undefined}>
                    {filtered.length ? filtered.map((option, index) => {
                        const checked = selected.includes(String(option.value));
                        return <button key={option.value} id={`${id}-${index}`} type="button" role="option"
                            aria-selected={checked} tabIndex={-1} data-active={index === active} onMouseDown={(event) => event.preventDefault()}
                            onMouseEnter={() => setActive(index)} onClick={() => choose(option)}>
                            <Mark {...option} />
                            <span>{option.label}{option.description && <small>{option.description}</small>}</span>
                        </button>;
                    }) : <p className="transaction-select-empty">{multiple && !query.trim() && selectedOptions.length ? 'Everything is chosen already' : emptyMessage}</p>}
                </div>
            </div>}
        </div>
    );
}
