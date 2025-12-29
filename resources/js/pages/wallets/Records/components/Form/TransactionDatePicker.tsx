// resources/js/pages/wallets/Records/Form/TransactionDatePicker.tsx
// VERSION: 5.0 - FIXED: String-based dates to prevent timezone issues

import React, { useState, useRef, useEffect } from 'react';
import { DatePicker } from 'antd';
import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import isSameOrBefore from 'dayjs/plugin/isSameOrBefore';
import isSameOrAfter from 'dayjs/plugin/isSameOrAfter';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

dayjs.extend(customParseFormat);
dayjs.extend(isSameOrBefore);
dayjs.extend(isSameOrAfter);

interface TransactionDatePickerProps {
    value: string;
    onChange: (date: string) => void;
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
        value ? dayjs(value, 'YYYY-MM-DD') : null
    );

    const handleDateChange = (date: Dayjs | null) => {
        setSelectedDate(date);
        if (date) {
            const dateString = date.format('YYYY-MM-DD');
            onChange(dateString);
            setIsOpen(false);
        }
    };

    useEffect(() => {
        if (value) {
            const parsed = dayjs(value, 'YYYY-MM-DD');
            if (parsed.isValid()) {
                setSelectedDate(parsed);
            }
        } else {
            setSelectedDate(null);
        }
    }, [value]);

    const disabledDate = (current: Dayjs) => {
        return current && current.isAfter(dayjs(), 'day');
    };

    const getDisplayText = () => {
        if (!selectedDate || !selectedDate.isValid()) return placeholder;
        const isToday = selectedDate.isSame(dayjs(), 'day');
        if (isToday) return 'Today';
        return selectedDate.format('MMM D, YYYY');
    };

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
        <>
            <div className="transaction-date-picker-wrapper" ref={containerRef}>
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

                {isOpen && (
                    <div
                        className="picker-dropdown-wrapper"
                        onClick={(e) => e.stopPropagation()}
                    >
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

                        <div className="picker-calendar-area">
                            <DatePicker
                                value={selectedDate}
                                onChange={handleDateChange}
                                disabledDate={disabledDate}
                                open={true}
                                format="YYYY-MM-DD"
                                getPopupContainer={(trigger) => trigger.parentElement!}
                                className="picker-range-input-hidden"
                                placeholder="Select date"
                                style={{ position: 'absolute', left: -9999 }}
                            />
                        </div>
                    </div>
                )}
            </div>

            <style>{`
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
            `}</style>
        </>
    );
}
