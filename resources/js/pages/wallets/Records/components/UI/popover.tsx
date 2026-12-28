// resources/js/pages/wallets/Records/components/UI/popover
import { cn } from '@/lib/utils';
import * as React from 'react';

interface PopoverContextValue {
    open: boolean;
    setOpen: (open: boolean) => void;
}

const PopoverContext = React.createContext<PopoverContextValue | undefined>(undefined);

export function Popover({ children }: { children: React.ReactNode }) {
    const [open, setOpen] = React.useState(false);

    return <PopoverContext.Provider value={{ open, setOpen }}>{children}</PopoverContext.Provider>;
}

export function PopoverTrigger({ children, asChild }: { children: React.ReactElement; asChild?: boolean }) {
    const context = React.useContext(PopoverContext);
    if (!context) throw new Error('PopoverTrigger must be used within Popover');

    const handleClick = () => context.setOpen(!context.open);

    if (asChild) {
        return React.cloneElement(children, { onClick: handleClick } as React.HTMLAttributes<HTMLElement>);
    }

    return <button onClick={handleClick}>{children}</button>;
}

export function PopoverContent({
    children,
    className,
    align = 'center',
}: {
    children: React.ReactNode;
    className?: string;
    align?: 'start' | 'center' | 'end';
}) {
    const context = React.useContext(PopoverContext);
    const ref = React.useRef<HTMLDivElement>(null);

    if (!context) throw new Error('PopoverContent must be used within Popover');

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (ref.current && !ref.current.contains(event.target as Node)) {
                context.setOpen(false);
            }
        };

        if (context.open) {
            document.addEventListener('mousedown', handleClickOutside);
            return () => document.removeEventListener('mousedown', handleClickOutside);
        }
    }, [context.open, context]);

    if (!context.open) return null;

    return (
        <div
            ref={ref}
            className={cn(
                'absolute z-50 mt-1 rounded-md border border-gray-200 bg-white shadow-lg dark:border-gray-700 dark:bg-gray-800',
                align === 'start' && 'left-0',
                align === 'center' && 'left-1/2 -translate-x-1/2',
                align === 'end' && 'right-0',
                className,
            )}
        >
            {children}
        </div>
    );
}
