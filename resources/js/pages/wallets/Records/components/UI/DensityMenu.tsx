import { DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Rows3 } from 'lucide-react';
import type { Density } from '../../types';

const OPTIONS: { value: Density; label: string; text: string; rows: number }[] = [
    { value: 'roomy', label: 'Roomy', text: 'Easy to read', rows: 2 },
    { value: 'medium', label: 'Medium', text: 'More on screen', rows: 3 },
    { value: 'compact', label: 'Compact', text: 'One line each', rows: 5 },
];

export default function DensityMenu({ value, onChange }: { value: Density; onChange: (value: Density) => void }) {
    return <DropdownMenu modal={false}>
        <DropdownMenuTrigger asChild><button type="button" className="rec-density" aria-label="List density" title="List density"><Rows3 aria-hidden="true" /></button></DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="rec-density-menu">
            <DropdownMenuLabel>List density</DropdownMenuLabel>
            <DropdownMenuRadioGroup value={value} onValueChange={(next) => onChange(next as Density)}>
                {OPTIONS.map((option) => <DropdownMenuRadioItem key={option.value} value={option.value}>
                    <span>{option.label}<small>{option.text}</small></span>
                    <i data-preview={option.value} aria-hidden="true">{Array.from({ length: option.rows }, (_, index) => <b key={index} />)}</i>
                </DropdownMenuRadioItem>)}
            </DropdownMenuRadioGroup>
        </DropdownMenuContent>
    </DropdownMenu>;
}
