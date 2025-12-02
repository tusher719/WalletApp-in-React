// resources/js/pages/wallets/Records/Form/TransactionDatePicker.tsx
// VERSION: 3.0 - Clean UI with Navigation Arrows
// LAST UPDATED: 2025-01-17
// CHANGES: Removed extra Today button, added arrows, cleaned UI

import React, { useState, useRef, useEffect } from 'react';
import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

// Extend dayjs
dayjs.extend(customParseFormat);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

interface TransactionDatePickerProps {
    value: Date | undefined;
    onChange: (date: Date | undefined) => void;
    className?: string;
    placeholder?: string;
}

export default function TransactionDatePicker({
    value,
    onChange,
    className,
    placeholder = 'Select date'
}: TransactionDatePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [selectedDate, setSelectedDate] = useState<Dayjs | null>(
        value ? dayjs(value) : null
    );

    const handleDateChange = (date: Dayjs | null) => {
        setSelectedDate(date);
        if (date) {
            onChange(date.toDate());
            setIsOpen(false);
        }
    };

    const disabledDate = (current: Dayjs) => {
        return current && current.isAfter(dayjs(), 'day');
    };

    const getDisplayText = () => {
        if (!selectedDate) return placeholder;

        const isToday = selectedDate.isSame(dayjs(), 'day');
        if (isToday) {
            return 'Today';
        }

        return selectedDate.format('MMM D, YYYY');
    };

    // Close dropdown on outside click
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen]);

    return (
        <div className="transaction-date-picker-wrapper" ref={containerRef}>
            {/* Custom Input Trigger */}
            <button
                type="button"
                onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setIsOpen(!isOpen);
                }}
                className={cn(
                    'picker-input-custom',
                    isOpen && 'picker-input-open',
                    className
                )}
            >
                <Calendar className="picker-icon-left" />
                <span className="picker-display-text">
                    {getDisplayText()}
                </span>
                <ChevronDown className={cn(
                    'picker-icon-right',
                    isOpen && 'picker-icon-rotate'
                )} />
            </button>

            {/* Dropdown Panel */}
            {isOpen && (
                <div
                    className="picker-dropdown-wrapper"
                    onClick={(e) => e.stopPropagation()}
                >
                    {/* Navigation Arrows Container */}
                    <div className="picker-nav-container">
                        <button
                            type="button"
                            className="picker-nav-btn picker-nav-prev"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const prevBtn = document.querySelector('.picker-calendar-area .ant-picker-header-prev-btn') as HTMLButtonElement;
                                if (prevBtn) prevBtn.click();
                            }}
                        >
                            <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                            type="button"
                            className="picker-nav-btn picker-nav-next"
                            onClick={(e) => {
                                e.preventDefault();
                                e.stopPropagation();
                                const nextBtn = document.querySelector('.picker-calendar-area .ant-picker-header-next-btn') as HTMLButtonElement;
                                if (nextBtn) nextBtn.click();
                            }}
                        >
                            <ChevronRight className="w-5 h-5" />
                        </button>
                    </div>

                    {/* AntD DatePicker with inline calendar */}
                    <div className="picker-calendar-area">
                        <DatePicker
                            value={selectedDate}
                            onChange={handleDateChange}
                            disabledDate={disabledDate}
                            open={true}
                            format="MMM D, YYYY"
                            getPopupContainer={(trigger) => trigger.parentElement!}
                            className="picker-range-input-hidden"
                            placeholder="Select date"
                            style={{ position: 'absolute', left: -9999 }}
                        />
                    </div>
                </div>
            )}

            <style jsx>{`
                .transaction-date-picker-wrapper {
                    position: relative;
                }

                .picker-input-custom {
                    display: flex;
                    align-items: center;
                    width: 100%;
                    height: 2.5rem;
                    padding: 0 0.75rem;
                    font-size: 0.875rem;
                    border: 1px solid rgb(209 213 219);
                    border-radius: 0.375rem;
                    background-color: white;
                    cursor: pointer;
                    transition: all 0.2s;
                }

                .picker-input-custom:hover {
                    background-color: rgb(249 250 251);
                    border-color: rgb(156 163 175);
                }

                .picker-input-custom:focus,
                .picker-input-open {
                    outline: 2px solid rgb(34 197 94);
                    outline-offset: 2px;
                    border-color: rgb(34 197 94);
                }

                .picker-icon-left {
                    width: 1rem;
                    height: 1rem;
                    margin-right: 0.5rem;
                    color: rgb(107 114 128);
                }

                .picker-display-text {
                    flex: 1;
                    text-align: left;
                    color: rgb(17 24 39);
                }

                .picker-icon-right {
                    width: 1rem;
                    height: 1rem;
                    margin-left: 0.5rem;
                    color: rgb(107 114 128);
                    transition: transform 0.2s;
                }

                .picker-icon-rotate {
                    transform: rotate(180deg);
                }

                .picker-dropdown-wrapper {
                    position: absolute;
                    top: calc(100% + 0.5rem);
                    left: 0;
                    z-index: 50;
                    background-color: white;
                    border: 1px solid rgb(229 231 235);
                    border-radius: 0.5rem;
                    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
                    min-width: 280px;
                }

                .picker-nav-container {
                    position: absolute;
                    top: 0.75rem;
                    left: 0.75rem;
                    right: 0.75rem;
                    display: flex;
                    justify-content: space-between;
                    z-index: 10;
                    pointer-events: none;
                }

                .picker-nav-btn {
                    width: 2rem;
                    height: 2rem;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    background-color: white;
                    border: 1px solid rgb(229 231 235);
                    border-radius: 0.375rem;
                    cursor: pointer;
                    transition: all 0.2s;
                    pointer-events: auto;
                    color: rgb(107 114 128);
                }

                .picker-nav-btn:hover {
                    background-color: rgb(243 244 246);
                    border-color: rgb(209 213 219);
                    color: rgb(75 85 99);
                }

                .picker-calendar-area {
                    position: relative;
                    padding: 0.75rem;
                }

                .picker-range-input-hidden {
                    position: absolute !important;
                    left: -9999px !important;
                }

                /* Dark mode */
                @media (prefers-color-scheme: dark) {
                    .picker-input-custom {
                        background-color: rgb(17 24 39);
                        border-color: rgb(55 65 81);
                        color: white;
                    }

                    .picker-input-custom:hover {
                        background-color: rgb(31 41 55);
                        border-color: rgb(75 85 99);
                    }

                    .picker-input-open {
                        outline-color: rgb(34 197 94);
                        border-color: rgb(34 197 94);
                    }

                    .picker-dropdown-wrapper {
                        background-color: rgb(31 41 55);
                        border-color: rgb(55 65 81);
                    }

                    .picker-display-text {
                        color: white;
                    }

                    .picker-icon-left,
                    .picker-icon-right {
                        color: rgb(156 163 175);
                    }

                    .picker-nav-btn {
                        background-color: rgb(31 41 55);
                        border-color: rgb(55 65 81);
                        color: rgb(156 163 175);
                    }

                    .picker-nav-btn:hover {
                        background-color: rgb(55 65 81);
                        border-color: rgb(75 85 99);
                        color: rgb(209 213 219);
                    }
                }

                /* AntD Calendar Customization */
                :global(.ant-picker-dropdown) {
                    display: none !important;
                }

                :global(.ant-picker-panel) {
                    border: none !important;
                    box-shadow: none !important;
                }

                :global(.ant-picker-cell-in-view.ant-picker-cell-today .ant-picker-cell-inner::before) {
                    border-color: rgb(34 197 94) !important;
                }

                :global(.ant-picker-cell-in-view.ant-picker-cell-selected .ant-picker-cell-inner) {
                    background-color: rgb(34 197 94) !important;
                }

                :global(.ant-picker-cell:hover:not(.ant-picker-cell-selected) .ant-picker-cell-inner) {
                    background-color: rgb(220 252 231) !important;
                }

                /* Dark mode AntD Calendar */
                @media (prefers-color-scheme: dark) {
                    :global(.ant-picker-panel) {
                        background-color: rgb(31 41 55) !important;
                        color: white !important;
                    }

                    :global(.ant-picker-header) {
                        color: white !important;
                        border-bottom-color: rgb(55 65 81) !important;
                    }

                    :global(.ant-picker-header button) {
                        color: white !important;
                    }

                    :global(.ant-picker-content th) {
                        color: rgb(156 163 175) !important;
                    }

                    :global(.ant-picker-cell) {
                        color: rgb(209 213 219) !important;
                    }

                    :global(.ant-picker-cell-disabled) {
                        color: rgb(75 85 99) !important;
                    }

                    :global(.ant-picker-cell:hover:not(.ant-picker-cell-selected) .ant-picker-cell-inner) {
                        background-color: rgb(55 65 81) !important;
                    }
                }
            `}</style>
        </div>
    );
}
