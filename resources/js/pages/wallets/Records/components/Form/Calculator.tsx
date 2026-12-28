import { Calculator as CalculatorIcon, Delete } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { amountText } from '../../../Dashboard/format';
import { addKey, calculate } from './calculate';

const KEYS = ['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '.', '0', '=', '+'];
const NAMES: Record<string, string> = { '÷': 'Divide', '×': 'Multiply', '−': 'Minus', '+': 'Plus', '=': 'Equals', '.': 'Point' };

/** A button that opens a small calculator. It starts with the amount already there, and Insert puts the result back. */
export default function Calculator({ amount, onInsert }: { amount: string; onInsert: (amount: string) => void }) {
    const [open, setOpen] = useState(false);
    const [sum, setSum] = useState('');
    /** A result or the amount from before: + goes on with it, a number starts a new sum. */
    const [done, setDone] = useState(false);
    const root = useRef<HTMLDivElement>(null);
    const trigger = useRef<HTMLButtonElement>(null);
    const panel = useRef<HTMLDivElement>(null);
    const result = calculate(sum);
    const usable = result !== null && result > 0;

    useEffect(() => {
        if (!open) return;
        panel.current?.focus({ preventScroll: true });
        panel.current?.scrollIntoView({ block: 'nearest' });
        const outside = (event: PointerEvent) => { if (!root.current?.contains(event.target as Node)) setOpen(false); };
        document.addEventListener('pointerdown', outside);
        return () => document.removeEventListener('pointerdown', outside);
    }, [open]);

    const close = () => { setOpen(false); trigger.current?.focus({ preventScroll: true }); };
    const press = (key: string) => {
        if (key === '=') {
            if (result === null) return;
            setSum(result > 0 ? String(result) : '');
        } else setSum((current) => addKey(done && /[\d.,]/.test(key) ? '' : current, key));
        setDone(key === '=');
    };
    const erase = () => { setSum((current) => current.slice(0, -1)); setDone(false); };
    const insert = () => {
        if (!usable) return;
        onInsert(String(result));
        close();
    };

    const onKey = (event: KeyboardEvent) => {
        if (event.ctrlKey || event.metaKey || event.altKey || event.key === 'Tab') return;
        const target = event.target as HTMLElement;
        if ((event.key === 'Enter' || event.key === ' ') && target.tagName === 'BUTTON' && root.current?.contains(target)) return;
        if (event.key === 'Enter') insert();
        else if (event.key === 'Escape') close();
        else if (event.key === 'Backspace') erase();
        else if (event.key === 'Delete') setSum('');
        else if (/^[\d.,+\-*x/=]$/.test(event.key)) press(event.key);
        else return;
        // Neither the form nor the dialog around it should react to the same key.
        event.preventDefault();
        event.stopPropagation();
    };

    // While the calculator is open the keyboard belongs to it, wherever the focus is.
    useEffect(() => {
        if (!open) return;
        window.addEventListener('keydown', onKey, true);
        return () => window.removeEventListener('keydown', onKey, true);
    });

    return <div className="tm-calculator" ref={root}>
        <button ref={trigger} type="button" className="tm-calculator-open" aria-label="Calculator" title="Calculator" aria-expanded={open}
            onClick={() => { if (!open) setSum(Number(amount) > 0 ? String(Number(amount)) : ''); setDone(true); setOpen(!open); }}>
            <CalculatorIcon aria-hidden="true" />
        </button>
        {open && <div ref={panel} tabIndex={-1} role="dialog" aria-label="Calculator" className="tm-calculator-panel">
            <div className="tm-calculator-sum" aria-live="polite">
                <span>{sum || '0'}</span>
                <strong>{result === null ? '0' : `${result < 0 ? '−' : ''}${amountText(result, true)}`}</strong>
            </div>
            <div className="tm-calculator-keys">
                {KEYS.map((key) => <button key={key} type="button" data-operator={/[÷×−+=]/.test(key) || undefined} aria-label={NAMES[key]} onClick={() => press(key)}>{key}</button>)}
            </div>
            <footer>
                <button type="button" onClick={() => setSum('')}>Clear</button>
                <button type="button" aria-label="Delete last" onClick={erase}><Delete aria-hidden="true" /></button>
                <button type="button" data-insert disabled={!usable} onClick={insert}>Insert</button>
            </footer>
        </div>}
    </div>;
}
