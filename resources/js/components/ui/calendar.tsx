"use client"

import * as React from "react"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { DayPicker } from "react-day-picker"

import { cn } from "@/lib/utils"
import { buttonVariants } from "@/components/ui/button"

export type CalendarProps = React.ComponentProps<typeof DayPicker>

function Calendar({
    className,
    classNames,
    showOutsideDays = true,
    ...props
}: CalendarProps) {
    return (
        <DayPicker
            showOutsideDays={showOutsideDays}
            className={cn("p-3", className)}
            classNames={{
                months: "flex flex-col sm:flex-row space-y-4 sm:space-x-4 sm:space-y-0",
                month: "space-y-4",
                caption: "flex justify-center pt-1 relative items-center",
                caption_label: "text-sm font-medium",
                nav: "space-x-1 flex items-center",

                // Colored Navigation Arrows
                nav_button: cn(
                    buttonVariants({ variant: "outline" }),
                    "h-7 w-7 bg-transparent p-0 opacity-50 hover:opacity-100",
                    "border-primary/20 hover:bg-primary/10 hover:border-primary/40",
                    "text-primary transition-all"
                ),
                nav_button_previous: "absolute left-1",
                nav_button_next: "absolute right-1",

                table: "w-full border-collapse space-y-1",
                head_row: "flex",
                head_cell:
                    "text-muted-foreground rounded-md w-9 font-normal text-[0.8rem]",
                row: "flex w-full mt-2",

                cell: "h-9 w-9 text-center text-sm p-0 relative [&:has([aria-selected].day-range-end)]:rounded-r-md [&:has([aria-selected].day-outside)]:bg-accent/50 [&:has([aria-selected])]:bg-accent first:[&:has([aria-selected])]:rounded-l-md last:[&:has([aria-selected])]:rounded-r-md focus-within:relative focus-within:z-20",

                day: cn(
                    buttonVariants({ variant: "ghost" }),
                    "h-9 w-9 p-0 font-normal aria-selected:opacity-100"
                ),

                day_range_end: "day-range-end",

                // Selected Date - Blue Background with White Text
                day_selected:
                    "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground font-bold",

                // ✅ TODAY'S DATE - RING CIRCLE (FORCED STYLING)
                day_today: cn(
                    "!bg-transparent", // Force transparent background
                    "!text-primary dark:!text-primary", // Force primary color text
                    "!font-bold", // Force bold
                    "ring-2 ring-primary ring-offset-2", // RING STYLE
                    "hover:!bg-accent hover:!text-accent-foreground", // Hover effect
                    // When selected, override ring with solid background
                    "aria-selected:!bg-primary aria-selected:!text-primary-foreground",
                    "aria-selected:!ring-0 aria-selected:!ring-offset-0" // Remove ring when selected
                ),

                day_outside:
                    "day-outside text-muted-foreground opacity-50 aria-selected:bg-accent/50 aria-selected:text-muted-foreground aria-selected:opacity-30",

                // Disabled Dates (Future) - Gray + No Click
                day_disabled: "text-muted-foreground opacity-30 cursor-not-allowed hover:bg-transparent",

                day_range_middle:
                    "aria-selected:bg-accent aria-selected:text-accent-foreground",

                day_hidden: "invisible",
                ...classNames,
            }}
            components={{
                // Colored Arrow Icons
                IconLeft: ({ ...props }) => (
                    <ChevronLeft className="h-4 w-4 text-primary" {...props} />
                ),
                IconRight: ({ ...props }) => (
                    <ChevronRight className="h-4 w-4 text-primary" {...props} />
                ),
            }}
            {...props}
        />
    )
}
Calendar.displayName = "Calendar"

export { Calendar }
