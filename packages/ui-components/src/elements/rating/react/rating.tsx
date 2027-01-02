/**
 * The styled Rating. Each star is a native radio button, so the keys and the
 * form value are the browser's.
 */

import {
    useId,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Star } from "lucide-react";
import {
    ratingClassName,
    ratingProps,
    type RatingSizeType,
} from "../core/rating-definition.js";
import { Slot, useFormValue } from "linen-ui/react";
import { type InputStateType } from "../../input/core/input-definition.js";
import { GroupLabel } from "../../field/react/field-labels.js";

/** The Props of a Rating: its own, and every one of a `div`. */
export type RatingPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children" | "defaultValue"
> & {
    /** The name: what is rated. One that is only read does not show it. */
    readonly label: string;
    /**
     * Whether only a screen reader gets the `label`, as in a Field that shows it.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /** How many stars. Giving it controls the Rating. */
    readonly value?: number | undefined;
    /**
     * How many stars there are at the start; `0` is none.
     * @defaultValue `0`
     */
    readonly defaultValue?: number | undefined;
    /** Runs with the number of stars the user chooses. */
    readonly onValueChange?: ((value: number) => void) | undefined;
    /**
     * The most stars there can be.
     * @defaultValue `5`
     */
    readonly max?: number | undefined;
    /**
     * Whether half a star can be chosen. One that is only read shows any part of
     * a star.
     * @defaultValue `false`
     */
    readonly half?: boolean | undefined;
    /**
     * Whether it only shows the stars, as one image. With a `name` its number is
     * still sent, and `required` asks for nothing.
     * @defaultValue `false`
     */
    readonly readOnly?: boolean | undefined;
    /**
     * Whether no star can be chosen.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the browser asks for a value before it sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether it has focus as soon as it is drawn.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * The size of the stars: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: RatingSizeType | undefined;
    /**
     * Gives the accessible name of a value, such as in another language.
     * @defaultValue The value and the largest one, such as `3 of 5`
     */
    readonly valueLabel?: ((value: number, max: number) => string) | undefined;
    /**
     * The name the form sends the number under; `0` is not sent. Without one it has
     * a name of its own, and one that is only read sends nothing.
     */
    readonly name?: string | undefined;
    /**
     * Whether the value is wrong. `danger` tells a screen reader so, as
     * `aria-invalid` does.
     * @defaultValue `"none"`
     */
    readonly state?: InputStateType | undefined;
};

/**
 * Renders a row of stars to choose from, or to read.
 *
 * To choose, it is a `radiogroup` named by `label` with one radio button a star,
 * or two for halves; the stars under the pointer light up before the press. To
 * read, it is one image whose name ends in the number, such as 4 of 5.
 *
 * @example
 * <Rating label="Rate this book" onValueChange={save} />
 * <Rating label="Reviews" defaultValue={4.3} readOnly />
 */
export function Rating({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue = ratingProps.defaultValue.default,
    onValueChange,
    max = ratingProps.max.default,
    half = ratingProps.half.default,
    readOnly = ratingProps.readOnly.default,
    disabled = ratingProps.disabled.default,
    required = ratingProps.required.default,
    autoFocus = false,
    size = ratingProps.size.default,
    name,
    valueLabel = (of, all) => `${String(of)} of ${String(all)}`,
    state = "none",
    "aria-label": ariaLabel = label,
    "aria-invalid": invalid = state === "danger" || undefined,
    className,
    onPointerLeave,
    ...props
}: RatingPropsType): ReactElement {
    const id = useId();
    const [hovered, setHovered] = useState<number>();
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const shown = hovered ?? value;

    return (
        <GroupLabel
            label={label}
            hidden={labelHidden || readOnly}
            required={required}
        >
            <Slot ref={resets}>
                <div
                    data-slot="rating"
                    data-status={state}
                    aria-invalid={invalid}
                    aria-required={(!readOnly && required) || undefined}
                    {...props}
                    role={readOnly ? "img" : "radiogroup"}
                    aria-label={
                        readOnly
                            ? `${ariaLabel}: ${valueLabel(value, max)}`
                            : ariaLabel
                    }
                    className={cn(ratingClassName(size), className)}
                    onPointerLeave={(event) => {
                        onPointerLeave?.(event);
                        setHovered(undefined);
                    }}
                >
                    {Array.from({ length: max }, (_, index) => (
                        <span
                            data-slot="rating-item"
                            key={index}
                            // The place of a star to press is at least 24 pixels.
                            className={cn(
                                "relative flex items-center justify-center px-0.5",
                                !readOnly && "min-h-6 min-w-6",
                            )}
                        >
                            <span className="relative">
                                <Star aria-hidden="true" />
                                <span
                                    data-slot="rating-fill"
                                    className="absolute inset-y-0 inset-s-0 overflow-hidden text-tone-6"
                                    style={{
                                        width: `${String(Math.max(0, Math.min(1, shown - index)) * 100)}%`,
                                    }}
                                >
                                    <Star
                                        className="fill-current"
                                        aria-hidden="true"
                                    />
                                </span>
                            </span>
                            {!readOnly &&
                                (half ? [0.5, 1] : [1]).map((part) => (
                                    <input
                                        data-slot="rating-input"
                                        key={part}
                                        type="radio"
                                        className={`absolute inset-y-0 h-full cursor-pointer opacity-0 disabled:cursor-not-allowed ${half ? "w-1/2" : "w-full"} ${half && part === 1 ? "inset-e-0" : "inset-s-0"}`}
                                        aria-label={valueLabel(
                                            index + part,
                                            max,
                                        )}
                                        name={name ?? id}
                                        value={index + part}
                                        checked={value === index + part}
                                        // What a reset of the form goes back to. A
                                        // value of the parent stays.
                                        ref={(input) => {
                                            if (input === null) return;
                                            input.defaultChecked =
                                                value === index + part;
                                        }}
                                        disabled={disabled}
                                        required={required}
                                        // The Tab key goes to the same one.
                                        autoFocus={
                                            autoFocus &&
                                            index + part ===
                                                (value || (half ? 0.5 : 1))
                                        }
                                        onChange={() => {
                                            // The keys choose while the pointer
                                            // is still on a star.
                                            setHovered(undefined);
                                            setValue(index + part);
                                        }}
                                        onPointerEnter={(event) => {
                                            // A `fieldset` around it can
                                            // disable it too.
                                            if (
                                                event.currentTarget.matches(":enabled")
                                            ) {
                                                setHovered(index + part);
                                            }
                                        }}
                                    />
                                ))}
                        </span>
                    ))}
                </div>
            </Slot>
            {readOnly && !disabled && name !== undefined && value > 0 && (
                <input type="hidden" name={name} value={value} />
            )}
        </GroupLabel>
    );
}
