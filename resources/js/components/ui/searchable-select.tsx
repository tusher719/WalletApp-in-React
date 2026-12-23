// resources/js/components/ui/searchable-select.tsx
// VERSION: 3.0 - ADDED: Secondary text with custom color support

import React, { useState, useRef, useEffect } from 'react';
import { Check, ChevronDown, Search, X } from 'lucide-react';
import * as Icon from 'lucide-react';

interface Option {
    value: string | number;
    label: string;
    icon?: string;
    color?: string;
    disabled?: boolean;
    secondary?: string;
    secondaryColor?: string;
}

interface SearchableSelectProps {
    options: Option[];
    value: string | number;
    onChange: (value: string | number) => void;
    placeholder?: string;
    searchPlaceholder?: string;
    emptyMessage?: string;
    disabled?: boolean;
    className?: string;
}

export function SearchableSelect({
    options,
    value,
    onChange,
    placeholder = 'Select...',
    searchPlaceholder = 'Search...',
    emptyMessage = 'No results found',
    disabled = false,
    className = ''
}: SearchableSelectProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const containerRef = useRef<HTMLDivElement>(null);
    const searchInputRef = useRef<HTMLInputElement>(null);

    // Filter options based on search query
    const filteredOptions = options.filter(option =>
        option.label.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Get selected option
    const selectedOption = options.find(opt => String(opt.value) === String(value));

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
                setSearchQuery('');
            }
        }

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
            // Focus search input when dropdown opens
            setTimeout(() => searchInputRef.current?.focus(), 100);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    const handleSelect = (optionValue: string | number) => {
        onChange(optionValue);
        setIsOpen(false);
        setSearchQuery('');
    };

    const handleClear = (e: React.MouseEvent) => {
        e.stopPropagation();
        onChange('');
        setSearchQuery('');
    };

    return (
        <div ref={containerRef} className={`relative ${className}`}>
            {/* Trigger Button */}
            <button
                type="button"
                onClick={() => !disabled && setIsOpen(!isOpen)}
                disabled={disabled}
                className={`
                    w-full flex items-center justify-between gap-2 px-3 py-2
                    text-sm rounded-md border transition-colors
                    ${disabled
                        ? 'bg-gray-100 dark:bg-gray-900 cursor-not-allowed opacity-60'
                        : 'bg-white dark:bg-gray-800 hover:border-gray-400 dark:hover:border-gray-500'
                    }
                    border-gray-300 dark:border-gray-600
                    text-gray-900 dark:text-white
                    focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400
                `}
            >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                    {selectedOption ? (
                        <>
                            {selectedOption.icon && (
                                <div
                                    className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center"
                                    style={{
                                        backgroundColor: selectedOption.color ? `${selectedOption.color}20` : undefined
                                    }}
                                >
                                    {(() => {
                                        const IconComponent = (Icon as unknown as Record<string, React.ElementType | undefined>)[selectedOption.icon] || Icon.Circle;
                                        return (
                                            <IconComponent
                                                className="w-3 h-3"
                                                style={{ color: selectedOption.color }}
                                            />
                                        );
                                    })()}
                                </div>
                            )}
                            <div className="flex flex-col items-start min-w-0 flex-1">
                                <span className="truncate text-gray-900 dark:text-white font-medium">
                                    {selectedOption.label}
                                </span>
                                {selectedOption.secondary && (
                                    <span className={`truncate text-xs ${
                                        selectedOption.secondaryColor || 'text-gray-500 dark:text-gray-400'
                                    }`}>
                                        {selectedOption.secondary}
                                    </span>
                                )}
                            </div>
                        </>
                    ) : (
                        <span className="text-gray-500 dark:text-gray-400">{placeholder}</span>
                    )}
                </div>

                <div className="flex items-center gap-1 flex-shrink-0">
                    {selectedOption && !disabled && (
                        <button
                            type="button"
                            onClick={handleClear}
                            className="p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                        >
                            <X className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                        </button>
                    )}
                    <ChevronDown
                        className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform ${
                            isOpen ? 'transform rotate-180' : ''
                        }`}
                    />
                </div>
            </button>

            {/* Dropdown Menu */}
            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-md shadow-lg">
                    {/* Search Box */}
                    <div className="p-2 border-b border-gray-200 dark:border-gray-700">
                        <div className="relative">
                            <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400 dark:text-gray-500" />
                            <input
                                ref={searchInputRef}
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder={searchPlaceholder}
                                className="w-full pl-8 pr-3 py-1.5 text-sm bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded focus:outline-none focus:ring-2 focus:ring-green-500 dark:focus:ring-green-400 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
                            />
                            {searchQuery && (
                                <button
                                    type="button"
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 hover:bg-gray-200 dark:hover:bg-gray-700 rounded transition-colors"
                                >
                                    <X className="w-3 h-3 text-gray-500 dark:text-gray-400" />
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Options List with Scroll */}
                    <div className="max-h-60 overflow-y-auto">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map((option) => {
                                const isSelected = String(option.value) === String(value);
                                const IconComponent = option.icon ? (Icon as unknown as Record<string, React.ElementType | undefined>)[option.icon] || Icon.Circle : null;

                                return (
                                    <button
                                        key={option.value}
                                        type="button"
                                        onClick={() => !option.disabled && handleSelect(option.value)}
                                        disabled={option.disabled}
                                        className={`
                                            w-full flex items-center justify-between gap-2 px-3 py-2 text-sm
                                            transition-colors text-left
                                            ${option.disabled
                                                ? 'opacity-50 cursor-not-allowed'
                                                : 'hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer'
                                            }
                                            ${isSelected
                                                ? 'bg-green-50 dark:bg-green-900/20'
                                                : ''
                                            }
                                        `}
                                    >
                                        <div className="flex items-center gap-2 min-w-0 flex-1">
                                            {IconComponent && (
                                                <div
                                                    className="flex-shrink-0 w-5 h-5 rounded flex items-center justify-center"
                                                    style={{
                                                        backgroundColor: option.color ? `${option.color}20` : undefined
                                                    }}
                                                >
                                                    <IconComponent
                                                        className="w-3 h-3"
                                                        style={{ color: option.color }}
                                                    />
                                                </div>
                                            )}
                                            <div className="flex flex-col items-start min-w-0 flex-1">
                                                <span className={`truncate ${
                                                    isSelected
                                                        ? 'font-semibold text-green-700 dark:text-green-400'
                                                        : 'text-gray-900 dark:text-white'
                                                }`}>
                                                    {option.label}
                                                </span>
                                                {option.secondary && (
                                                    <span className={`truncate text-xs ${
                                                        option.secondaryColor || 'text-gray-500 dark:text-gray-400'
                                                    }`}>
                                                        {option.secondary}
                                                    </span>
                                                )}
                                            </div>
                                        </div>

                                        {isSelected && (
                                            <Check className="w-4 h-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                                        )}
                                    </button>
                                );
                            })
                        ) : (
                            <div className="px-3 py-8 text-center text-sm text-gray-500 dark:text-gray-400">
                                {emptyMessage}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}
