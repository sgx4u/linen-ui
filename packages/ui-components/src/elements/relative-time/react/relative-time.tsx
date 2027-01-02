/** The styled RelativeTime: a `time` element that keeps its words up to date. */

import {
    useEffect,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { formatRelativeTime, toDate } from "@sgx4u/date-time";
import { nextChange } from "../core/next-change.js";
import {
    relativeTimeFocusClassName,
    relativeTimeProps,
    type RelativeTimeStyleType,
} from "../core/relative-time-definition.js";
import {
    Tooltip,
    TooltipContent,
    TooltipTrigger,
} from "../../tooltip/react/tooltip.js";

/** The Props of a RelativeTime: its own, and every one of a `time`. */
export type RelativeTimePropsType = Omit<
    ComponentPropsWithRef<"time">,
    "children" | "dateTime"
> & {
    /**
     * The moment: a `Date`, its milliseconds, or ISO 8601 text with a zone, such
     * as `2030-01-31T09:00:00Z`. A date alone is midnight where the reader is.
     */
    readonly date: Date | number | string;
    /**
     * What time it is for the words that the server draws. Without it the server
     * draws the date, and the browser puts the words in its place.
     */
    readonly now?: Date | number | string | undefined;
    /**
     * How long the words are: `long` is `3 days ago`, `short` is `3 days ago` or
     * `5 min. ago`, and `narrow` is `3d ago`.
     * @defaultValue `"long"`
     */
    readonly textStyle?: RelativeTimeStyleType | undefined;
    /**
     * The language of the words, as a BCP 47 tag.
     * @defaultValue `"en"`
     */
    readonly locale?: string | undefined;
    /**
     * Whether the pointer and the keys show the whole date and time, in the time
     * zone of the reader. The words are then a stop of the Tab key, so turn it off
     * inside a link or a button.
     * @defaultValue `true`
     */
    readonly tooltip?: boolean | undefined;
};

/**
 * Renders how long ago or how soon a moment is, such as `5 minutes ago`, and
 * keeps it up to date: each second, minute or hour, by how far away it is.
 *
 * It is a `time` element with the exact moment in its `dateTime`. A value that is
 * no date draws nothing. The words change without being announced.
 *
 * @example
 * <RelativeTime date={page.updatedAt} />
 * <RelativeTime date="2030-01-31T09:00:00Z" textStyle="short" locale="fr" />
 * @see Timer, which counts down to a moment.
 */
export function RelativeTime({
    date,
    now: nowProp,
    textStyle = relativeTimeProps.textStyle.default,
    locale = relativeTimeProps.locale.default,
    tooltip = relativeTimeProps.tooltip.default,
    className,
    ...props
}: RelativeTimePropsType): ReactElement | null {
    const [ticked, setTicked] = useState<number>();
    // The first render is in UTC on the server and in the browser. React keeps what
    // the server drew until a Prop changes, so the zone of the reader comes after it.
    const zone = ticked === undefined ? { timeZone: "UTC" } : {};
    const moment = toDate({ date, ...zone })?.getTime();
    const now = ticked ?? nowProp;

    useEffect(() => {
        if (moment === undefined) return undefined;

        let timer: number;
        /** Writes the words for now, and comes back when they change. */
        const tick = (): void => {
            const at = Date.now();
            setTicked(at);
            timer = window.setTimeout(
                tick,
                nextChange({ date: moment, now: at }),
            );
        };
        tick();

        return () => {
            clearTimeout(timer);
        };
    }, [moment]);

    if (moment === undefined) return null;

    const iso = new Date(moment).toISOString();
    const time = (
        <time
            data-slot="relative-time"
            tabIndex={tooltip ? 0 : undefined}
            // A moment an app counts from now is another one on the server.
            suppressHydrationWarning
            {...props}
            dateTime={iso}
            className={cn(tooltip && relativeTimeFocusClassName(), className)}
        >
            {now === undefined
                ? iso.slice(0, 10)
                : formatRelativeTime({
                      date: moment,
                      now,
                      style: textStyle,
                      locale,
                      ...zone,
                  })}
        </time>
    );
    if (!tooltip) return time;

    return (
        <Tooltip>
            <TooltipTrigger>{time}</TooltipTrigger>
            <TooltipContent>
                {new Intl.DateTimeFormat(locale, {
                    dateStyle: "full",
                    timeStyle: "short",
                }).format(moment)}
            </TooltipContent>
        </Tooltip>
    );
}
