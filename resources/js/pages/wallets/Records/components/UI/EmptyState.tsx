// resources/js/pages/wallets/Records/Components/UI/EmptyState.tsx
// VERSION: 1.0 - Empty State Component
// LAST UPDATED: 2025-01-16
// PURPOSE: Shows message when no transactions are found

import React from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { FileX, Plus } from 'lucide-react';

interface EmptyStateProps {
    message?: string;
    showAddButton?: boolean;
    onAddClick?: () => void;
}

export default function EmptyState({
    message = 'No transactions found',
    showAddButton = false,
    onAddClick
}: EmptyStateProps) {
    return (
        <Card className="p-8 text-center">
            <div className="flex flex-col items-center justify-center space-y-4">
                {/* Icon */}
                <div className="rounded-full bg-gray-100 p-4 dark:bg-gray-800">
                    <FileX className="h-8 w-8 text-gray-400" />
                </div>

                {/* Message */}
                <div className="space-y-1">
                    <p className="text-lg font-medium text-gray-900 dark:text-white">
                        {message}
                    </p>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                        Try adjusting your filters or create a new transaction
                    </p>
                </div>

                {/* Optional Add Button */}
                {showAddButton && onAddClick && (
                    <Button onClick={onAddClick} size="sm" className="mt-2">
                        <Plus className="mr-1.5 h-4 w-4" />
                        Add Transaction
                    </Button>
                )}
            </div>
        </Card>
    );
}
