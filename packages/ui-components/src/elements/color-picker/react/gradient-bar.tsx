/** The bar of a gradient, whose colors are dragged to their places. */

import { useRef, type ComponentPropsWithRef, type ReactElement } from "react";
import { clamp } from "@sgx4u/number";
import { cn } from "linen-ui";
import type { GradientStopType } from "../core/color.js";
import {
    colorPickerPartClassName,
    gradientThumbClassName,
} from "../core/color-picker-definition.js";

/** The Props of a GradientBar, and every other one of a `div`. */
export type GradientBarPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "aria-label" | "role"
> & {
    /** The colors, in any order. */
    readonly stops: readonly GradientStopType[];
    /** Runs with the colors after each change. */
    readonly onStopsChange: (stops: readonly GradientStopType[]) => void;
    /** Which color is chosen, from 0. */
    readonly selected: number;
    /** Runs with the color the user chooses. */
    readonly onSelectedChange: (index: number) => void;
    /**
     * The accessible name of the bar.
     * @defaultValue `"Colors of the gradient"`
     */
    readonly label?: string | undefined;
    /**
     * Gives the accessible name of a color from its number, from 1.
     * @defaultValue `(number) => "Place of color " + number`
     */
    readonly stopLabel?: ((number: number) => string) | undefined;
    /**
     * Whether nothing can be changed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** Half a thumb and its ring, in pixels, which keeps the thumbs inside the bar. */
const edge = 12;

/** How far each key goes, in percent. */
const steps: Readonly<Record<string, number>> = {
    ArrowRight: 1,
    ArrowUp: 1,
    ArrowLeft: -1,
    ArrowDown: -1,
    PageUp: 10,
    PageDown: -10,
    Home: -100,
    End: 100,
};

/** Names a color in English. */
function placeOf(number: number): string {
    return `Place of color ${String(number)}`;
}

/** Gives where the middle of a thumb is for a place, as a CSS length. */
function middleOf(place: number): string {
    return `calc(${String(edge)}px + (100% - ${String(2 * edge)}px) * ${String(place / 100)})`;
}

/** Gives the colors along the bar, each under the middle of its thumb. */
function barCss(stops: readonly GradientStopType[]): string {
    const places = [...stops]
        .sort((one, other) => one.position - other.position)
        .map(({ color, position }) => `${color} ${middleOf(position)}`);

    return `linear-gradient(90deg, ${places.join(", ")})`;
}

/** Holds a place on the bar, in whole percent. */
function held(place: number): number {
    return clamp({
        value: Math.round(place),
        lower: 0,
        upper: 100,
    }) as number;
}

/**
 * Renders a gradient as a bar with a thumb for each color.
 *
 * A thumb is dragged, or moved by the arrow keys, ten percent with Shift. Delete
 * removes it while there are more than two. A press on the bar adds a color there,
 * the same as the chosen one. In a disabled `fieldset` nothing changes.
 *
 * @example
 * <GradientBar
 *     stops={stops}
 *     onStopsChange={setStops}
 *     selected={selected}
 *     onSelectedChange={setSelected}
 * />
 * @see ColorPickerGradientBar, the same inside a ColorPicker.
 */
export function GradientBar({
    stops,
    onStopsChange,
    selected,
    onSelectedChange,
    label = "Colors of the gradient",
    stopLabel = placeOf,
    disabled = false,
    className,
    style,
    onClick,
    ...props
}: GradientBarPropsType): ReactElement {
    const bar = useRef<HTMLDivElement>(null);
    /** Tells whether the bar is off. A `fieldset` around it can disable it too. */
    const isOff = (part: HTMLElement): boolean =>
        disabled || part.closest("fieldset:disabled") !== null;
    /** Gives the place under the pointer. */
    const placeAt = (x: number): number => {
        const box = (bar.current as HTMLElement).getBoundingClientRect();

        return held(((x - box.left - edge) / (box.width - 2 * edge)) * 100);
    };
    /** Puts a color at a place. */
    const move = (index: number, position: number): void => {
        onStopsChange(
            stops.map((stop, at) =>
                at === index ? { ...stop, position } : stop,
            ),
        );
    };

    return (
        <div
            data-slot="gradient-bar"
            {...props}
            role="group"
            aria-label={label}
            aria-disabled={disabled || undefined}
            className={cn(colorPickerPartClassName("gradientBar"), className)}
            onClick={(event) => {
                onClick?.(event);
                if (isOff(event.currentTarget) || event.target !== bar.current)
                    return;

                const { color } = stops[selected] as GradientStopType;
                onStopsChange([
                    ...stops,
                    { color, position: placeAt(event.clientX) },
                ]);
                onSelectedChange(stops.length);
            }}
        >
            <div
                ref={bar}
                data-slot="gradient-bar-track"
                className={colorPickerPartClassName("gradientBarTrack")}
                style={{
                    // Along the places, whatever the kind and the angle are.
                    background: barCss(stops),
                    ...style,
                }}
            />
            {stops.map(({ color, position }, index) => (
                <div
                    data-slot="gradient-bar-thumb"
                    data-current={index === selected || undefined}
                    // The colors have no id of their own.
                    key={index}
                    role="slider"
                    tabIndex={disabled ? -1 : 0}
                    aria-disabled={disabled || undefined}
                    aria-label={stopLabel(index + 1)}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={position}
                    aria-valuetext={`${String(position)}%, ${color}`}
                    className={gradientThumbClassName()}
                    style={{
                        left: middleOf(position),
                        background: color,
                    }}
                    onFocus={() => {
                        onSelectedChange(index);
                    }}
                    onPointerDown={(event) => {
                        if (isOff(event.currentTarget) || event.button !== 0)
                            return;

                        event.currentTarget.setPointerCapture(event.pointerId);
                        onSelectedChange(index);
                    }}
                    onPointerMove={(event) => {
                        // A finger is captured by itself, also while it is disabled.
                        if (
                            !isOff(event.currentTarget) &&
                            event.currentTarget.hasPointerCapture(
                                event.pointerId,
                            )
                        ) {
                            move(index, placeAt(event.clientX));
                        }
                    }}
                    onKeyDown={(event) => {
                        if (isOff(event.currentTarget)) return;
                        if (event.altKey || event.ctrlKey || event.metaKey)
                            return;
                        if (
                            event.key === "Delete" ||
                            event.key === "Backspace"
                        ) {
                            event.preventDefault();
                            if (stops.length < 3) return;

                            // The last thumb goes away, so focus moves back one.
                            if (index === stops.length - 1) {
                                const before =
                                    event.currentTarget.previousElementSibling;
                                (before as HTMLElement).focus();
                            }
                            onStopsChange(
                                stops.filter((_, at) => at !== index),
                            );

                            return;
                        }

                        const step = steps[event.key];
                        if (step === undefined) return;

                        event.preventDefault();
                        move(
                            index,
                            held(position + step * (event.shiftKey ? 10 : 1)),
                        );
                    }}
                />
            ))}
        </div>
    );
}
