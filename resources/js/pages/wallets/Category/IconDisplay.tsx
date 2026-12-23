import React from 'react';
import * as Icons from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from '@/components/ui/tooltip';

interface IconDisplayProps {
    iconName?: string;
    size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
    className?: string;
    style?: React.CSSProperties;
    showTooltip?: boolean; // ✅ NEW: Enable/disable tooltip
}

const IconDisplay: React.FC<IconDisplayProps> = ({
    iconName,
    size = 'md',
    className = '',
    style,
    showTooltip = true // ✅ Default: tooltip enabled
}) => {
    // Size mapping
    const sizeClasses = {
        xs: 'w-3 h-3',
        sm: 'w-4 h-4',
        md: 'w-5 h-5',
        lg: 'w-6 h-6',
        xl: 'w-8 h-8',
    };

    // Get icon component from lucide-react
    const IconComponent = iconName ? (Icons as unknown as Record<string, React.ElementType | undefined>)[iconName] : null;

    // If icon not found, show placeholder
    if (!IconComponent) {
        return (
            <div
                className={`${sizeClasses[size]} ${className} flex items-center justify-center bg-gray-200 dark:bg-gray-700 rounded text-gray-500 dark:text-gray-400 text-xs font-mono`}
                style={style}
                title={iconName}
            >
                ?
            </div>
        );
    }

    const iconElement = (
        <IconComponent
            className={`${sizeClasses[size]} ${className}`}
            style={style}
        />
    );

    // ✅ Wrap with tooltip if enabled
    if (showTooltip) {
        return (
            <TooltipProvider delayDuration={300}>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <span className="inline-flex cursor-help">
                            {iconElement}
                        </span>
                    </TooltipTrigger>
                    <TooltipContent
                        side="top"
                        className="bg-gray-900 dark:bg-gray-700 text-white text-xs px-2 py-1"
                    >
                        <p>{iconName}</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        );
    }

    // Return icon without tooltip
    return iconElement;
};

export default IconDisplay;
