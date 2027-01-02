/**
 * The square of a color picker: from grey to full color across it, and from
 * black to bright up it.
 */

import type { ComponentPropsWithRef, PointerEvent, ReactElement } from "react";
import { clamp } from "@sgx4u/number";
import { cn } from "linen-ui";
import { formatColor } from "../core/color.js";
import type { PickerColorType } from "../core/color.js";
import {
    colorAreaClassName,
    colorThumbClassName,
} from "../core/color-picker-definition.js";

/** The Props of a ColorArea, and every other one of a `div`. */
export type ColorAreaPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "color"
> & {
    /** The color. */
    readonly color: PickerColorType;
    /** Runs with the color of the place the user goes to. */
    readonly onColorChange: (color: PickerColorType) => void;
    /**
     * Whether the color cannot be changed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Gives the words a screen reader hears for a place, both in percent.
     * @defaultValue `Saturation 40%, brightness 80%`
     */
    readonly valueText?:
        ((saturation: number, brightness: number) => string) | undefined;
};

/** Holds a part between 0 and 1. */
function held(part: number): number {
    return clamp({ value: part, lower: 0, upper: 1 }) as number;
}

/** How far each arrow goes: across, then up. */
const steps: Readonly<Record<string, readonly [number, number]>> = {
    ArrowRight: [1, 0],
    ArrowLeft: [-1, 0],
    ArrowUp: [0, 1],
    ArrowDown: [0, -1],
    Home: [-100, 0],
    End: [100, 0],
    PageUp: [0, 10],
    PageDown: [0, -10],
};

/**
 * Renders the square of one hue, where a press or a drag chooses how full and how
 * bright the color is.
 *
 * It is one stop of the Tab key. The arrows go one percent, and ten with Shift.
 * In a disabled `fieldset` nothing is chosen.
 *
 * @example
 * <ColorArea color={color} onColorChange={setColor} />
 * @see ColorSlider, for the hue.
 */
export function ColorArea({
    color,
    onColorChange,
    disabled = false,
    valueText = (across, up) =>
        `Saturation ${String(across)}%, brightness ${String(up)}%`,
    className,
    style,
    onPointerDown,
    onPointerMove,
    onKeyDown,
    ...props
}: ColorAreaPropsType): ReactElement {
    const { hue, saturation, brightness } = color;
    /** Tells whether the square is off. A `fieldset` around it can disable it too. */
    const isOff = (square: HTMLElement): boolean =>
        disabled || square.closest("fieldset:disabled") !== null;
    /** Goes to the place of the pointer. */
    const follow = (event: PointerEvent<HTMLElement>): void => {
        const box = event.currentTarget.getBoundingClientRect();
        onColorChange({
            ...color,
            saturation: held((event.clientX - box.left) / box.width),
            brightness: held(1 - (event.clientY - box.top) / box.height),
        });
    };
    const across = Math.round(saturation * 100);
    const up = Math.round(brightness * 100);

    return (
        <div
            data-slot="color-area"
            role="slider"
            tabIndex={disabled ? -1 : 0}
            aria-disabled={disabled || undefined}
            aria-label="Color"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={across}
            aria-valuetext={valueText(across, up)}
            {...props}
            className={cn(colorAreaClassName(), className)}
            style={{
                backgroundColor: formatColor(
                    { hue, saturation: 1, brightness: 1, alpha: 1 },
                    "hex",
                ),
                ...style,
            }}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (isOff(event.currentTarget) || event.button !== 0) return;

                event.currentTarget.setPointerCapture(event.pointerId);
                follow(event);
            }}
            onPointerMove={(event) => {
                onPointerMove?.(event);
                // A finger is captured by itself, also while it is disabled.
                if (
                    !isOff(event.currentTarget) &&
                    event.currentTarget.hasPointerCapture(event.pointerId)
                ) {
                    follow(event);
                }
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (event.altKey || event.ctrlKey || event.metaKey) return;

                const step = steps[event.key];
                if (step === undefined || isOff(event.currentTarget)) return;

                event.preventDefault();
                const size = event.shiftKey ? 0.1 : 0.01;
                onColorChange({
                    ...color,
                    saturation: held(saturation + step[0] * size),
                    brightness: held(brightness + step[1] * size),
                });
            }}
        >
            <span
                data-slot="color-area-thumb"
                className={colorThumbClassName()}
                style={{
                    left: `${String(across)}%`,
                    top: `${String(100 - up)}%`,
                }}
            />
        </div>
    );
}
