/**
 * The EventCalendar's Definition: events as a month, a week, a day or a list.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { EventCalendarColorType } from "./event-layout.js";

/** A value of the EventCalendar's `defaultView` Prop. */
export type EventCalendarViewType = "month" | "week" | "day" | "agenda";

/** The colors an event can have. */
const eventCalendarColors: readonly EventCalendarColorType[] = [
    "primary",
    "secondary",
    "success",
    "warn",
    "danger",
    "muted",
];

/** The views, in the order their buttons are. */
export const eventCalendarViews: readonly EventCalendarViewType[] = [
    "month",
    "week",
    "day",
    "agenda",
];

/** The words the EventCalendar says, for an app to translate. */
export const eventCalendarLabels = {
    previous: "Previous",
    next: "Next",
    today: "Today",
    view: "View",
    month: "Month",
    week: "Week",
    day: "Day",
    agenda: "Agenda",
    allDay: "All day",
    /** `{count}` is the number of events that are not shown. */
    more: "+{count} more",
    empty: "No events",
    add: "Add event",
    newEvent: "New event",
    events: "events",
} as const;

/** The words of an EventCalendar. */
export type EventCalendarLabelsType = Record<
    keyof typeof eventCalendarLabels,
    string
>;

const dotClasses = {
    primary: "bg-primary",
    secondary: "bg-secondary",
    success: "bg-success",
    warn: "bg-warn",
    danger: "bg-danger",
    muted: "bg-muted-foreground",
} as const;

const fillClasses = {
    primary: "border-primary bg-primary-accent hover:brightness-95 forced-colors:outline",
    secondary: "border-secondary bg-secondary-accent hover:bg-secondary-light forced-colors:outline",
    success: "border-success bg-success-accent hover:bg-success-light forced-colors:outline",
    warn: "border-warn bg-warn-accent hover:bg-warn-light forced-colors:outline",
    danger: "border-danger bg-danger-accent hover:bg-danger-light forced-colors:outline",
    muted: "border-muted-foreground bg-muted-light hover:bg-muted forced-colors:outline",
} as const;

const focusClasses = "cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary";

const partClasses = {
    root: "@container/calendar flex w-full min-w-0 flex-col gap-3 text-sm text-foreground aria-busy:invisible",
    header: "flex flex-wrap items-center justify-between gap-2",
    heading: "flex flex-wrap items-center gap-2",
    title: "min-w-0 text-lg leading-6 font-semibold",
    steps: "flex items-center gap-1",
    arrow: "size-4 rtl:-scale-x-100",
    viewsWide: "@max-xl/calendar:hidden",
    viewsNarrow: "w-32 @xl/calendar:hidden",
    month: "overflow-hidden rounded-xl border bg-card",
    row: "grid grid-cols-7 border-t",
    weekdays: "grid grid-cols-7",
    weekday: "truncate p-2 text-xs font-medium text-muted-foreground",
    cell: "relative flex min-h-12 min-w-0 flex-col items-start border-s p-1 first:border-s-0 data-outside:bg-muted-accent @max-xl/calendar:items-center @max-xl/calendar:data-chosen:bg-muted-light @xl/calendar:h-(--cell-height)",
    dayNumber: "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-xs tabular-nums hover:bg-muted-light focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-[current=date]:bg-primary aria-[current=date]:font-semibold aria-[current=date]:text-primary-foreground",
    // Fills the cell under the events, so a press of the empty space is one of the day.
    dayNumberPress: "after:absolute after:inset-0",
    outsideNumber: "text-muted-foreground",
    bar: "absolute z-10 h-6 @max-xl/calendar:hidden",
    more: "absolute inset-s-1 bottom-0.5 z-10 h-6 min-h-6 px-1.5 text-xs @max-xl/calendar:hidden",
    dots: "mt-0.5 flex h-2 gap-0.5 @xl/calendar:hidden",
    dot: "size-1.5 shrink-0 rounded-full forced-colors:bg-[CanvasText]",
    dayList: "flex flex-col gap-1 @xl/calendar:hidden",
    dayListTitle: "text-sm font-medium",
    popover: "w-64 flex-col gap-1 p-4 open:flex",
    time: "rounded-xl border bg-card",
    grid: "relative grid min-w-full",
    head: "sticky top-0 z-30 col-span-full grid grid-cols-subgrid border-b bg-card",
    corner: "sticky inset-s-0 z-10 bg-card",
    columnHead: "flex min-w-0 flex-col items-center border-s py-1.5 text-xs text-muted-foreground",
    columnNumber: "flex size-7 items-center justify-center rounded-full text-base text-foreground tabular-nums data-today:bg-primary data-today:font-semibold data-today:text-primary-foreground",
    allDayLabel: "sticky inset-s-0 z-10 flex items-center justify-end border-t bg-card pe-2 text-xs text-muted-foreground",
    allDayTrack: "relative col-span-full col-start-2 border-t",
    allDayCells: "absolute inset-0 grid grid-cols-subgrid",
    hourAxis: "sticky inset-s-0 z-20 bg-card",
    hourLabel: "relative h-12 pe-2 text-end text-xs text-muted-foreground tabular-nums",
    hourText: "absolute inset-e-2 -top-2 whitespace-nowrap",
    column: "relative border-s",
    slot: "block h-12 w-full border-t first:border-t-0",
    slotPress: "cursor-pointer hover:bg-muted-accent focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary",
    blocks: "pointer-events-none absolute inset-0",
    block: "pointer-events-auto absolute overflow-hidden p-0.5",
    nowLine: "pointer-events-none absolute inset-x-0 z-10 h-0.5 -translate-y-px bg-danger before:absolute before:inset-s-0 before:-top-1 before:size-2.5 before:rounded-full before:bg-danger forced-colors:bg-[Highlight] forced-colors:before:bg-[Highlight]",
    agenda: "flex flex-col rounded-xl border bg-card",
    agendaDay: "grid grid-cols-1 gap-2 border-t p-3 first:border-t-0 @xl/calendar:grid-cols-[14rem_minmax(0,1fr)]",
    agendaDate: "text-sm font-medium data-today:text-primary",
    agendaList: "flex flex-col gap-1",
} as const;

