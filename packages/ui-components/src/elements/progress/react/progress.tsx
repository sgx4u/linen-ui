/**
 * The styled Progress. The fill is a width or a stroke offset worked out from
 * `value` and `max`. With `details` it also opens a card.
 */

import {
    useId,
    useState,
    type ComponentPropsWithRef,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import {
    holdsVisibleFocus,
    Slot,
    useHover,
    useOverflow,
    usePopup,
} from "linen-ui/react";
import {
    progressClassName,
    progressFillClassName,
    progressPartClassName,
    clampProgress,
    progressTrackClassName,
    type ProgressFillType,
    type ProgressShapeType,
    type ProgressSizeType,
    type ProgressVariantType,
    progressProps,
} from "../core/progress-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { tooltipArrowClassName } from "../../tooltip/core/tooltip-definition.js";

/** One line of the card of a Progress. */
export type ProgressDetailType = {
    /** What the line is about, such as `Uploaded`. */
    readonly label: string;
    /** What to show for it, such as `12 of 40 files`. */
    readonly value: ReactNode;
};

/** The props of Progress: its own, and every one of a `div`. */
export type ProgressPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * How far along the task is, from 0 to `max`. A value outside the
     * range is held at the nearer end.
     *
     * @defaultValue `0`
     */
    readonly value?: number;
    /**
     * The value of a finished task. One that is not above 0 counts as 100.
     *
     * @defaultValue `100`
     */
    readonly max?: number;
    /**
     * Marks a task with no known length: `value` is not reported, and the
     * fill moves unless the reader asks for reduced motion.
     *
     * @defaultValue `false`
     */
    readonly indeterminate?: boolean;
    /**
     * A `bar` or a `ring`.
     *
     * @defaultValue `"bar"`
     */
    readonly shape?: ProgressShapeType;
    /**
     * The color of the fill: `primary`, `secondary`, `success`, `warn` or
     * `danger`.
     *
     * @defaultValue `"primary"`
     */
    readonly variant?: ProgressVariantType;
    /**
     * How thick a bar or how big a ring is: `sm`, `md` or `lg`. A ring follows
     * the size of the words around it.
     *
     * @defaultValue `"md"`
     */
    readonly size?: ProgressSizeType;
    /**
     * How the filled part of a bar looks: `solid`, a `gradient` into a second
     * color, `striped` with stripes that pass by, or a light that passes over
     * it with `shine`. With `slide` a short piece goes along the bar while it is
     * `indeterminate`, and else it is solid. A ring is always solid.
     *
     * @defaultValue `"solid"`
     */
    readonly fill?: ProgressFillType;
    /**
     * The accessible name.
     *
     * @defaultValue `"Progress"`
     */
    readonly label?: string;
    /**
     * More about the task, one line each. With any, the pointer, keyboard focus
     * or a press opens a card with the label, the percent and these lines. A
     * line can also be text, such as `"Uploaded: 12 files"`.
     */
    readonly details?: readonly (ProgressDetailType | string)[] | undefined;
};

/** Gives a line written as text its label and value, split at the first colon. */
function detailOf(detail: ProgressDetailType | string): ProgressDetailType {
    if (typeof detail !== "string") return detail;

    const [label = "", ...value] = detail.split(":");

    return { label, value: value.join(":").trim() };
}

/**
 * Renders a `progressbar` as a bar or a ring.
 *
 * @example
 * <Progress value={3} max={12} label="Upload" />
 *
 * <Progress indeterminate shape="ring" />
 *
 * <Progress value={60} fill="striped" size="lg" />
 *
 * <Progress
 *     value={30}
 *     details={[{ label: "Uploaded", value: "12 of 40 files" }]}
 * />
 */
export function Progress({
    details,
    ...props
}: ProgressPropsType): ReactElement {
    return details === undefined || details.length === 0 ? (
        <ProgressShape {...props} />
    ) : (
        <ProgressWithDetails {...props} details={details} />
    );
}

