/**
 * The styled Switch. The browser's own checkbox does the work, and its thumb is
 * drawn by the classes.
 */

import {
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    switchClassName,
    switchProps,
    switchTextClassName,
    type SwitchSizeType,
    type SwitchStateType,
    type SwitchVariantType,
} from "../core/switch-definition.js";
import { Slot, useFormValue } from "linen-ui/react";
import { ChoiceLabel } from "../../field/react/field-labels.js";

/** The Props of a Switch: those of an `input`, and its look. */
export type SwitchPropsType = Omit<
    ComponentPropsWithRef<"input">,
    | "size"
    | "type"
    | "role"
    | "checked"
    | "defaultChecked"
    | "disabled"
    | "required"
> & {
    /**
     * The words beside it. Left out, a Label or `aria-label` of yours names it.
     */
    readonly label?: string | undefined;
    /** Whether it is on. Giving it controls the Switch. */
    readonly checked?: boolean | undefined;
    /**
     * Whether a Switch that is not controlled starts on.
     * @defaultValue `false`
     */
    readonly defaultChecked?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onCheckedChange?: ((checked: boolean) => void) | undefined;
    /**
     * Whether it has to be on before the browser sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether it cannot be pressed and is left out of its form.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** A word shown inside while it is on, such as On. */
    readonly onText?: string | undefined;
    /** A word shown inside while it is off, such as Off. */
    readonly offText?: string | undefined;
    /**
     * How the thumb moves: `plain` slides it, and `squash` stretches it on the
     * way, as if it were soft.
     * @defaultValue `"plain"`
     */
    readonly variant?: SwitchVariantType | undefined;
    /**
     * The size: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: SwitchSizeType | undefined;
    /**
     * How it stands: `none`, `success`, `warn` or `danger`. It gives the track its
     * color while the Switch is on. One that is off is gray.
     * @defaultValue `"none"`
     */
    readonly state?: SwitchStateType | undefined;
};

/**
 * Renders a switch.
 *
 * `label` draws the words beside it; without it a Label of yours names it, or
 * `aria-label`. The words inside do not, since a screen reader says on or off
 * itself. With `onText` or `offText` it is as wide as the
 * longer of the two, so it keeps its size. `className` goes to the `input`.
 *
 * @decision Enter turns it on and off, as Space does, and does not send its form.
 * An `onKeyDown` that prevents the default keeps Enter for itself.
 * @example
 * <Switch label="Send me news" onCheckedChange={(on) => save(on)} />
 */
export function Switch({
    label,
    checked: checkedProp,
    defaultChecked = switchProps.defaultChecked.default,
    onCheckedChange,
    onChange,
    onKeyDown,
    onText,
    offText,
    variant = switchProps.variant.default,
    size = switchProps.size.default,
    state = switchProps.state.default,
    className,
    ...props
}: SwitchPropsType): ReactElement {
    const [checked, setChecked, resets] = useFormValue({
        value: checkedProp,
        defaultValue: defaultChecked,
        onChange: onCheckedChange,
    });
    const input = useRef<HTMLInputElement>(null);
    useLayoutEffect(() => {
        // What a reset of the form goes back to. A value of the parent stays.
        (input.current as HTMLInputElement).defaultChecked = checked;
    });
    const hasText = onText !== undefined || offText !== undefined;

    return (
        <ChoiceLabel label={label} required={props.required}>
            <span
                data-slot="switch-wrapper"
                className="inline-grid shrink-0 align-middle"
            >
                <Slot ref={resets}>
                    <Slot ref={input}>
                        <input
                            data-slot="switch"
                            data-status={state}
                            aria-invalid={state === "danger" || undefined}
                            {...props}
                            type="checkbox"
                            role="switch"
                            checked={checked}
                            className={cn(
                                switchClassName({ variant, size, state }),
                                hasText && "w-full",
                                className,
                            )}
                            onKeyDown={(event) => {
                                onKeyDown?.(event);
                                if (
                                    event.key !== "Enter" ||
                                    event.defaultPrevented
                                ) {
                                    return;
                                }

                                event.preventDefault();
                                if (!event.repeat) event.currentTarget.click();
                            }}
                            onChange={(event) => {
                                onChange?.(event);
                                setChecked(event.currentTarget.checked);
                            }}
                        />
                    </Slot>
                </Slot>
                {hasText &&
                    [true, false].map((on) => (
                        <span
                            data-slot="switch-text"
                            key={String(on)}
                            aria-hidden="true"
                            className={switchTextClassName(on)}
                            data-shown={on === checked || undefined}
                        >
                            {on ? onText : offText}
                        </span>
                    ))}
            </span>
        </ChoiceLabel>
    );
}
