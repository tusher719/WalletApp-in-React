// resources/js/pages/wallets/Account/Activity/Header.tsx
/*
========================================
📝 FILE MEMORY & AI WORKFLOW
========================================
File: Activity/Header.tsx
Version: v3.0.0
Last Updated: 2025-01-17

✅ Completed Features:
- Edit account modal integration
- Delete account with confirmation
- Date range badge display (merged from Activity & Records)
- Refresh button with loading state
- localStorage sync for date range
- Center layout with Edit/Delete buttons
- Preset name + date range display

❌ Pending Tasks:
- None

🛠 AI Workflow Rules:
DO:
- Keep badge in center with Edit/Delete
- Update refresh logic for full data reload
- Maintain localStorage STORAGE_KEY consistency

DON'T:
- Remove Edit/Delete functionality
- Change modal import structure
- Modify Swal alert styling

📊 Version Bump Rules:
- Patch (x.x.1): Button style changes
- Minor (x.1.0): New button or feature
- Major (3.0.0): Layout restructure (DONE)

📜 Updates Log:
- v3.0.0 (2025-01-17): Merged date badge from Activity & Records, added refresh button
- v2.0.0 (2025-01-16): Added Edit modal and Delete functionality
- v1.0.0 (Initial): Basic header with back button
========================================
*/

import { Link, router } from "@inertiajs/react";
import { ChevronLeft, Pencil, Trash2, Calendar, RefreshCw } from "lucide-react";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import EditAccountModal from "../EditAccountModal";
import Swal from "sweetalert2";

const STORAGE_KEY = 'records_date_range';

interface HeaderProps {
    account: any;
    dateRange?: {
        start_date: string;
        end_date: string;
    };
}

