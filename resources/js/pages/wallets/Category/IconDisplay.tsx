// resources/js/pages/wallets/Category/IconDisplay.tsx
// VERSION: 3.0 - Dynamic icon loading with color support
// LAST UPDATED: 2025-01-18

import * as Icons from 'lucide-react';

interface IconDisplayProps {
    iconName?: string;
    className?: string;
    size?: 'sm' | 'md' | 'lg';
    style?: React.CSSProperties;
}

export default function IconDisplay({ iconName, className = '', size = 'md', style }: IconDisplayProps) {
    if (!iconName) {
        return <span className={`text-neutral-400 ${className}`}>—</span>;
    }

    // Dynamically get icon component
    const IconComponent = Icons[iconName as keyof typeof Icons] as React.ComponentType<{
        className?: string;
        style?: React.CSSProperties;
    }>;

    if (!IconComponent) {
        // Fallback to AlertCircle if icon not found
        const FallbackIcon = Icons.AlertCircle;
        const sizeClass = {
            sm: 'h-4 w-4',
            md: 'h-5 w-5',
            lg: 'h-6 w-6',
        }[size];

        return <FallbackIcon className={`${sizeClass} ${className} text-neutral-400`} style={style} />;
    }

    const sizeClass = {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-6 w-6',
    }[size];

    return <IconComponent className={`${sizeClass} ${className}`} style={style} />;
}
