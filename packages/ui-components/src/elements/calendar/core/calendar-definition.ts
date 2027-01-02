/**
 * The styled Calendar's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** Where a day is in the chosen days: `none` is outside, and `only` is a single day. */
export type CalendarDayPlaceType = keyof typeof calendarCellPlaceClasses;

const calendarClasses = {
    // Busy until the browser tells which day is today: it keeps its space.
    base: "flex w-max max-w-full flex-wrap justify-center gap-4 text-sm text-foreground aria-busy:invisible",
};

const calendarHeaderClasses = {
    base: "flex items-center justify-between gap-1 pb-3",
};

const calendarWeekdayClasses = {
    base: "h-8 text-xs font-normal text-muted-foreground",
};

// A range also has round corners where a row of it starts and ends. The cells
// before the first day of a month and after its last are empty.
const calendarCellPlaceClasses = {
    none: "",
    only: "",
    start: "rounded-s-md bg-muted-light last:rounded-e-md has-[+td:empty]:rounded-e-md",
    middle: "bg-muted-light first:rounded-s-md last:rounded-e-md has-[+td:empty]:rounded-e-md [:is(th,td:empty)+&]:rounded-s-md",
    end: "rounded-e-md bg-muted-light first:rounded-s-md [:is(th,td:empty)+&]:rounded-s-md",
} as const;

const calendarCellClasses = {
    base: "p-0 text-center",
    variants: { place: calendarCellPlaceClasses },
};

const calendarDayPlaceClasses = {
    none: "text-foreground hover:bg-muted-accent",
    only: "bg-primary text-primary-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
    start: "bg-primary text-primary-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
    middle: "text-foreground forced-colors:outline forced-colors:outline-[Highlight]",
    end: "bg-primary text-primary-foreground forced-colors:bg-[Highlight] forced-colors:text-[HighlightText]",
} as const;

const calendarDayClasses = {
    base: "size-9 cursor-pointer rounded-md text-sm tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:cursor-default aria-disabled:opacity-50 aria-[current=date]:font-bold",
    variants: { place: calendarDayPlaceClasses },
};

/** The Props of the Calendar: the source of their values and defaults. */
export const calendarProps = {
    label: { type: "text", required: true },
    defaultValue: { type: "text", format: "date" },
    min: { type: "text", format: "date" },
    max: { type: "text", format: "date" },
    weekStart: { type: "number", default: 7, min: 1, max: 7, whole: true },
    locale: { type: "text", format: "locale", default: "en" },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The Calendar: the days of a month, to choose one.
 */
export const calendarDefinition: ComponentDefinitionType<typeof calendarProps> =
    /* @__PURE__ */ defineComponent({
        name: "Calendar",
        description: "Chooses a day of a month.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "group", nameRequired: true },
            grid: { element: "table", role: "grid" },
            day: { element: "button" },
        },
        props: calendarProps,
        classes: calendarClasses,
    });

/**
 * Gives the classes of the box around the months of a Calendar.
 *
 * @example
 * calendarClassName();
 * @see {@link calendarDefinition} The Definition of the Calendar.
 */
export function calendarClassName(): string {
    return classNameOf(calendarClasses);
}

/**
 * Gives the classes of the row with the month, the year and the buttons beside
 * them.
 *
 * @example
 * calendarHeaderClassName();
 * @see {@link calendarDefinition} The Definition of the Calendar.
 */
export function calendarHeaderClassName(): string {
    return classNameOf(calendarHeaderClasses);
}

/**
 * Gives the classes of the name of a day of the week.
 *
 * @example
 * calendarWeekdayClassName();
 * @see {@link calendarDefinition} The Definition of the Calendar.
 */
export function calendarWeekdayClassName(): string {
    return classNameOf(calendarWeekdayClasses);
}

/**
 * Gives the classes of the cell of a day, which joins the days of a range.
 *
 * @example
 * calendarCellClassName("none");
 * @see {@link calendarDefinition} The Definition of the Calendar.
 */
export function calendarCellClassName(place: CalendarDayPlaceType): string {
    return classNameOf(calendarCellClasses, { place });
}

/**
 * Gives the classes of the button of a day.
 *
 * @example
 * calendarDayClassName("none");
 * @see {@link calendarDefinition} The Definition of the Calendar.
 */
export function calendarDayClassName(place: CalendarDayPlaceType): string {
    return classNameOf(calendarDayClasses, { place });
}

const partClasses = {
    // Cuts off the days that slide in, with room for the focus ring of a day.
    month: "-mx-1 overflow-x-clip px-1",
    grid: "border-collapse",
    week: "h-9",
    weekNumber: "w-8 border-e pe-2 text-xs font-normal text-muted-foreground tabular-nums",
    step: "size-8 px-0",
    stepSpace: "size-8",
    arrow: "size-4 rtl:-scale-x-100",
    // As wide as the longest name in English, so the header keeps its width.
    monthSelect: "min-w-27 gap-0.5 ps-1.5 pe-1 hover:bg-muted-accent",
    yearSelect: "min-w-16 gap-0.5 ps-1.5 pe-1 hover:bg-muted-accent",
    selects: "flex gap-1",
} as const;

/**
 * Gives the classes of one Part inside a Calendar.
 *
 * @example
 * calendarPartClassName("grid");
 * @see {@link calendarDefinition} The Definition of the Calendar.
 */
export function calendarPartClassName(part: keyof typeof partClasses): string {
    return partClasses[part];
}
