/**
 * The styled InputGroup: a field and what stands beside it, drawn as one field.
 */

import {
    createContext,
    use,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    inputGroupAddonClassName,
    inputGroupClassName,
    inputGroupFieldClassName,
    inputGroupProps,
    type InputGroupPlaceType,
} from "../core/input-group-definition.js";
import {
    type InputSizeType,
    type InputStateType,
    type InputVariantType,
} from "../../input/core/input-definition.js";
import { Input, type InputPropsType } from "../../input/react/input.js";
import { textareaProps } from "../../textarea/core/textarea-definition.js";
import {
    Textarea,
    type TextareaPropsType,
} from "../../textarea/react/textarea.js";

/** The size of the InputGroup around a field. */
const InputGroupSizeContext = /* @__PURE__ */ createContext<InputSizeType>(
    inputGroupProps.size.default,
);

/** The Props of an InputGroup: its look, and every one of a `div`. */
export type InputGroupPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * The look: `outline` has a border, `filled` a background and `ghost`
     * neither. `border` is an `outline` whose border shows the focus, with no
     * ring around it.
     * @defaultValue `"outline"`
     */
    readonly variant?: InputVariantType | undefined;
    /**
     * The height of the group and the size of its words: `xs`, `sm`, `md`, `lg`
     * or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: InputSizeType | undefined;
    /**
     * What the border says about the value. The field inside tells a screen
     * reader itself, by its own `state` or `aria-invalid`.
     * @defaultValue `"none"`
     */
    readonly state?: InputStateType | undefined;
};

/** The Props of an `InputGroupAddon`: its place, and every one of a `div`. */
export type InputGroupAddonPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * Where it is: beside the field, or on a line above or below it.
     * @defaultValue `"start"`
     */
    readonly place?: InputGroupPlaceType | undefined;
};

/**
 * Renders a field with something beside it, such as a search icon or a unit.
 *
 * It is a `group`, and its ring shows when the field inside has focus, or a
 * control beside it by the keys. The size
 * and the colors are given to the group and not to the field. A disabled field
 * fades the whole group, and a disabled button beside it only itself.
 *
 * @example
 * <InputGroup>
 *     <InputGroupAddon>https://</InputGroupAddon>
 *     <InputGroupInput aria-label="Address" />
 * </InputGroup>
 * @see {@link InputGroupTextarea} For several lines, in place of the input.
 */
export function InputGroup({
    variant = inputGroupProps.variant.default,
    size = inputGroupProps.size.default,
    state = inputGroupProps.state.default,
    className,
    ...props
}: InputGroupPropsType): ReactElement {
    return (
        <InputGroupSizeContext value={size}>
            <div
                data-slot="input-group"
                data-status={state}
                role="group"
                {...props}
                className={cn(
                    inputGroupClassName({ variant, size, state }),
                    className,
                )}
            />
        </InputGroupSizeContext>
    );
}

/**
 * Renders what stands beside the field of an InputGroup, such as a word, an
 * Icon or a Button. A press on it moves focus to the field, unless it is on a
 * control, a label or an open layer inside, or your `onClick` calls
 * `preventDefault`.
 *
 * @example
 * <InputGroupAddon place="end">kg</InputGroupAddon>
 * @see {@link InputGroup}
 */
export function InputGroupAddon({
    place = "start",
    onClick,
    className,
    ...props
}: InputGroupAddonPropsType): ReactElement {
    return (
        <div
            data-slot="input-group-addon"
            {...props}
            className={cn(inputGroupAddonClassName(place), className)}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;

                const { target, currentTarget } = event;
                const pressed = (target as Element).closest("button, a, input, select, textarea, label, [popover], dialog");
                // One around the addon, such as a Popover with the whole group
                // in it, is not inside.
                if (pressed?.contains(currentTarget) === false) return;

                currentTarget.parentElement
                    ?.querySelector<HTMLElement>(":scope > :is([data-slot=input-group-input], textarea)")
                    ?.focus();
            }}
        />
    );
}

/**
 * Renders the Input of an InputGroup, with no look of its own.
 *
 * @example
 * <InputGroupInput aria-label="Search" type="search" />
 * @see {@link InputGroup}
 */
export function InputGroupInput({
    className,
    ...props
}: Omit<InputPropsType, "variant" | "size" | "label">): ReactElement {
    return (
        <Input
            {...props}
            size={use(InputGroupSizeContext)}
            // Last, because an InputGroupAddon finds the field by it.
            data-slot="input-group-input"
            className={cn(inputGroupFieldClassName(), "min-h-0", className)}
        />
    );
}

/**
 * Renders the Textarea of an InputGroup, with no look of its own.
 *
 * @example
 * <InputGroupTextarea aria-label="Message" resize="auto" />
 * @see {@link InputGroup}
 */
export function InputGroupTextarea({
    resize = textareaProps.resize.default,
    rows,
    className,
    ...props
}: Omit<TextareaPropsType, "variant" | "size" | "label">): ReactElement {
    return (
        <Textarea
            data-slot="input-group-textarea"
            {...props}
            resize={resize}
            rows={rows}
            size={use(InputGroupSizeContext)}
            className={cn(
                inputGroupFieldClassName(),
                // A growing one has room for its `rows` from its least height.
                (rows === undefined || resize !== "auto") && "min-h-0",
                className,
            )}
        />
    );
}
