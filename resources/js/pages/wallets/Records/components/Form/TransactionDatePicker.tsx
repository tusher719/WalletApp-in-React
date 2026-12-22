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
                            />
                        </div>
                    </div>
                )}
            </div>
        </>
    );
}
