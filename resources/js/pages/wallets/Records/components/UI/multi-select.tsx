// resources/js/pages/wallets/Records/components/UI/multi-select.tsx
// VERSION: 3.0 - Modern Minimalistic Select All Button
// LAST UPDATED: 2025-01-17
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
    count?: number;
    isSubcategory?: boolean;
    isCategory?: boolean;
    isLabel?: boolean;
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
        const isSelected = selected.some(s => String(s) === String(value));

        const newSelected = isSelected
            ? selected.filter((item) => String(item) !== String(value))
            : [...selected, value];

        onChange(newSelected);
    };

    const handleRemove = (value: string | number, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onChange(selected.filter((item) => String(item) !== String(value)));
    };

    const handleClearAll = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        onChange([]);
    };

    // ✅ Select All functionality
    const handleSelectAll = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        // Get all selectable options (exclude labels)
        const selectableOptions = options.filter(opt => !opt.isLabel);
        const allValues = selectableOptions.map(opt => opt.value);

        // If all are selected, deselect all, otherwise select all
        const normalizedSelected = selected.map(v => String(v));
        const allSelected = allValues.every(v => normalizedSelected.includes(String(v)));

        if (allSelected) {
            onChange([]);
        } else {
            onChange(allValues);
        }
    };

    const normalizedSelected = selected.map(v => String(v));
    const selectableOptions = options.filter(opt => !opt.isLabel);
    const selectedOptions = selectableOptions.filter((option) =>
        normalizedSelected.includes(String(option.value))
    );

    // Check if all are selected
    const allSelected = selectableOptions.length > 0 &&
        selectableOptions.every(opt => normalizedSelected.includes(String(opt.value)));

    const renderIcon = (icon?: string, color?: string) => {
        if (icon) {
            if (/^[A-Z]/.test(icon)) {
                return (
                    <div
                        className="flex items-center justify-center flex-shrink-0 w-4 h-4 rounded"
                        style={{
                            backgroundColor: color ? `${color}15` : 'transparent',
                            color: color || 'currentColor'
                        }}
                    >
                        <IconDisplay
                            iconName={icon}
                            size="sm"
                            className="flex-shrink-0 h-3 w-3"
                            style={{ color: color || 'currentColor' }}
                        />
                    </div>
                );
            }
            return <span className="text-xs flex-shrink-0">{icon}</span>;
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
                        "h-auto min-h-[20px] w-full justify-between text-left font-normal",
                        "bg-white dark:bg-gray-950 border-gray-300 dark:border-gray-700",
                        "hover:bg-gray-50 dark:hover:bg-gray-900",
                        "focus:ring-2 focus:ring-green-500 focus:border-green-500",
                        "transition-all duration-200",
                        className
                    )}
                >
                    <div className="flex flex-wrap gap-1.5 flex-1 items-center min-h-[20px]">
                        {selected.length === 0 ? (
                            <span className="text-gray-500 dark:text-gray-400 text-sm">
                                {placeholder}
                            </span>
                        ) : (
                            <>
                                {selectedOptions.slice(0, 2).map((option) => (
                                    <span
                                        key={option.value}
                                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border shadow-sm transition-all duration-200 hover:shadow-md"
                                        style={{
                                            backgroundColor: option.color ? `${option.color}15` : 'rgb(240 253 244)',
                                            color: option.color || 'rgb(22 163 74)',
                                            borderColor: option.color ? `${option.color}40` : 'rgb(187 247 208)'
                                        }}
                                    >
                                        {renderIcon(option.icon, option.color)}
                                        <span className="max-w-[100px] truncate">{option.label}</span>
                                        <button
                                            type="button"
                                            onClick={(e) => handleRemove(option.value, e)}
                                            className="ml-0.5 rounded-full p-0.5 transition-all duration-200"
                                            style={{ backgroundColor: 'transparent' }}
                                            onMouseEnter={(e) => {
                                                e.currentTarget.style.backgroundColor = option.color ? `${option.color}30` : 'rgb(187 247 208)';
                                            }}
                                            onMouseLeave={(e) => {
                                                e.currentTarget.style.backgroundColor = 'transparent';
                                            }}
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
                <div className="max-h-80 overflow-auto scroll-smooth">
                    {/* ✅ NEW: Modern Minimalistic Select All Button */}
                    {selectableOptions.length > 0 && (
                        <div className="sticky top-0 z-20 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm border-b border-gray-200 dark:border-gray-700">
                            <button
                                type="button"
                                onClick={handleSelectAll}
                                className="w-full flex items-center justify-between px-3 py-2 text-xs font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                            >
                                <span className="flex items-center gap-2">
                                    <div className={cn(
                                        "w-3.5 h-3.5 rounded border-2 flex items-center justify-center transition-all",
                                        allSelected
                                            ? "bg-indigo-600 border-indigo-600 dark:bg-indigo-500 dark:border-indigo-500"
                                            : "border-gray-300 dark:border-gray-600"
                                    )}>
                                        {allSelected && <Check className="w-2.5 h-2.5 text-white" strokeWidth={3} />}
                                    </div>
                                    {allSelected ? 'Deselect All' : 'Select All'}
                                </span>
                                <span className="text-[10px] text-gray-500 dark:text-gray-400 font-normal">
                                    {selected.length}/{selectableOptions.length}
                                </span>
                            </button>
                        </div>
                    )}

                    {options.length === 0 ? (
                        <div className="px-4 py-3 text-sm text-gray-500 dark:text-gray-400 text-center">
                            No options available
                        </div>
                    ) : (
                        (() => {
                            const groups: { label: MultiSelectOption | null; items: MultiSelectOption[] }[] = [];
                            let currentGroup: { label: MultiSelectOption | null; items: MultiSelectOption[] } = { label: null, items: [] };

                            options.forEach((option) => {
                                if (option.isLabel) {
                                    if (currentGroup.label !== null || currentGroup.items.length > 0) {
                                        groups.push(currentGroup);
                                    }
                                    currentGroup = { label: option, items: [] };
                                } else {
                                    currentGroup.items.push(option);
                                }
                            });

                            if (currentGroup.label !== null || currentGroup.items.length > 0) {
                                groups.push(currentGroup);
                            }

                            return groups.map((group, groupIndex) => (
                                <div key={groupIndex}>
                                    {group.label && (
                                        <div
                                            className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider border-b sticky top-[33px] z-10"
                                            style={{
                                                backgroundColor: group.label.color ? `${group.label.color}20` : '#f9fafb',
                                                color: group.label.color || '#6b7280',
                                                borderBottomColor: group.label.color ? `${group.label.color}35` : '#e5e7eb'
                                            }}
                                        >
                                            {group.label.label}
                                        </div>
                                    )}

                                    {group.items.map((option) => {
                                        const isSelected = normalizedSelected.includes(String(option.value));

                                        return (
                                            <button
                                                key={option.value}
                                                type="button"
                                                onClick={() => handleSelect(option.value)}
                                                className={cn(
                                                    "flex w-full items-center gap-2 pl-4 py-1.5 text-xs cursor-pointer transition-all duration-200 group",
                                                    option.isCategory && "pl-6 font-medium",
                                                    option.isSubcategory && "pl-6"
                                                )}
                                                style={{
                                                    backgroundColor: isSelected
                                                        ? option.color ? `${option.color}12` : 'rgba(240, 253, 244, 0.8)'
                                                        : 'transparent'
                                                }}
                                                onMouseEnter={(e) => {
                                                    if (!isSelected) {
                                                        e.currentTarget.style.backgroundColor = option.color
                                                            ? `${option.color}08`
                                                            : 'rgba(249, 250, 251, 0.5)';
                                                    }
                                                }}
                                                onMouseLeave={(e) => {
                                                    if (!isSelected) {
                                                        e.currentTarget.style.backgroundColor = 'transparent';
                                                    }
                                                }}
                                            >
                                                <div
                                                    className={cn(
                                                        "flex h-3.5 w-3.5 items-center justify-center rounded border flex-shrink-0 transition-all duration-200",
                                                        isSelected
                                                            ? "shadow-sm"
                                                            : "border-gray-300 dark:border-gray-600"
                                                    )}
                                                    style={{
                                                        borderColor: isSelected && option.color ? option.color : undefined,
                                                        backgroundColor: isSelected && option.color ? option.color : isSelected ? '#16a34a' : 'rgba(255, 255, 255, 0.8)',
                                                        borderWidth: isSelected ? '1.5px' : '1px'
                                                    }}
                                                >
                                                    {isSelected && <Check className="h-2.5 w-2.5 text-white font-bold" strokeWidth={3} />}
                                                </div>

                                                {renderIcon(option.icon, option.color)}

                                                <span className="flex-1 text-left truncate font-sm"
                                                    style={{
                                                        color: isSelected && option.color ? option.color : undefined
                                                    }}
                                                >
                                                    {option.label}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            ));
                        })()
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}