export default function Header({ account, dateRange }: HeaderProps) {
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [currentDateRange, setCurrentDateRange] = useState<any>(null);

    // Load date range from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
            try {
                const parsed = JSON.parse(saved);
                setCurrentDateRange(parsed);
            } catch (error) {
                console.error('Failed to parse date range:', error);
            }
        }
    }, []);

    // Update when dateRange prop changes
    useEffect(() => {
        if (dateRange) {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    setCurrentDateRange(parsed);
                } catch (error) {
                    console.error('Failed to parse date range:', error);
                }
            }
        }
    }, [dateRange]);

    const handleEdit = () => {
        setIsEditModalOpen(true);
    };

    const handleDelete = () => {
        Swal.fire({
            title: "Are you sure?",
            html: `Delete account <strong style="color: #ef4444;">"${account.name}"</strong>?<br><span style="font-size: 14px; color: #6b7280;">This will archive the account and all its data.</span>`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonColor: "#dc2626",
            cancelButtonColor: "#6b7280",
            confirmButtonText: "Yes, delete it!",
            cancelButtonText: "Cancel",
        }).then((result) => {
            if (result.isConfirmed) {
                setProcessing(true);
                router.delete(route("account.destroy", account.slug), {
                    preserveScroll: true,
                    preserveState: false,
                    onSuccess: () => {
                        Swal.fire({
                            icon: "success",
                            title: "Deleted!",
                            text: "Account has been archived.",
                            timer: 2000,
                            showConfirmButton: false,
                            toast: true,
                            position: "top-end",
                        });
                        router.visit(route("account.index"));
                    },
                    onError: (errors) => {
                        setProcessing(false);
                        Swal.fire({
                            icon: "error",
                            title: "Failed!",
                            text: Object.values(errors).join(", "),
                            toast: true,
                            position: "top-end",
                            timer: 3000,
                            showConfirmButton: false,
                        });
                    },
                });
            }
        });
    };

    // Refresh data with current date range
    const handleRefresh = () => {
        setIsRefreshing(true);

        const params = currentDateRange
            ? {
                  start_date: currentDateRange.start_date,
                  end_date: currentDateRange.end_date,
              }
            : {};

        router.get(route("account.activity", account.slug), params, {
            preserveState: true,
            preserveScroll: true,
            only: ["records", "stats", "dailyTrend", "monthlyTrend", "groupBy", "dateRange", "previousPeriod"],
            onFinish: () => {
                setIsRefreshing(false);
            },
        });
    };

    // Format preset name for display
    const getPresetLabel = () => {
        if (!currentDateRange?.preset) return "All Time";

        const labels: Record<string, string> = {
            "Today": "Today",
            "Yesterday": "Yesterday",
            "This Week": "This Week",
            "Previous Week": "Previous Week",
            "This Month": "This Month",
            "Previous Month": "Previous Month",
            "This Year": "This Year",
            "Last 7 Days": "Last 7 Days",
            "Last 30 Days": "Last 30 Days",
            "Last 90 Days": "Last 90 Days",
            "Last 12 Months": "Last 12 Months",
            "All Time": "All Time",
        };

        return labels[currentDateRange.preset] || "Custom Range";
    };

    // Format date range
    const formatDateRange = () => {
        if (!dateRange?.start_date || !dateRange?.end_date) return "Last 6 months";

        const startDate = new Date(dateRange.start_date);
        const endDate = new Date(dateRange.end_date);

        // Check if same day
        if (startDate.toDateString() === endDate.toDateString()) {
            return startDate.toLocaleDateString("en-US", {
                month: "short",
                day: "numeric",
                year: "numeric",
            });
        }

        // Check if same month and year
        if (
            startDate.getMonth() === endDate.getMonth() &&
            startDate.getFullYear() === endDate.getFullYear()
        ) {
            const start = startDate.getDate();
            const end = endDate.getDate();
            const month = startDate.toLocaleDateString("en-US", { month: "short" });
            const year = startDate.getFullYear();

            return `${month} ${start} - ${end}, ${year}`;
        }

        // Different months
        const start = startDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });
        const end = endDate.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
        });

        return `${start} - ${end}`;
    };

    return (
        <>
            <div className="flex items-center justify-between bg-gradient-to-r from-gray-200 to-gray-300 p-4 dark:from-gray-800 dark:to-gray-900">
                {/* Left: Back Button */}
                <div className="flex items-center font-bold text-gray-800 dark:text-white">
                    <div className="cursor-pointer rounded p-2 transition-colors hover:bg-gray-400/50 dark:hover:bg-gray-700">
                        <Link href={route("account.index")} className="block w-full">
                            <ChevronLeft className="h-8 w-8 text-gray-800 dark:text-gray-200" />
                        </Link>
                    </div>
                    <span className="ml-2">Account Details</span>
                </div>

                {/* Center: Date Range Badge + Refresh */}
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 rounded-lg bg-white/50 px-3 py-2 dark:bg-gray-700/50">
                        <div className="rounded-md bg-blue-500 p-1.5">
                            <Calendar className="h-4 w-4 text-white" />
                        </div>
                        <div>
                            <p className="text-xs font-semibold text-gray-900 dark:text-white">
                                {getPresetLabel()}
                            </p>
                            <p className="text-[10px] text-gray-600 dark:text-gray-400">
                                {formatDateRange()}
                            </p>
                        </div>
                    </div>

                    <Button
                        onClick={handleRefresh}
                        disabled={isRefreshing}
                        size="sm"
                        variant="outline"
                        className="gap-1.5 bg-white dark:bg-gray-700"
                    >
                        <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
                        {isRefreshing ? "Refreshing..." : "Refresh"}
                    </Button>
                </div>

                {/* Right: Edit & Delete Buttons */}
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={handleEdit}
                        disabled={processing}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-amber-600 bg-white px-4 py-2 text-sm font-semibold text-amber-600 transition-all hover:bg-amber-600 hover:text-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-amber-600"
                    >
                        <Pencil className="h-4 w-4" />
                        Edit
                    </button>

                    <button
                        type="button"
                        onClick={handleDelete}
                        disabled={processing}
                        className="inline-flex cursor-pointer items-center gap-2 rounded-lg border-2 border-red-600 bg-white px-4 py-2 text-sm font-semibold text-red-600 transition-all hover:bg-red-600 hover:text-white focus:outline-none disabled:cursor-not-allowed disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-red-600"
                    >
                        {processing ? (
                            <>
                                <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2 className="h-4 w-4" />
                                Delete
                            </>
                        )}
                    </button>
                </div>
            </div>

            {/* Edit Modal */}
            <EditAccountModal
                account={account}
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
            />
        </>
    );
}
