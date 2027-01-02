/**
 * The styled CompareSlider: two layers in one place, a divider, and a native
 * range input that gives the keys, the value and the form.
 */

import {
    useRef,
    type ComponentPropsWithRef,
    type CSSProperties,
    type PointerEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { ChevronsLeftRightIcon, ChevronsUpDownIcon } from "lucide-react";
import { cn, isRtl } from "linen-ui";
import { Slot, useFormValue } from "linen-ui/react";
import { clamp } from "@sgx4u/number";
import {
    compareSliderBeforeClassName,
    compareSliderClassName,
    compareSliderHandleClassName,
    compareSliderProps,
    type CompareSliderOrientationType,
} from "../core/compare-slider-definition.js";

/** The Props of a `CompareSlider`, and every other one of a `div`. */
export type CompareSliderPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "defaultValue"
> & {
    /** The name of the divider, such as what is compared. */
    readonly label: string;
    /**
     * What shows from the start up to the divider, such as the old picture. A
     * press inside moves the divider, so a button or a link in it does not get it.
     */
    readonly before: ReactNode;
    /**
     * What shows from the divider on. It and `before` are the same size. A press
     * inside moves the divider here too, so a button or a link in it does not get
     * it.
     */
    readonly after: ReactNode;
    /** The words in the corner of `before`. */
    readonly beforeLabel?: string | undefined;
    /** The words in the corner of `after`. */
    readonly afterLabel?: string | undefined;
    /**
     * Where the divider is: how much of `before` shows, from 0 to 100. Giving it
     * controls the CompareSlider.
     */
    readonly value?: number | undefined;
    /**
     * Where the divider starts.
     * @defaultValue `50`
     */
    readonly defaultValue?: number | undefined;
    /** Runs with each value while the user moves. */
    readonly onValueChange?: ((value: number) => void) | undefined;
    /**
     * The direction the divider moves: `horizontal` or `vertical`.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: CompareSliderOrientationType | undefined;
    /** The name the form sends the value under. */
    readonly name?: string | undefined;
    /**
     * Whether the divider cannot be moved and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the value is wrong. `danger` tells a screen reader so, as
     * `aria-invalid` does.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
};

/** Words in a corner of one layer. */
function Caption({
    className,
    children,
}: {
    /** The corner. */
    readonly className: string;
    /** The words. */
    readonly children: string;
}): ReactElement {
    return (
        <span
            data-slot="compare-slider-label"
            className={cn(
                "pointer-events-none absolute m-2 rounded-md bg-background px-2 py-1 text-xs font-medium text-foreground shadow-sm",
                className,
            )}
        >
            {children}
        </span>
    );
}

/**
 * Renders two things in one place with a divider between them, to compare them.
 *
 * A press or a drag anywhere moves the divider, and a sideways one leaves the
 * page free to scroll up and down on touch. The divider is a `slider`: the arrow
 * keys move it 1, Page Up and Page Down 10, and Home and End to the ends. In a
 * page that reads right to left, `before` is on the right.
 *
 * @example
 * <CompareSlider
 *     label="Before and after"
 *     before={<img src="/old.webp" alt="Before" />}
 *     after={<img src="/new.webp" alt="After" />}
 *     beforeLabel="Before"
 *     afterLabel="After"
 * />
 */
export function CompareSlider({
    label,
    before,
    after,
    beforeLabel,
    afterLabel,
    value: valueProp,
    defaultValue = compareSliderProps.defaultValue.default,
    onValueChange,
    orientation = compareSliderProps.orientation.default,
    name,
    disabled = compareSliderProps.disabled.default,
    id,
    "aria-label": ariaLabel = label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    state = "none",
    "aria-invalid": invalid = state === "danger" || undefined,
    className,
    style,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    ...props
}: CompareSliderPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const input = useRef<HTMLInputElement>(null);
    const vertical = orientation === "vertical";
    const classes = compareSliderHandleClassName(orientation);
    const Glyph = vertical ? ChevronsUpDownIcon : ChevronsLeftRightIcon;

    /** Brings the divider under the pointer. */
    function move({
        currentTarget: box,
        clientX,
        clientY,
    }: PointerEvent<HTMLDivElement>): void {
        const { left, top, width, height } = box.getBoundingClientRect();
        let share = vertical
            ? (clientY - top) / height
            : (clientX - left) / width;
        if (!vertical && isRtl(box)) share = 1 - share;
        setValue(
            clamp({
                value: Math.round(share * 100),
                lower: 0,
                upper: 100,
            }) as number,
        );
    }

    return (
        <div
            data-slot="compare-slider"
            data-status={state}
            // A drag here is not one of a Carousel or a Drawer around it.
            data-swipe="off"
            {...props}
            // A Field gives it to its control, and a slider has none.
            aria-required={undefined}
            className={cn(
                "group/compare",
                compareSliderClassName(orientation),
                className,
            )}
            style={
                { "--value": `${String(value)}%`, ...style } as CSSProperties
            }
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (event.defaultPrevented || event.button !== 0) return;
                // A `fieldset` around it can disable it too.
                if (input.current?.matches(":disabled")) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                // A finger may be about to scroll, so it moves only once it drags
                // or lifts.
                if (event.pointerType === "touch") return;
                // No text is selected and no picture dragged away.
                event.preventDefault();
                input.current?.focus({ preventScroll: true });
                move(event);
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event);
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    move(event);
                }
            }}
            onPointerUp={(event) => {
                onPointerUp?.(event);
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                    move(event);
                }
            }}
        >
            <Slot ref={resets}>
                <input
                    data-slot="compare-slider-input"
                    ref={input}
                    type="range"
                    className="sr-only"
                    id={id}
                    aria-label={ariaLabel}
                    aria-labelledby={labelledBy}
                    aria-describedby={describedBy}
                    aria-invalid={invalid}
                    aria-orientation={orientation}
                    aria-valuetext={`${String(value)}%`}
                    name={name}
                    min={0}
                    max={100}
                    disabled={disabled}
                    value={value}
                    onChange={(event) => {
                        setValue(event.currentTarget.valueAsNumber);
                    }}
                    onKeyDown={(event) => {
                        // The divider of a vertical one goes the way of the key.
                        const step = {
                            ArrowDown: 1,
                            ArrowUp: -1,
                            PageDown: 10,
                            PageUp: -10,
                        }[event.key];
                        if (!vertical || step === undefined) return;

                        event.preventDefault();
                        setValue(
                            clamp({
                                value: value + step,
                                lower: 0,
                                upper: 100,
                            }) as number,
                        );
                    }}
                />
            </Slot>
            <div
                data-slot="compare-slider-after"
                className="relative col-start-1 row-start-1 grid min-w-0"
            >
                {after}
                {afterLabel !== undefined && (
                    <Caption
                        className={
                            vertical ? "inset-s-0 bottom-0" : "inset-e-0 top-0"
                        }
                    >
                        {afterLabel}
                    </Caption>
                )}
            </div>
            <div
                data-slot="compare-slider-before"
                className={compareSliderBeforeClassName(orientation)}
            >
                <div className="relative col-start-1 row-start-1 grid min-w-0">
                    {before}
                    {beforeLabel !== undefined && (
                        <Caption className="inset-s-0 top-0">
                            {beforeLabel}
                        </Caption>
                    )}
                </div>
            </div>
            <span data-slot="compare-slider-handle" className={classes.line}>
                <span className={classes.knob}>
                    <Glyph className="size-4" aria-hidden="true" />
                </span>
            </span>
        </div>
    );
}