/** A Part of an EventCalendar that has classes of its own. */
export type EventCalendarPartType = keyof typeof partClasses;

/** How one event is drawn: as a bar, a line of the month, a block or a row. */
export type EventCalendarLayoutType = "bar" | "line" | "block" | "row";

const eventLayoutClasses = {
    bar: "flex size-full min-w-0 items-center gap-1 rounded-md border-s-3 px-1.5 text-start text-xs font-medium",
    line: "flex size-full min-w-0 items-center gap-1 rounded-md px-1 text-start text-xs hover:bg-muted-light",
    block: "flex size-full min-w-0 flex-col items-start gap-0 overflow-hidden rounded-md border-s-3 px-1.5 py-0.5 text-start text-xs",
    row: "flex w-full min-w-0 items-center gap-2 rounded-md px-2 py-1.5 text-start text-sm hover:bg-muted-accent",
} as const;

/** The Props of the EventCalendar: the source of their values and defaults. */
export const eventCalendarProps = {
    titles: { type: "text-list", required: true },
    starts: { type: "text-list", required: true },
    ends: { type: "text-list" },
    colors: {
        type: "text-list",
        values: eventCalendarColors as readonly EventCalendarColorType[],
    },
    hrefs: { type: "text-list", format: "url" },
    label: { type: "text", default: "Events" },
    defaultView: {
        type: "enum",
        values: eventCalendarViews as readonly EventCalendarViewType[],
        default: "month",
    },
    defaultDate: { type: "text", format: "date" },
    timeZone: { type: "text", format: "time-zone" },
    locale: { type: "text", format: "locale", default: "en" },
    weekStart: {
        type: "number",
        default: 1,
        min: 1,
        max: 7,
        whole: true,
    },
    maxEvents: { type: "number", default: 3, min: 1, whole: true },
} as const;

/**
 * The EventCalendar: events as a month, a week, a day or a list. In a
 * Page document the events are lists that go together by place.
 */
export const eventCalendarDefinition: ComponentDefinitionType<
    typeof eventCalendarProps
> = /* @__PURE__ */ defineComponent({
    name: "EventCalendar",
    description: "Events as a month, a week, a day or a list. A start is a day or a date and time.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group", nameRequired: true },
        grid: { element: "div", role: "grid" },
        day: { element: "button" },
        event: { element: "button" },
    },
    props: eventCalendarProps,
    nameProp: "label",
    classes: { base: partClasses.root },
});

/**
 * Gives the classes of one Part of an EventCalendar.
 *
 * @example
 * eventCalendarPartClassName("month");
 * @see {@link eventCalendarDefinition} The Definition of the EventCalendar.
 */
export function eventCalendarPartClassName(
    part: EventCalendarPartType,
): string {
    return partClasses[part];
}

/**
 * Gives the classes of the dot of a tone.
 *
 * @example
 * eventCalendarDotClassName("success");
 * @see {@link eventCalendarDefinition} The Definition of the EventCalendar.
 */
export function eventCalendarDotClassName(
    color: EventCalendarColorType = "primary",
): string {
    return `${partClasses.dot} ${dotClasses[color]}`;
}

/**
 * Gives the classes of an event in one layout and tone.
 *
 * @example
 * eventCalendarEventClassName({ layout: "bar", color: "warn" });
 * @see {@link eventCalendarDefinition} The Definition of the EventCalendar.
 */
export function eventCalendarEventClassName({
    layout,
    color = "primary",
    interactive = true,
}: {
    /** How it is drawn. */
    readonly layout: EventCalendarLayoutType;
    /**
     * The tone of the theme.
     * @defaultValue `"primary"`
     */
    readonly color?: EventCalendarColorType | undefined;
    /**
     * Whether it can be pressed.
     * @defaultValue `true`
     */
    readonly interactive?: boolean;
}): string {
    const tone =
        layout === "bar" || layout === "block" ? fillClasses[color] : "";

    return classNameOf(
        {
            base: eventLayoutClasses[layout],
            variants: { press: { yes: focusClasses, no: "" } },
        },
        { press: interactive ? "yes" : "no" },
    ).concat(tone === "" ? "" : ` ${tone}`);
}
