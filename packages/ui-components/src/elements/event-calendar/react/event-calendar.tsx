/**
 * The root of an EventCalendar and the Parts of its header.
 */

import {
    useState,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import { toDate } from "@sgx4u/date-time";
import { isDrawn, useValue } from "linen-ui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
    addDays,
    addMonths,
    formatDay,
} from "../../calendar/core/calendar-days.js";
import {
    eventCalendarLabels,
    eventCalendarPartClassName,
    eventCalendarProps,
    eventCalendarViews,
    type EventCalendarLabelsType,
    type EventCalendarViewType,
} from "../core/event-calendar-definition.js";
import {
    daysOfWeek,
    dayIn,
    placeEvents,
    type EventCalendarEventDataType,
} from "../core/event-layout.js";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    IconOrWordsButtonType,
    OutlineButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "../../select/react/select.js";
import {
    ToggleGroup,
    ToggleGroupItem,
} from "../../toggle-group/react/toggle-group.js";
import {
    dayRange,
    EventCalendarContext,
    fullDay,
    useEventCalendar,
    type EventCalendarSlotType,
} from "./event-calendar-context.js";
import { EventCalendarView } from "./event-calendar-view.js";

/** The Props of an `EventCalendar`, and every other one of its `div`. */
export type EventCalendarPropsType<DetailsType = unknown> = Omit<
    ComponentPropsWithRef<"div">,
    "onChange" | "role"
> & {
    /** The events to show. */
    readonly events: readonly EventCalendarEventDataType<DetailsType>[];
    /**
     * The accessible name of the calendar.
     * @defaultValue `"Events"`
     */
    readonly label?: string | undefined;
    /** The view that is shown. Giving it controls it. */
    readonly view?: EventCalendarViewType | undefined;
    /**
     * The view to start with.
     * @defaultValue `"month"`
     */
    readonly defaultView?: EventCalendarViewType | undefined;
    /** Runs with the view the user chooses. */
    readonly onViewChange?: ((view: EventCalendarViewType) => void) | undefined;
    /**
     * The chosen day, such as `2027-01-04`, which says what is shown. Giving it
     * controls it.
     */
    readonly date?: string | undefined;
    /** The day to start on. Left out, it is today. */
    readonly defaultDate?: string | undefined;
    /** Runs with the day the user goes to. */
    readonly onDateChange?: ((date: string) => void) | undefined;
    /**
     * The moment of now that the server draws, so it can mark today and the time.
     * The browser uses its own clock.
     */
    readonly now?: Date | string | undefined;
    /**
     * The time zone of the days and hours. Left out, it is that of the browser,
     * and a server draws the calendar unseen.
     */
    readonly timeZone?: string | undefined;
    /**
     * The language of the names and the times.
     * @defaultValue `"en"`
     */
    readonly locale?: string | undefined;
    /**
     * The first day of the week, from 1 for Monday to 7 for Sunday.
     * @defaultValue `1`
     */
    readonly weekStart?: number | undefined;
    /**
     * The first and the last hour of a week and a day. An event outside them is
     * not drawn there.
     * @defaultValue `[0, 24]`
     */
    readonly hours?: readonly [first: number, last: number] | undefined;
    /**
     * How many rows of events a day of the month has before the rest go behind a
     * button.
     * @defaultValue `3`
     */
    readonly maxEvents?: number | undefined;
    /** Runs with the event the user presses. */
    readonly onEventClick?:
        ((event: EventCalendarEventDataType<DetailsType>) => void) | undefined;
    /**
     * Runs with the time of the day or hour the user presses. In a narrow month a
     * press of a day only chooses it, and a button under the month runs this with
     * the chosen day. Only with it can an hour be pressed.
     */
    readonly onSlotClick?: ((slot: EventCalendarSlotType) => void) | undefined;
    /** Draws the inside of an event in place of its time and title. */
    readonly renderEvent?:
        | ((event: EventCalendarEventDataType<DetailsType>) => ReactNode)
        | undefined;
    /** The words it says, for another language. */
    readonly labels?: Partial<EventCalendarLabelsType> | undefined;
};

/** Subscribes to nothing, for a value that does not change. */
function neverChanges(): () => void {
    return () => undefined;
}