/** Renders a Progress that opens a card with its `details`. */
function ProgressWithDetails({
    details,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    onClick,
    className,
    ...props
}: ProgressPropsType & {
    readonly details: readonly (ProgressDetailType | string)[];
}): ReactElement {
    const {
        value = progressProps.value.default,
        max = progressProps.max.default,
        indeterminate = false,
        shape,
        variant = progressProps.variant.default,
    } = props;
    const label =
        props.label ?? props["aria-label"] ?? progressProps.label.default;
    const id = useId();
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    const [open, setOpen] = useState(false);
    const { handlers, ask } = useHover({
        onOpenChange: setOpen,
        openDelay: 200,
        closeDelay: 200,
    });
    const popup = usePopup({
        gap: 8,
        open,
        anchor,
        onClose() {
            ask(false);
        },
    });
    const { ref: rows, overflows } = useOverflow();
    const range = clampProgress(value, max);

    /** Closes the card later, unless keyboard focus is on the bar or in the card. */
    const onLeave = (event: PointerEvent): void => {
        if (
            ![anchor, popup.layer].some(
                (part) => part !== null && holdsVisibleFocus(part),
            )
        ) {
            handlers.onPointerLeave(event);
        }
    };

    return (
        <>
            <Slot ref={setAnchor}>
                <ProgressShape
                    tabIndex={0}
                    aria-describedby={open ? id : undefined}
                    {...props}
                    className={cn(progressPartClassName("trigger"), className)}
                    onPointerEnter={(event) => {
                        onPointerEnter?.(event);
                        handlers.onPointerEnter(event);
                    }}
                    onPointerLeave={(event) => {
                        onPointerLeave?.(event);
                        onLeave(event);
                    }}
                    onFocus={(event) => {
                        onFocus?.(event);
                        // Focus that comes back from the card does not open it again.
                        if (
                            popup.layer?.contains(event.relatedTarget) !==
                                true &&
                            event.target.matches(":focus-visible")
                        ) {
                            ask(true);
                        }
                    }}
                    onBlur={(event) => {
                        onBlur?.(event);
                        // The card closes by itself when focus leaves it.
                        if (
                            popup.layer?.contains(event.relatedTarget) !== true
                        ) {
                            ask(false);
                        }
                    }}
                    // A finger does not hover, so a press opens the card.
                    onClick={(event) => {
                        onClick?.(event);
                        ask(true);
                    }}
                />
            </Slot>
            {popup.mounted && (
                <div
                    data-slot="progress-card"
                    {...popup.props}
                    onPointerEnter={handlers.onPointerEnter}
                    onPointerLeave={onLeave}
                    id={id}
                    className={cn(
                        popoverClassName(),
                        tooltipArrowClassName(),
                        progressPartClassName("card"),
                    )}
                >
                    <div className={progressPartClassName("head")}>
                        <span>{label}</span>
                        {!indeterminate && (
                            <span className={progressPartClassName("value")}>
                                {Math.round((range.value / range.max) * 100)}%
                            </span>
                        )}
                    </div>
                    {/* A small ring is hard to read, so its card has a bar. */}
                    {shape === "ring" && (
                        <ProgressShape
                            aria-hidden="true"
                            size="sm"
                            value={value}
                            max={max}
                            indeterminate={indeterminate}
                            variant={variant}
                        />
                    )}
                    <dl
                        ref={rows}
                        tabIndex={overflows ? 0 : undefined}
                        className={progressPartClassName("rows")}
                    >
                        {details.map(detailOf).map((detail, place) => (
                            <div
                                key={place}
                                className={progressPartClassName("row")}
                            >
                                <dt
                                    data-slot="progress-detail-name"
                                    className={progressPartClassName("name")}
                                >
                                    {detail.label}
                                </dt>
                                <dd
                                    data-slot="progress-detail-value"
                                    className={progressPartClassName("value")}
                                >
                                    {detail.value}
                                </dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}
        </>
    );
}

/** Renders the bar or the ring. */
function ProgressShape({
    value = progressProps.value.default,
    max = progressProps.max.default,
    indeterminate = false,
    shape = progressProps.shape.default,
    variant = progressProps.variant.default,
    size = progressProps.size.default,
    fill = progressProps.fill.default,
    label,
    "aria-label": ariaLabel,
    className,
    ...props
}: Omit<ProgressPropsType, "details">): ReactElement {
    const range = clampProgress(value, max);
    const percent = indeterminate ? 100 : (range.value / range.max) * 100;

    return (
        <div
            data-slot="progress"
            {...props}
            className={cn(
                progressClassName({ shape, variant, size }),
                className,
            )}
            role="progressbar"
            aria-label={label ?? ariaLabel ?? progressProps.label.default}
            {...(indeterminate
                ? { "data-indeterminate": "" }
                : {
                      "aria-valuemin": 0,
                      "aria-valuemax": range.max,
                      "aria-valuenow": range.value,
                  })}
        >
            {shape === "ring" ? (
                <svg
                    aria-hidden="true"
                    className="size-full -rotate-90"
                    viewBox="0 0 24 24"
                >
                    <circle
                        data-slot="progress-track"
                        className={progressTrackClassName()}
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        strokeWidth="3"
                    />
                    <circle
                        data-slot="progress-fill"
                        // The round end of an empty stroke would show as a dot.
                        className={cn(
                            "transition-[stroke-dashoffset,visibility] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
                            percent === 0 && "invisible",
                        )}
                        cx="12"
                        cy="12"
                        r="9"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="3"
                        strokeLinecap="round"
                        pathLength="100"
                        strokeDasharray="100"
                        strokeDashoffset={indeterminate ? 75 : 100 - percent}
                    />
                </svg>
            ) : (
                <div
                    data-slot="progress-fill"
                    className={progressFillClassName({ fill, variant })}
                    style={{ width: `${String(percent)}%` }}
                />
            )}
        </div>
    );
}
