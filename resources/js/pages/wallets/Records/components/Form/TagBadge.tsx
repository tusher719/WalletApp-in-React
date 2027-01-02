// resources/js/pages/wallets/Records/Components/Form/TagBadge.tsx
// VERSION: 1.0 - Reusable Tag Badge
// LAST UPDATED: 2025-01-16
// PURPOSE: Displays a single tag with icon and color

import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Tag as TagIcon } from 'lucide-react';
import { ItemIcon } from '@/lib/icons';

interface Tag {
    id: number;
    name: string;
    color: string;
    icon: string;
}

interface TagBadgeProps {
    tag: Tag;
    isSelected?: boolean;
    onClick?: () => void;
    showIcon?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

export default function TagBadge({
    tag,
    isSelected = false,
    onClick,
    showIcon = true,
    size = 'md'
}: TagBadgeProps) {
    const sizeClasses = {
        sm: 'text-xs px-2 py-0.5',
        md: 'text-xs px-3 py-1',
        lg: 'text-sm px-4 py-1.5'
    };

    const iconSizes = {
        sm: 'h-3 w-3',
        md: 'h-3 w-3',
        lg: 'h-4 w-4'
    };

    return (
        <Badge
            variant={isSelected ? 'default' : 'outline'}
            className={`
                ${sizeClasses[size]}
                ${onClick ? 'cursor-pointer transition-all hover:scale-105' : ''}
            `}
            onClick={onClick}
            style={isSelected ? {
                backgroundColor: tag.color,
                borderColor: tag.color,
                color: 'white'
            } : {
                backgroundColor: tag.color + '20',
                borderColor: tag.color + '40',
                color: tag.color
            }}
        >
            {showIcon && <ItemIcon name={tag.icon} missing={<TagIcon className={`mr-1 ${iconSizes[size]}`} />} className={`mr-1 ${iconSizes[size]}`} />}
            {tag.name}
        </Badge>
    );
}
