// resources/js/components/ui/pagination.tsx
import React from 'react';
import { Link, router } from '@inertiajs/react';
import { ChevronLeft, ChevronRight, MoreHorizontal } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PaginationLink {
    url: string | null;
    label: string;
    active: boolean;
}

interface PaginationProps {
    links: PaginationLink[];
    currentPage: number;
    lastPage: number;
    from: number;
    to: number;
    total: number;
    perPage?: number;
    className?: string;
}

const PER_PAGE_OPTIONS = [10, 25, 50, 100, 200];

export default function Pagination({
    links,
    currentPage,
    lastPage,
    from,
    to,
    total,
    perPage = 50,
    className
}: PaginationProps) {
    if (lastPage <= 1 && total <= 10) return null;

    const handlePerPageChange = (newPerPage: number) => {
        const currentUrl = new URL(window.location.href);
        currentUrl.searchParams.set('per_page', newPerPage.toString());
        currentUrl.searchParams.set('page', '1'); // Reset to first page

        router.get(currentUrl.pathname + currentUrl.search, {}, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    return (
        <div className={cn("flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700", className)}>
            {/* Left: Showing X to Y of Z results + Per Page Selector */}
            <div className="flex flex-col sm:flex-row items-center gap-3 text-sm text-gray-700 dark:text-gray-300">
                <p className="whitespace-nowrap">
                    Showing <span className="font-medium">{from}</span> to{' '}
                    <span className="font-medium">{to}</span> of{' '}
                    <span className="font-medium">{total}</span> results
                </p>

                {/* ✅ Per Page Selector */}
                <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-500 dark:text-gray-400">Show:</span>
                    <select
                        value={perPage}
                        onChange={(e) => handlePerPageChange(Number(e.target.value))}
                        className="px-2 py-1 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-colors cursor-pointer"
                    >
                        {PER_PAGE_OPTIONS.map((option) => (
                            <option key={option} value={option}>
                                {option} per page
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Right: Pagination buttons */}
            <div className="flex items-center gap-2">
                {links.map((link, index) => {
                    // Previous button
                    if (index === 0) {
                        return (
                            <Link
                                key="prev"
                                href={link.url ? `${link.url}&per_page=${perPage}` : '#'}
                                preserveScroll
                                preserveState
                                className={cn(
                                    "inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg border transition-colors",
                                    !link.url
                                        ? "border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                                        : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                                )}
                            >
                                <ChevronLeft className="h-4 w-4" />
                                <span className="ml-1 hidden md:inline">Previous</span>
                            </Link>
                        );
                    }

                    // Next button
                    if (index === links.length - 1) {
                        return (
                            <Link
                                key="next"
                                href={link.url ? `${link.url}&per_page=${perPage}` : '#'}
                                preserveScroll
                                preserveState
                                className={cn(
                                    "inline-flex items-center px-3 py-2 text-sm font-medium rounded-lg border transition-colors",
                                    !link.url
                                        ? "border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-600 cursor-not-allowed"
                                        : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                                )}
                            >
                                <span className="mr-1 hidden md:inline">Next</span>
                                <ChevronRight className="h-4 w-4" />
                            </Link>
                        );
                    }

                    // Page number buttons
                    const pageNumber = link.label;
                    const isEllipsis = pageNumber === '...';

                    if (isEllipsis) {
                        return (
                            <span
                                key={`ellipsis-${index}`}
                                className="inline-flex items-center px-2 py-2 text-sm font-medium text-gray-700 dark:text-gray-400"
                            >
                                <MoreHorizontal className="h-4 w-4" />
                            </span>
                        );
                    }

                    return (
                        <Link
                            key={index}
                            href={link.url ? `${link.url}&per_page=${perPage}` : '#'}
                            preserveScroll
                            preserveState
                            className={cn(
                                "inline-flex items-center justify-center w-10 h-10 text-sm font-medium rounded-lg border transition-colors",
                                link.active
                                    ? "border-green-500 bg-green-500 text-white"
                                    : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700"
                            )}
                        >
                            {pageNumber}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
}
