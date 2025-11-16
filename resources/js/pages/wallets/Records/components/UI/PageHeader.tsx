// resources/js/pages/wallets/Records/Components/UI/PageHeader.tsx
// VERSION: 1.0 - Page Header Component
// LAST UPDATED: 2025-01-16
// PURPOSE: Displays page title, subtitle, and primary action button

import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface PageHeaderProps {
    title: string;
    subtitle?: string;
    totalRecords?: number;
    onAddClick?: () => void;
    showAddButton?: boolean;
}

export default function PageHeader({
    title,
    subtitle,
    totalRecords = 0,
    onAddClick,
    showAddButton = true
}: PageHeaderProps) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            {/* Title Section */}
            <div>
                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {title}
                </h1>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                    {subtitle || `${totalRecords} total records`}
                </p>
            </div>

            {/* Action Button */}
            {showAddButton && onAddClick && (
                <Button
                    onClick={onAddClick}
                    size="sm"
                    className="w-full sm:w-auto"
                >
                    <Plus className="mr-1.5 h-4 w-4" />
                    Add Transaction
                </Button>
            )}
        </div>
    );
}
