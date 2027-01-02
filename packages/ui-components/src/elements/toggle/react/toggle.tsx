/**
 * The styled Toggle: a native button that says whether it is pressed.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    toggleClassName,
    toggleProps,
    type ToggleSizeType,
    type ToggleVariantType,
} from "../core/toggle-definition.js";
import { Slot, useFormValue } from "linen-ui/react";

/** The Props of a Toggle: those of a `button`, and its state and look. */
export type TogglePropsType = Omit<
    ComponentPropsWithRef<"button">,
    "type" | "aria-pressed" | "disabled"
> & {
    /** The words of the Toggle, used when there are no `children`. */
    readonly label?: string | undefined;
    /** Whether it is pressed. Giving it controls the Toggle. */
    readonly pressed?: boolean | undefined;
    /**
     * Whether a Toggle that is not controlled starts pressed.
     * @defaultValue `false`
     */
    readonly defaultPressed?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onPressedChange?: ((pressed: boolean) => void) | undefined;
    /**
     * Whether it cannot be pressed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * The look: `ghost` has no border and `outline` has one. The others are the
     * `-ghost`, `-light` and `-outline` variants of a Button, such as
     * `primary-light`, and their color fills the Toggle while it is pressed.
     * @defaultValue `"ghost"`
     */
    readonly variant?: ToggleVariantType | undefined;
    /**
     * The size: `xs`, `sm`, `md`, `lg` or `xl`. For an icon alone, `icon-xs`,
     * `icon-sm`, `icon`, `icon-lg` and `icon-xl` are the squares of a Button.
     * Left out, a Toggle with `children` is `icon`, and the default is for the
     * words of `label`.
     * @defaultValue `"md"`
     */
    readonly size?: ToggleSizeType | undefined;
};

/**
 * Renders a button that stays pressed until it is pressed again.
 *
 * Its words name it, or `aria-label` for one that shows an Icon alone. The name
 * stays the same in both states, because a screen reader says which it is.
 *
 * With `children` it is a square for an Icon; words there need a `size` such as
 * `md`.
 *
 * @example
 * <Toggle aria-label="Bold" onPressedChange={setBold}>
 *     <Bold aria-hidden="true" />
 * </Toggle>
 */
export function Toggle({
    label,
    pressed: pressedProp,
    defaultPressed = toggleProps.defaultPressed.default,
    onPressedChange,
    onClick,
    variant = toggleProps.variant.default,
    className,
    children,
    size = children == null ? toggleProps.size.default : "icon",
    ...props
}: TogglePropsType): ReactElement {
    const [pressed, setPressed, resets] = useFormValue({
        value: pressedProp,
        defaultValue: defaultPressed,
        onChange: onPressedChange,
    });

    return (
        <Slot ref={resets}>
            <button
                data-slot="toggle"
                {...props}
                type="button"
                aria-pressed={pressed}
                className={cn(toggleClassName({ variant, size }), className)}
                onClick={(event) => {
                    onClick?.(event);
                    if (!event.defaultPrevented) setPressed(!pressed);
                }}
            >
                {children ?? label}
            </button>
        </Slot>
    );
}
