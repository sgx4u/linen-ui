"use client";

import { type JSX, useState } from "react";
import { cn } from "linen-ui";

import {
    Calendar,
    CalendarDay,
    CalendarGrid,
    CalendarHeader,
    CalendarMonth,
    CalendarMonthSelect,
    CalendarNext,
    CalendarPrevious,
    CalendarYearSelect,
    currentDay,
    formatDay,
} from "@/components/ui/calendar";

/** What is planned, by the day of any month. */
const PLAN: Record<string, { title: string; note: string; color: string }> = {
    "05": {
        title: "Docs review",
        note: "Read the new examples",
        color: "bg-warn",
    },
    "12": {
        title: "Theme update",
        note: "New colors for the dark theme",
        color: "bg-secondary",
    },
    "20": {
        title: "Release day",
        note: "Publish the new version",
        color: "bg-success",
    },
};

/** Writes a day in full, such as `Saturday, December 12`. */
function longDay(day: string): string {
    return formatDay(day, "en", {
        weekday: "long",
        month: "long",
        day: "numeric",
    });
}

export function CalendarPlanDemo(): JSX.Element {
    const [day, setDay] = useState(() => `${currentDay().slice(0, 7)}-12`);
    const plan = PLAN[day.slice(8)];

    return (
        <div className="flex flex-col items-center gap-6 tablet:flex-row tablet:items-start">
            <Calendar label="Plan" value={day} onValueChange={setDay}>
                <CalendarMonth>
                    <CalendarHeader>
                        <CalendarPrevious />
                        <div className="flex gap-1">
                            <CalendarMonthSelect />
                            <CalendarYearSelect />
                        </div>
                        <CalendarNext />
                    </CalendarHeader>
                    <CalendarGrid>
                        {(each) => {
                            const planned = PLAN[each.slice(8)];
                            if (!planned) return <CalendarDay day={each} />;

                            return (
                                <span className="relative block">
                                    <CalendarDay
                                        day={each}
                                        aria-label={`${longDay(each)}, ${planned.title}`}
                                    />
                                    <span
                                        className={cn(
                                            "pointer-events-none absolute inset-x-0 bottom-0.5 mx-auto size-1.5 rounded-full",
                                            planned.color,
                                        )}
                                    />
                                </span>
                            );
                        }}
                    </CalendarGrid>
                </CalendarMonth>
            </Calendar>

            <div role="status" className="w-60 text-sm tablet:pbs-2">
                <p className="font-medium">{longDay(day)}</p>
                {plan ? (
                    <div className="mbs-3 flex gap-2 rounded-xl border p-3">
                        <span className={cn("w-1 rounded-full", plan.color)} />
                        <div>
                            <p className="font-semibold">{plan.title}</p>
                            <p className="text-muted-foreground">{plan.note}</p>
                        </div>
                    </div>
                ) : (
                    <p className="mbs-3 text-muted-foreground">
                        Nothing is planned.
                    </p>
                )}
            </div>
        </div>
    );
}
