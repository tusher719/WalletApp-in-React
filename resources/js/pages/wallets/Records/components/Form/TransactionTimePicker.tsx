// resources/js/pages/wallets/Records/Form/TransactionTimePicker.tsx
// VERSION: 3.0 - FULLY EDITABLE TIME INPUTS

import React, { useState, useEffect } from 'react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Clock, ChevronUp, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TransactionTimePickerProps {
    value: string; // "HH:mm" format
    onChange: (time: string) => void;
    className?: string;
}

export default function TransactionTimePicker({
    value,
    onChange,
    className
}: TransactionTimePickerProps) {
    const [isOpen, setIsOpen] = useState(false);
    const [hours, setHours] = useState('00');
    const [minutes, setMinutes] = useState('00');

    // Parse initial value
    useEffect(() => {
        if (value) {
            const [h, m] = value.split(':');
            setHours(h || '00');
            setMinutes(m || '00');
        }
    }, [value]);

    // Format time for display (12-hour format)
    const formatTime12Hour = (time: string) => {
        if (!time) return 'Select time';
        const [h, m] = time.split(':');
        const hour = parseInt(h);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
        return `${hour12}:${m} ${ampm}`;
    };

    // ✅ Handle hour change (fully editable)
    const handleHourChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;

        // Allow empty for typing
        if (value === '') {
            setHours('');
            return;
        }

        // Parse and validate
        let numValue = parseInt(value);
        if (isNaN(numValue)) return;

        // Clamp between 0-23
        if (numValue < 0) numValue = 0;
        if (numValue > 23) numValue = 23;

        setHours(numValue.toString().padStart(2, '0'));
    };

    // ✅ Handle minute change (fully editable)
    const handleMinuteChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        let value = e.target.value;

        // Allow empty for typing
        if (value === '') {
            setMinutes('');
            return;
        }

        // Parse and validate
        let numValue = parseInt(value);
        if (isNaN(numValue)) return;

        // Clamp between 0-59
        if (numValue < 0) numValue = 0;
        if (numValue > 59) numValue = 59;

        setMinutes(numValue.toString().padStart(2, '0'));
    };

    // ✅ On blur, format properly
    const handleHourBlur = () => {
        if (hours === '') {
            setHours('00');
        } else {
            const numHours = parseInt(hours);
            setHours(numHours.toString().padStart(2, '0'));
        }
    };

    const handleMinuteBlur = () => {
        if (minutes === '') {
            setMinutes('00');
        } else {
            const numMinutes = parseInt(minutes);
            setMinutes(numMinutes.toString().padStart(2, '0'));
        }
    };

    // Increment/Decrement functions
    const incrementHours = () => {
        const newHours = (parseInt(hours) + 1) % 24;
        setHours(newHours.toString().padStart(2, '0'));
    };

    const decrementHours = () => {
        const newHours = (parseInt(hours) - 1 + 24) % 24;
        setHours(newHours.toString().padStart(2, '0'));
    };

    const incrementMinutes = () => {
        const newMinutes = (parseInt(minutes) + 1) % 60;
        setMinutes(newMinutes.toString().padStart(2, '0'));
    };

    const decrementMinutes = () => {
        const newMinutes = (parseInt(minutes) - 1 + 60) % 60;
        setMinutes(newMinutes.toString().padStart(2, '0'));
    };

    // Quick time presets
    const quickTimes = [
        { label: 'Now', time: new Date().toTimeString().split(' ')[0].substring(0, 5) },
        { label: '9 AM', time: '09:00' },
        { label: '12 PM', time: '12:00' },
        { label: '3 PM', time: '15:00' },
        { label: '6 PM', time: '18:00' },
        { label: '9 PM', time: '21:00' },
    ];

    const applyTime = () => {
        const finalHours = hours === '' ? '00' : hours;
        const finalMinutes = minutes === '' ? '00' : minutes;
        onChange(`${finalHours}:${finalMinutes}`);
        setIsOpen(false);
    };

    return (
        <Popover open={isOpen} onOpenChange={setIsOpen}>
            <PopoverTrigger asChild>
                <Button
                    type="button"
                    variant="outline"
                    className={cn(
                        "w-full h-10 justify-start text-left font-normal",
                        !value && "text-muted-foreground",
                        className
                    )}
                >
                    <Clock className="mr-2 h-4 w-4" />
                    {value ? formatTime12Hour(value) : 'Select time'}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
                <div className="p-4 space-y-4">
                    {/* Time Display */}
                    <div className="text-center">
                        <p className="text-sm text-gray-500 dark:text-gray-400">Set Time</p>
                        <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
                            {formatTime12Hour(`${hours}:${minutes}`)}
                        </p>
                    </div>

                    {/* Time Inputs with Spinners */}
                    <div className="flex items-center justify-center gap-2">
                        {/* Hours */}
                        <div className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={incrementHours}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                                <ChevronUp className="h-4 w-4" />
                            </button>
                            <Input
                                type="number"
                                min="0"
                                max="23"
                                value={hours}
                                onChange={handleHourChange}
                                onBlur={handleHourBlur}
                                className="w-16 h-12 text-center text-2xl font-bold"
                            />
                            <button
                                type="button"
                                onClick={decrementHours}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                                <ChevronDown className="h-4 w-4" />
                            </button>
                        </div>

                        <span className="text-2xl font-bold">:</span>

                        {/* Minutes */}
                        <div className="flex flex-col items-center">
                            <button
                                type="button"
                                onClick={incrementMinutes}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                                <ChevronUp className="h-4 w-4" />
                            </button>
                            <Input
                                type="number"
                                min="0"
                                max="59"
                                value={minutes}
                                onChange={handleMinuteChange}
                                onBlur={handleMinuteBlur}
                                className="w-16 h-12 text-center text-2xl font-bold"
                            />
                            <button
                                type="button"
                                onClick={decrementMinutes}
                                className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded"
                            >
                                <ChevronDown className="h-4 w-4" />
                            </button>
                        </div>
                    </div>

                    {/* Quick Select Buttons */}
                    <div className="space-y-2">
                        <p className="text-xs text-gray-500 dark:text-gray-400 text-center">Quick Select</p>
                        <div className="grid grid-cols-3 gap-2">
                            {quickTimes.map((qt) => (
                                <Button
                                    key={qt.label}
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => {
                                        const [h, m] = qt.time.split(':');
                                        setHours(h);
                                        setMinutes(m);
                                    }}
                                    className="text-xs"
                                >
                                    {qt.label}
                                </Button>
                            ))}
                        </div>
                    </div>

                    {/* Done Button */}
                    <Button
                        type="button"
                        onClick={applyTime}
                        className="w-full bg-green-600 hover:bg-green-700 text-white"
                    >
                        Done
                    </Button>
                </div>
            </PopoverContent>
        </Popover>
    );
}