/** Gives the time zone of the browser. */
function browserZone(): string {
    return new Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/** Gives the start of the minute of now. */
function currentMinute(): number {
    return Math.floor(Date.now() / 60_000) * 60_000;
}

/** Runs `onChange` at the start of each minute. */
function everyMinute(onChange: () => void): () => void {
    let timer: ReturnType<typeof setTimeout>;
    const wait = (): void => {
        timer = setTimeout(
            () => {
                onChange();
                wait();
            },
            60_000 - (Date.now() % 60_000),
        );
    };
    wait();

    return () => {
        clearTimeout(timer);
    };
}

/**
 * Holds the events, the view and the chosen day of an event calendar, and draws
 * the group around its Parts. With no children it draws the title, the buttons
 * and the chosen view.
 *
 * With `timeZone` and `now`, or `timeZone` and a date, a server draws the same
 * calendar as the browser. Without them it keeps its space, unseen, until the
 * browser shows it.
 *
 * @example
 * <EventCalendar
 *     events={[{ id: "1", title: "Release", start: "2027-01-14", end: "2027-01-14", allDay: true }]}
 *     defaultDate="2027-01-14"
 * />
 * @see {@link EventCalendarView}
 */
export function EventCalendar<DetailsType = unknown>({
    events,
    label = eventCalendarProps.label.default,
    "aria-label": ariaLabel = label,
    view: viewProp,
    defaultView = eventCalendarProps.defaultView.default,
    onViewChange,
    date: dateProp,
    defaultDate = "",
    onDateChange,
    now: nowProp,
    timeZone: zoneProp,
    locale = eventCalendarProps.locale.default,
    weekStart = eventCalendarProps.weekStart.default,
    hours = [0, 24],
    maxEvents = eventCalendarProps.maxEvents.default,
    onEventClick,
    onSlotClick,
    renderEvent,
    labels,
    className,
    children,
    ...props
}: EventCalendarPropsType<DetailsType>): ReactElement {
    const [view, setView] = useValue<EventCalendarViewType>({
        value: viewProp,
        defaultValue: defaultView,
        onChange: onViewChange,
    });
    const [dateSet, setDate] = useValue({
        value: dateProp,
        defaultValue: defaultDate,
        onChange: onDateChange,
    });
    const zone = useSyncExternalStore(neverChanges, browserZone, () => "");
    const timeZone = zoneProp ?? (zone || "UTC");
    const [serverNow] = useState(() =>
        nowProp === undefined
            ? 0
            : (toDate({ date: nowProp, timeZone })?.getTime() ?? 0),
    );
    const now = useSyncExternalStore(
        everyMinute,
        currentMinute,
        () => serverNow,
    );
    const today = now === 0 ? "" : dayIn(now, timeZone);
    // Unseen, a day stands in until the browser tells today.
    const date = dateSet || today || "2000-01-01";
    const busy =
        (zoneProp === undefined && zone === "") || (dateSet || today) === "";

    return (
        <EventCalendarContext
            value={{
                items: placeEvents(events, timeZone),
                view,
                setView,
                date,
                setDate,
                today,
                now,
                timeZone,
                locale,
                weekStart,
                hours,
                maxEvents,
                labels: { ...eventCalendarLabels, ...labels },
                onEventClick: onEventClick as
                    ((event: EventCalendarEventDataType) => void) | undefined,
                onSlotClick,
                renderEvent: renderEvent as
                    | ((event: EventCalendarEventDataType) => ReactNode)
                    | undefined,
            }}
        >
            <div
                data-slot="event-calendar"
                {...props}
                role="group"
                aria-label={ariaLabel}
                aria-busy={busy || undefined}
                className={cn(eventCalendarPartClassName("root"), className)}
            >
                {children ?? (
                    <>
                        <EventCalendarHeader>
                            <div
                                className={eventCalendarPartClassName("heading")}
                            >
                                <EventCalendarTitle />
                                <div
                                    className={eventCalendarPartClassName("steps")}
                                >
                                    <EventCalendarPrevious />
                                    <EventCalendarToday />
                                    <EventCalendarNext />
                                </div>
                            </div>
                            <EventCalendarViews />
                        </EventCalendarHeader>
                        <EventCalendarView />
                    </>
                )}
            </div>
        </EventCalendarContext>
    );
}

/**
 * Renders the row over the view, for the title and the buttons.
 *
 * @example
 * <EventCalendarHeader>
 *     <EventCalendarTitle />
 *     <EventCalendarViews />
 * </EventCalendarHeader>
 * @see {@link EventCalendar}
 */
export function EventCalendarHeader({
    className,
    ...props
}: ComponentPropsWithRef<"div">): ReactElement {
    return (
        <div
            data-slot="event-calendar-header"
            {...props}
            className={cn(eventCalendarPartClassName("header"), className)}
        />
    );
}

/**
 * Renders what is shown, such as January 2027, as a heading that a screen reader
 * says when it changes.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarTitle />
 * @see {@link EventCalendar}
 */
export function EventCalendarTitle({
    className,
    children,
    ...props
}: ComponentPropsWithRef<"h2">): ReactElement {
    const { view, date, locale, weekStart } =
        useEventCalendar("EventCalendarTitle");
    const week = daysOfWeek(date, weekStart);
    const words =
        view === "week"
            ? dayRange(week[0] as string, week[6] as string, locale)
            : view === "day"
              ? fullDay(date, locale)
              : formatDay(date, locale, { month: "long", year: "numeric" });

    return (
        <h2
            data-slot="event-calendar-title"
            aria-live="polite"
            {...props}
            className={cn(eventCalendarPartClassName("title"), className)}
        >
            {isDrawn(children) ? children : words}
        </h2>
    );
}

/** The Props of `EventCalendarPrevious` and `EventCalendarNext`: of a Button. */
type StepPropsType = Omit<ButtonPropsType, "variant" | "size"> &
    OutlineButtonType &
    IconOrWordsButtonType;

/** Renders the button that goes one view on, or back. */
function StepButton({
    way,
    part,
    label,
    children = label,
    ...props
}: StepPropsType & {
    /** 1 for later, -1 for earlier. */
    readonly way: 1 | -1;
    /** Which button it is. */
    readonly part: "previous" | "next";
}): ReactElement {
    const { view, date, setDate, labels } = useEventCalendar(
        `EventCalendar${part === "previous" ? "Previous" : "Next"}`,
    );
    const Arrow = way === 1 ? ChevronRight : ChevronLeft;
    const hasOwn = isDrawn(children);

    return (
        <Button
            variant="outline"
            size={hasOwn ? "sm" : "icon-sm"}
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(children, labels[part], label)
            }
            onClick={(event) => {
                if (view === "week") setDate(addDays(date, way * 7));
                else if (view === "day") setDate(addDays(date, way));
                else setDate(addMonths(date, way));

                return props.onClick?.(event);
            }}
        >
            {hasOwn ? (
                children
            ) : (
                <Arrow
                    aria-hidden="true"
                    className={eventCalendarPartClassName("arrow")}
                />
            )}
        </Button>
    );
}

