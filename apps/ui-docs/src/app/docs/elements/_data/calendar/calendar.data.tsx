import type { JSX, ReactNode } from "react";
import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

import { BrowserOnly } from "@/app/docs/_components/BrowserOnly";

/**
 * Centers the days of one month in its box. A Calendar keeps room for a sixth
 * week, which most months leave empty, so the same room goes above it.
 */
function OneMonth({ children }: { readonly children: ReactNode }): JSX.Element {
    return (
        <div className="pbs-9">
            <BrowserOnly>{children}</BrowserOnly>
        </div>
    );
}

/** The page of the Calendar. */
const element: DocsElementType = {
    demo: {
        file: "CalendarDefaultDemo.tsx",
        wrap: (demo) => <OneMonth>{demo}</OneMonth>,
    },
    examples: [
        {
            title: "Range",
            file: "CalendarRangeDemo.tsx",
            wrap: (demo) => <OneMonth>{demo}</OneMonth>,
        },
        {
            title: "Disabled days",
            file: "CalendarDisabledDemo.tsx",
            wrap: (demo) => <OneMonth>{demo}</OneMonth>,
        },
        {
            title: "With shortcuts",
            file: "CalendarShortcutsDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "With a plan",
            file: "CalendarPlanDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Language",
            file: "CalendarLanguageDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Persian and Hijri",
            file: "CalendarSystemsDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
        {
            title: "Week numbers",
            file: "CalendarWeekNumbersDemo.tsx",
            wrap: (demo) => <OneMonth>{demo}</OneMonth>,
        },
    ],
    modules: [
        {
            title: "Calendar Module",
            file: "CalendarModuleDemo.tsx",
            wrap: (demo) => <OneMonth>{demo}</OneMonth>,
        },
        {
            title: "Range Calendar Module",
            file: "CalendarRangeModuleDemo.tsx",
            wrap: (demo) => <BrowserOnly>{demo}</BrowserOnly>,
        },
    ],
    api: [
        "Calendar",
        "CalendarGrid",
        "CalendarDay",
        "CalendarMonth",
        "CalendarHeader",
        "CalendarPrevious",
        "CalendarNext",
        "CalendarMonthSelect",
        "CalendarYearSelect",
        "CalendarMonths",
        "RangeCalendar",
        "CalendarModule",
        "RangeCalendarModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Calendar element.",
        },
    ],
};

export default element;
