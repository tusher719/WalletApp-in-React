import type { InputHTMLAttributes } from 'react';
import { NumericFormat } from 'react-number-format';

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'defaultValue' | 'onChange' | 'type' | 'inputMode'> & {
    /** The plain number as text, without commas, just as a form sends it. */
    value: string | number;
    onChange: (value: string) => void;
    /** For a balance, which can be below zero. */
    negative?: boolean;
};

/** A field for money that puts the commas in while you type: 12500 shows as 12,500. */
export default function AmountInput({ value, onChange, negative = false, ...rest }: Props) {
    return <NumericFormat {...rest} type="text" inputMode={negative ? undefined : 'decimal'} autoComplete="off" valueIsNumericString value={String(value ?? '')}
        thousandSeparator="," decimalSeparator="." decimalScale={2} allowNegative={negative}
        onValueChange={({ value: next }, { source }) => { if (source === 'event') onChange(next); }} />;
}