/**
 * Renders the button that goes back by a month, a week or a day, as the view is.
 * It is an arrow, unless you give `children` or a `label`. Their words name it,
 * and an icon alone is named by the `labels` of the calendar.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarPrevious />
 * @see {@link EventCalendarNext}
 */
export function EventCalendarPrevious(props: StepPropsType): ReactElement {
    return (
        <StepButton
            data-slot="event-calendar-previous"
            {...props}
            way={-1}
            part="previous"
        />
    );
}

/**
 * Renders the button that goes on by a month, a week or a day, as the view is.
 * It is an arrow, unless you give `children` or a `label`. Their words name it,
 * and an icon alone is named by the `labels` of the calendar.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarNext />
 * @see {@link EventCalendarPrevious}
 */
export function EventCalendarNext(props: StepPropsType): ReactElement {
    return (
        <StepButton
            data-slot="event-calendar-next"
            {...props}
            way={1}
            part="next"
        />
    );
}

/**
 * Renders the button that goes to today. An icon alone as its children is named by
 * the `labels` of the calendar.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarToday />
 * @see {@link EventCalendar}
 */
export function EventCalendarToday(
    props: Omit<ButtonPropsType, "variant" | "size"> &
        OutlineButtonType &
        SmallButtonType,
): ReactElement {
    const { today, setDate, labels } = useEventCalendar("EventCalendarToday");
    const words = isDrawn(props.children) ? props.children : props.label;

    return (
        <Button
            data-slot="event-calendar-today"
            variant="outline"
            size="sm"
            {...props}
            aria-label={
                props["aria-label"] ?? nameFor(words, labels.today, props.label)
            }
            onClick={(event) => {
                // Only a browser is pressed, and it always knows today.
                setDate(today);

                return props.onClick?.(event);
            }}
        >
            {isDrawn(words) ? words : labels.today}
        </Button>
    );
}

/**
 * Renders the choice of the view: buttons beside each other, or a list to choose
 * from in a narrow box.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarViews />
 * @see {@link EventCalendarView}
 */
export function EventCalendarViews({
    className,
    ...props
}: ComponentPropsWithRef<"div">): ReactElement {
    const { view, setView, labels } = useEventCalendar("EventCalendarViews");

    return (
        <div data-slot="event-calendar-views" {...props} className={className}>
            <ToggleGroup
                label={labels.view}
                size="sm"
                value={[view]}
                onValueChange={([next]) => {
                    if (next !== undefined) {
                        setView(next as EventCalendarViewType);
                    }
                }}
                className={eventCalendarPartClassName("viewsWide")}
            >
                {eventCalendarViews.map((one) => (
                    <ToggleGroupItem key={one} value={one} size="sm">
                        {labels[one]}
                    </ToggleGroupItem>
                ))}
            </ToggleGroup>
            <div className={eventCalendarPartClassName("viewsNarrow")}>
                <Select
                    value={view}
                    onValueChange={(next) => {
                        setView(next as EventCalendarViewType);
                    }}
                >
                    <SelectTrigger aria-label={labels.view}>
                        <SelectValue />
                    </SelectTrigger>
                    <SelectContent aria-label={labels.view}>
                        {eventCalendarViews.map((one) => (
                            <SelectItem key={one} value={one}>
                                {labels[one]}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>
            </div>
        </div>
    );
}

export type { EventCalendarSlotType };
