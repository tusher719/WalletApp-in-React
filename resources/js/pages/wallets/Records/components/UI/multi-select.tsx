// resources/js/pages/wallets/Records/components/UI/multi-select.tsx
import React, { useState } from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import IconDisplay from '@/pages/wallets/Category/IconDisplay';

export interface MultiSelectOption {
    value: string | number;
    label: string;
    icon?: string;
    color?: string;
    count?: number; // ✅ Add count property
    isSubcategory?: boolean; // ✅ Mark if it's a subcategory
}

interface MultiSelectProps {
    options: MultiSelectOption[];
    selected: (string | number)[];
    onChange: (values: (string | number)[]) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
}

export function MultiSelect({
    options,
    selected = [],
    onChange,
    placeholder = "Select...",
    className,
    disabled = false,
}: MultiSelectProps) {
    const [open, setOpen] = useState(false);

    const handleSelect = (value: string | number) => {
        const numValue = typeof value === 'string' && !isNaN(Number(value)) ? Number(value) : value;
        const normalizedSelected = selected.map(v =>
            typeof v === 'string' && !isNaN(Number(v)) ? Number(v) : v
        );

        const isSelected = normalizedSelected.some(s => s === numValue || String(s) === String(numValue));

        const newSelected = isSelected
            ? normalizedSelected.filter((item) => item !== numValue && String(item) !== String(numValue))
            : [...normalizedSelected, numValue];

        onChange(newSelected);
    };

    const handleRemove = (value: string | number, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const numValue = typeof value === 'string' && !isNaN(Number(value)) ? Number(value) : value;
        const normalizedSelected = selected.map(v =>
            typeof v === 'string' && !isNaN(Number(v)) ? Number(v) : v
        );

        onChange(normalizedSelected.filter((item) => item !== numValue && String(item) !== String(numValue)));
    };

    const handleClearAll = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onChange([]);
    };

    // Normalize selected values for comparison
    const normalizedSelected = selected.map(v =>
        typeof v === 'string' && !isNaN(Number(v)) ? Number(v) : v
    );

    const selectedOptions = options.filter((option) =>
        normalizedSelected.some(s => s === option.value || String(s) === String(option.value))
    );

    const renderIcon = (icon?: string, color?: string) => {
        if (icon) {
            // Check if it's a Lucide icon name (starts with capital letter)
            if (/^[A-Z]/.test(icon)) {
                return (
                    <div
                        className="flex items-center justify-center flex-shrink-0 w-5 h-5 rounded"
                        style={{
                            backgroundColor: color ? `${color}15` : 'transparent',
                            color: color || 'currentColor'
                        }}
                    >
                        <IconDisplay
                            iconName={icon}
                            size="sm"
                            className="flex-shrink-0 h-3.5 w-3.5"
                            style={{ color: color || 'currentColor' }}
                        />
                    </div>
                );
            }
            // Otherwise it's an emoji or other string
            return <span className="text-sm flex-shrink-0">{icon}</span>;
        }
        if (color) {
            return (
                <div
                    className="w-3 h-3 rounded-full flex-shrink-0 ring-1 ring-gray-300 dark:ring-gray-600"
                    style={{ backgroundColor: color }}
                />
            );
        }
        return null;
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    disabled={disabled}
                    aria-expanded={open}
                    className={cn(
                        "h-auto min-h-[42px] w-full justify-between text-left font-normal",
                        "bg-white dark:bg-gray-950 border-gray-300 dark:border-gray-700",
                        "hover:bg-gray-50 dark:hover:bg-gray-900",
                        "focus:ring-2 focus:ring-green-500 focus:border-green-500",
                        "transition-all duration-200",
                        className
                    )}
                >
                    <div className="flex flex-wrap gap-1.5 flex-1 items-center min-h-[26px]">
                        {selected.length === 0 ? (
                            <span className="text-gray-500 dark:text-gray-400 text-sm">
                                {placeholder}
                            </span>
                        ) : (
                            <>
                                {selectedOptions.slice(0, 2).map((option) => (
                                    <span
                                        key={option.value}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/30 dark:to-emerald-900/30 text-green-800 dark:text-green-300 border border-green-200 dark:border-green-800 shadow-sm transition-all duration-200 hover:shadow-md"
                                    >
                                        {renderIcon(option.icon, option.color)}
                                        <span className="max-w-[100px] truncate">{option.label}</span>
                                        <button
                                            type="button"
                                            onClick={(e) => handleRemove(option.value, e)}
                                            className="ml-0.5 rounded-full hover:bg-green-200 dark:hover:bg-green-800 p-0.5 transition-all duration-200"
                                        >
                                            <X className="h-3 w-3" />
                                        </button>
                                    </span>
                                ))}
                                {selected.length > 2 && (
                                    <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-200 dark:border-gray-700">
                                        +{selected.length - 2} more
                                    </span>
                                )}
                            </>
                        )}
                    </div>
                    <div className="flex items-center gap-1 ml-2 flex-shrink-0">
                        {selected.length > 0 && (
                            <button
                                type="button"
                                onClick={handleClearAll}
                                className="rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 p-1 transition-all duration-200 hover:scale-110"
                            >
                                <X className="h-3.5 w-3.5" />
                            </button>
                        )}
                        <ChevronDown className={cn(
                            "h-4 w-4 opacity-50 transition-transform duration-200",
                            open && "transform rotate-180"
                        )} />
                    </div>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0" align="start">
                <div className="max-h-64 overflow-auto">
                    {options.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                            No options available
                        </div>
                    ) : (
                        options.map((option) => {
                            const isSelected = normalizedSelected.some(s =>
                                s === option.value || String(s) === String(option.value)
                            );

                            return (
                                <button
                                    key={option.value}
                                    type="button"
                                    onClick={() => handleSelect(option.value)}
                                    className={cn(
                                        "flex w-full items-center gap-2 px-3 py-2.5 text-sm cursor-pointer transition-all duration-200 group",
                                        "hover:bg-gray-50 dark:hover:bg-gray-800",
                                        isSelected && "bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20",
                                        // Add indentation for subcategories
                                        option.isSubcategory && "pl-8"
                                    )}
                                >
                                    <div
                                        className={cn(
                                            "flex h-4 w-4 items-center justify-center rounded border flex-shrink-0 transition-all duration-200",
                                            isSelected
                                                ? "border-green-600 bg-green-600 shadow-sm"
                                                : "border-gray-300 dark:border-gray-600 group-hover:border-green-400"
                                        )}
                                    >
                                        {isSelected && <Check className="h-3 w-3 text-white" />}
                                    </div>
                                    {renderIcon(option.icon, option.color)}
                                    <span className="flex-1 text-left truncate text-gray-900 dark:text-gray-100 font-medium">
                                        {option.label}
                                    </span>
                                    {/* ✅ Show count badge if available */}
                                    {option.count !== undefined && (
                                        <span className={cn(
                                            "flex-shrink-0 px-1.5 py-0.5 rounded text-[10px] font-semibold transition-all",
                                            isSelected
                                                ? "bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-300"
                                                : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
                                        )}>
                                            {option.count}
                                        </span>
                                    )}
                                </button>
                            );
                        })
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
