/**
 * One event of an EventCalendar: a button, or a link when it has a page.
 */

import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";
import { cn } from "linen-ui";
import { safeUrl } from "linen-ui/react";
import {
    eventCalendarDotClassName,
    eventCalendarEventClassName,
    type EventCalendarLayoutType,
} from "../core/event-calendar-definition.js";
import {
    isLong,
    minutesIn,
    placeEvents,
    type EventCalendarEventDataType,
    type PlacedEventType,
} from "../core/event-layout.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";
import {
    dayRange,
    fullDay,
    timeText,
    useEventCalendar,
} from "./event-calendar-context.js";

/** The Props of an `EventCalendarEvent`, and every other one of its element. */
export type EventCalendarEventPropsType = Omit<
    HTMLAttributes<HTMLElement>,
    "children" | "color"
> & {
    /** The event. */
    readonly event: EventCalendarEventDataType;
    /**
     * How it is drawn: a `bar` across days, a `line` of a month with its time if it has one,
     * a `block` in the hours, or a `row` of a list.
     * @defaultValue `"row"`
     */
    readonly layout?: EventCalendarLayoutType | undefined;
    /** The link, the button or the `span` it draws. */
    readonly ref?: Ref<HTMLElement> | undefined;
};

/** Gives the whole of an event in words: its name, its days and its times. */
function spokenName(
    item: PlacedEventType,
    locale: string,
    timeZone: string,
    allDayLabel: string,
): string {
    const oneDay = item.firstDay === item.lastDay;
    const days = oneDay
        ? fullDay(item.firstDay, locale)
        : dayRange(item.firstDay, item.lastDay, locale);
    const times =
        item.event.allDay === true
            ? allDayLabel
            : `${timeText(item.start, locale, timeZone)} – ${timeText(item.end, locale, timeZone)}`;

    return `${item.event.title}, ${days}, ${times}`;
}

/** Writes a time without its minutes on the hour, for the little room of a month. */
function shortTime(moment: number, locale: string, timeZone: string): string {
    return new Intl.DateTimeFormat(locale, {
        hour: "numeric",
        minute: minutesIn(moment, timeZone) % 60 === 0 ? undefined : "2-digit",
        timeZone,
    })
        .format(moment)
        .replace(/\s/g, " ");
}

/** Draws what an event shows in one layout. */
function EventText({
    item,
    layout,
}: {
    /** The event with its days. */
    readonly item: PlacedEventType;
    /** How it is drawn. */
    readonly layout: EventCalendarLayoutType;
}): ReactNode {
    const { locale, timeZone, labels } = useEventCalendar("EventCalendarEvent");
    const { title, color, allDay } = item.event;
    const start = timeText(item.start, locale, timeZone);
    const dot = (
        <span aria-hidden="true" className={eventCalendarDotClassName(color)} />
    );
    const name = <span className="min-w-0 truncate">{title}</span>;

    if (layout === "bar") {
        return (
            <>
                {allDay !== true && (
                    <span className="shrink-0 font-normal tabular-nums">
                        {start}
                    </span>
                )}
                {name}
            </>
        );
    }
    if (layout === "line") {
        return (
            <>
                {dot}
                {allDay !== true && (
                    <span className="shrink-0 text-muted-foreground tabular-nums">
                        {shortTime(item.start, locale, timeZone)}
                    </span>
                )}
                {name}
            </>
        );
    }
    if (layout === "block") {
        // A short block has room for one line only.
        const short = item.end - item.start < 45 * 60_000;
        const range = `${shortTime(item.start, locale, timeZone)} – ${shortTime(item.end, locale, timeZone)}`;

        return (
            <>
                <span className="w-full shrink-0 truncate leading-4 font-medium">
                    {title}
                </span>
                {!short && (
                    <span className="w-full truncate text-muted-foreground tabular-nums">
                        {range}
                    </span>
                )}
            </>
        );
    }

    return (
        <>
            {dot}
            <span className="w-32 shrink-0 text-xs text-muted-foreground tabular-nums">
                {allDay === true
                    ? labels.allDay
                    : `${start} – ${timeText(item.end, locale, timeZone)}`}
            </span>
            {/* A list has the room, and a touch screen cannot show a cut title. */}
            <span className="min-w-0 wrap-anywhere">{title}</span>
        </>
    );
}

/**
 * Renders one event. It is a link when the event has `href`, a button when the
 * calendar has `onEventClick`, and text otherwise. Its spoken name has the
 * title, the days and the times. Your own `onClick` runs first, and its
 * `preventDefault` keeps `onEventClick` of a button from running. On a link it
 * does not, because a router prevents the default of every link it opens.
 *
 * @throws {Error} When it is not inside an `EventCalendar`.
 * @example
 * <EventCalendarEvent event={release} layout="row" />
 * @see {@link EventCalendarView}
 */
export function EventCalendarEvent({
    event,
    layout = "row",
    className,
    onClick,
    ref,
    ...props
}: EventCalendarEventPropsType): ReactElement | null {
    const { locale, timeZone, labels, onEventClick, renderEvent } =
        useEventCalendar("EventCalendarEvent");
    const [item] = placeEvents([event], timeZone);
    if (item === undefined) return null;

    const content = renderEvent?.(event) ?? (
        <EventText item={item} layout={layout} />
    );
    const name = spokenName(item, locale, timeZone, labels.allDay);
    const href = safeUrl(event.href, "href");
    const shared = {
        "data-slot": "event-calendar-event",
        "data-color": event.color ?? "primary",
        "data-long": isLong(item) || undefined,
        title: event.title,
        ...props,
        className: cn(
            eventCalendarEventClassName({
                layout,
                color: event.color,
                interactive: href !== undefined || onEventClick !== undefined,
            }),
            className,
        ),
    };
    if (href !== undefined) {
        return (
            <a
                aria-label={name}
                {...shared}
                ref={ref as Ref<HTMLAnchorElement> | undefined}
                href={href}
                onClick={(press) => {
                    onClick?.(press);
                    onEventClick?.(event);
                }}
            >
                {content}
            </a>
        );
    }
    if (onEventClick !== undefined) {
        return (
            <button
                type="button"
                aria-label={name}
                {...shared}
                ref={ref as Ref<HTMLButtonElement> | undefined}
                onClick={(press) => {
                    onClick?.(press);
                    if (!press.defaultPrevented) onEventClick(event);
                }}
            >
                {content}
            </button>
        );
    }

    return (
        <span
            {...shared}
            ref={ref as Ref<HTMLSpanElement> | undefined}
            onClick={onClick}
        >
            <VisuallyHidden>{name}</VisuallyHidden>
            <span aria-hidden="true" className="contents">
                {content}
            </span>
        </span>
    );
}
