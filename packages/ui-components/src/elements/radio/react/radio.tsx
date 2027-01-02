/**
 * The styled Radio. Markup and classes only: the browser's own radio button
 * does the work.
 */

import {
    useLayoutEffect,
    useRef,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Slot } from "linen-ui/react";
import { ChoiceLabel } from "../../field/react/field-labels.js";
import {
    radioClassName,
    radioProps,
    type RadioSizeType,
    type RadioStateType,
} from "../core/radio-definition.js";

/** The Props of a Radio: those of an `input`, and its size. */
export type RadioPropsType = Omit<
    ComponentPropsWithRef<"input">,
    "size" | "type" | "value" | "disabled" | "required" | "defaultChecked"
> & {
    /** The words beside it. Left out, a Label or `aria-label` of yours names it. */
    readonly label?: string | undefined;
    /** What the form gets when this one is on. */
    readonly value: string;
    /**
     * Whether it is on at first.
     * @defaultValue `false`
     */
    readonly defaultChecked?: boolean | undefined;
    /**
     * Whether one of its name has to be on before the browser sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether it cannot be pressed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * The size: `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: RadioSizeType | undefined;
    /**
     * How it stands: `none`, `success`, `warn` or `danger`. It gives the border
     * and the dot their color.
     * @defaultValue `"none"`
     */
    readonly state?: RadioStateType | undefined;
};

/**
 * Renders one radio button.
 *
 * A Label names it, or `aria-label`. Those with the same `name` are one choice:
 * the arrow keys go from one to the next. In a RadioGroup, use its items, which
 * share the name and the value.
 *
 * @example
 * <Label>
 *     <Radio name="plan" value="free" defaultChecked /> Free
 * </Label>
 */
export function Radio({
    label,
    size = radioProps.size.default,
    state = radioProps.state.default,
    className,
    ...props
}: RadioPropsType): ReactElement {
    const button = useRef<HTMLInputElement>(null);
    useLayoutEffect(() => {
        // What a reset of the form goes back to. A value of the parent stays.
        if (props.checked !== undefined) {
            (button.current as HTMLInputElement).defaultChecked = props.checked;
        }
    });

    return (
        <ChoiceLabel label={label}>
            <Slot ref={button}>
                <input
                    data-slot="radio"
                    data-status={state}
                    {...props}
                    type="radio"
                    className={cn(radioClassName({ size, state }), className)}
                />
            </Slot>
        </ChoiceLabel>
    );
}
