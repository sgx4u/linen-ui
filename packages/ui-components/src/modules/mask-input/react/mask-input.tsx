/**
 * The MaskInput: an InputGroup with a field that puts what is typed into a
 * shape.
 */

import { useState, type KeyboardEvent, type ReactElement } from "react";
import { cn } from "linen-ui";
import { useFormValue } from "linen-ui/react";
import { formatWithPattern } from "@sgx4u/string";
import { editInside, endMask, getRawValue, maskPlaces } from "../core/mask.js";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputPropsType } from "../../../elements/input/react/input.js";
import {
    InputGroup,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";

/** The Props of a MaskInput: those of its field, and its own. */
export type MaskInputPropsType = Omit<
    InputPropsType,
    "type" | "value" | "defaultValue" | "children"
> & {
    /**
     * The shape: `#` takes a digit, `A` a letter and `*` either, and every other
     * character is written by the field. `\` before one of those three writes
     * it. Another mask puts what is typed into its own shape.
     */
    readonly mask: string;
    /**
     * Whether only a screen reader gets the `label`.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /**
     * The words, with or without the written characters. Giving them controls
     * the field.
     */
    readonly value?: string | undefined;
    /**
     * The words that a field that is not controlled starts with.
     * @defaultValue `""`
     */
    readonly defaultValue?: string | undefined;
    /**
     * Runs with each change: the words in their shape, and the typed characters
     * alone.
     */
    readonly onValueChange?:
        ((formatted: string, raw: string) => void) | undefined;
};

/**
 * Moves the caret over written characters before Backspace or Delete, so the
 * key removes a typed one.
 */
function skipWritten(
    event: KeyboardEvent<HTMLInputElement>,
    mask: string,
): void {
    const field = event.currentTarget;
    const { selectionStart, selectionEnd } = field;
    const { key } = event;
    if (key !== "Backspace" && key !== "Delete") return;
    if (selectionStart === null || selectionStart !== selectionEnd) return;

    const places = maskPlaces(mask);
    const by = key === "Delete" ? 1 : -1;
    // The character the key removes is after the caret, or before it.
    const offset = key === "Delete" ? 0 : -1;
    let caret = selectionStart;
    while (places[caret + offset]?.isSlot === false) caret += by;
    field.setSelectionRange(caret, caret);
}

/**
 * Renders a field that puts what is typed into a shape, such as a date or a card
 * number.
 *
 * A character that does not fit is left out, and the caret stays at the same
 * typed character. Backspace and Delete step over the written characters. A form
 * gets the words in their shape under `name`. A mask of digits alone shows the
 * number keys of a phone. `className` goes on the box, and the other Props on
 * the field.
 *
 * @example
 * <MaskInput label="Expires" mask="##/##" placeholder="MM/YY" />
 */
export function MaskInput({
    mask,
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue = "",
    onValueChange,
    id,
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    required,
    className,
    inputMode,
    "aria-label": ariaLabel,
    onChange,
    onKeyDown,
    ...props
}: MaskInputPropsType): ReactElement {
    /** Puts words into the shape. */
    const format = (text: string): string =>
        endMask(formatWithPattern({ text, pattern: mask }), mask);
    // Nobody can tell whether a digit of a raw value is one of the mask, so a
    // value the field gave out is shown as it was: the last one, or the one
    // before it when the parent keeps that.
    const [given, setGiven] = useState<{
        readonly mask: string;
        readonly texts: readonly string[];
    }>({ mask, texts: [] });
    const known =
        given.mask === mask
            ? given.texts.find(
                  (text) =>
                      text === valueProp ||
                      getRawValue(text, mask) === valueProp,
              )
            : undefined;
    const [held, setValue, resets] = useFormValue({
        value:
            valueProp === undefined ? undefined : (known ?? format(valueProp)),
        defaultValue: format(defaultValue),
        onChange: (next) => {
            setGiven({ mask, texts: [next, value] });
            onValueChange?.(next, getRawValue(next, mask));
        },
    });
    // The field's own words have the shape of the mask they were typed in.
    const typed = getRawValue(held, given.mask);
    const value =
        valueProp === undefined && given.mask !== mask
            ? editInside({
                  before: "",
                  text: typed,
                  caret: typed.length,
                  mask,
              }).formatted
            : held;
    const isNumeric = maskPlaces(mask).every(
        ({ isSlot, character }) => !isSlot || character === "#",
    );

    return (
        <ControlLabel
            label={labelHidden ? undefined : label}
            id={id}
            required={required}
        >
            {(controlId) => (
                <InputGroup
                    ref={resets}
                    data-slot="mask-input"
                    variant={variant}
                    size={size}
                    state={state}
                    // The field reads left to right everywhere, so the group says
                    // on which side of the page the words are.
                    className={cn(
                        "rtl:**:data-[slot=input-group-input]:text-right",
                        className,
                    )}
                >
                    <InputGroupInput
                        {...props}
                        id={controlId}
                        state={state}
                        type="text"
                        dir="ltr"
                        inputMode={
                            inputMode ?? (isNumeric ? "numeric" : undefined)
                        }
                        required={required}
                        aria-label={labelHidden ? label : ariaLabel}
                        value={value}
                        className="tabular-nums"
                        onChange={(event) => {
                            const field = event.target;
                            const text = field.value;
                            const at = field.selectionStart as number;
                            const { data, inputType } =
                                event.nativeEvent as InputEvent;
                            // A digit that is typed is never one of the mask, but
                            // a paste or the browser can give the whole shape.
                            const isTyped =
                                data?.length === 1 ||
                                inputType?.startsWith("delete");
                            const { formatted, caret } =
                                at === text.length && !isTyped
                                    ? {
                                          formatted: format(text),
                                          caret: format(text).length,
                                      }
                                    : editInside({
                                          before: value,
                                          text,
                                          caret: at,
                                          mask,
                                      });
                            // Written at once, or the caret would go to the end.
                            field.value = formatted;
                            field.setSelectionRange(caret, caret);
                            onChange?.(event);
                            setValue(formatted);
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (!event.defaultPrevented) {
                                skipWritten(event, mask);
                            }
                        }}
                    />
                </InputGroup>
            )}
        </ControlLabel>
    );
}
