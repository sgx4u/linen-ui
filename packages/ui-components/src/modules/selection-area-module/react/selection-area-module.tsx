/**
 * The module of the SelectionArea: its items, from a list, and the picked ones.
 * A SelectionArea Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { optionsOf, Slot, useFormValue } from "linen-ui/react";
import { selectionAreaProps } from "../../../elements/selection-area/core/selection-area-definition.js";
import {
    SelectionArea,
    SelectionAreaItem,
    type SelectionAreaPropsType,
} from "../../../elements/selection-area/react/selection-area.js";

/** One item of a `SelectionAreaModule`. */
export type SelectionAreaOptionType = {
    /** The value, different from every other. */
    readonly value: string;
    /** The words the item shows. */
    readonly label: string;
};

/** The Props of a `SelectionAreaModule`: those of a `SelectionArea`, and its items. */
export type SelectionAreaModulePropsType = Omit<
    SelectionAreaPropsType,
    "picked" | "onPickedChange" | "children" | "defaultValue"
> & {
    /**
     * The items. One that is only a string is both the value and the words,
     * and one given twice is one item.
     */
    readonly options: readonly (string | SelectionAreaOptionType)[];
    /** The values of the picked items, when the app holds them. */
    readonly value?: readonly string[] | undefined;
    /**
     * The values of the items that are picked at first.
     * @defaultValue `[]`
     */
    readonly defaultValue?: readonly string[] | undefined;
    /** Runs with the values of the picked items when they change. */
    readonly onValueChange?: ((value: readonly string[]) => void) | undefined;
    /** The name each picked value is sent under in a form. */
    readonly name?: string | undefined;
    /**
     * How it stands: `none` or `danger`, which a `FieldControl` gives with an
     * error. It is in `data-status`, for a style of your own, and `danger`
     * tells a screen reader that the choice is wrong.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
};

/**
 * Renders items that are picked by a press, a range or a dragged rectangle.
 *
 * @example
 * <SelectionAreaModule label="Components" options={["Button", "Card"]} name="component" />
 * @see {@link SelectionArea} Draws items of yours.
 */
export function SelectionAreaModule({
    options,
    value,
    defaultValue = selectionAreaProps.defaultValue.default,
    onValueChange,
    name,
    state = "none",
    "aria-invalid": invalid = state === "danger" || undefined,
    ...props
}: SelectionAreaModulePropsType): ReactElement {
    const [picked, setPicked, resets] = useFormValue({
        value,
        defaultValue,
        onChange: onValueChange,
    });

    return (
        <>
            <Slot ref={resets}>
                <SelectionArea
                    data-status={state}
                    {...props}
                    aria-invalid={invalid}
                    picked={picked}
                    onPickedChange={setPicked}
                >
                    {optionsOf([...new Set(options)]).map((option) => (
                        <SelectionAreaItem key={option.value} id={option.value}>
                            {option.label}
                        </SelectionAreaItem>
                    ))}
                </SelectionArea>
            </Slot>
            {name !== undefined &&
                props.disabled !== true &&
                picked.map((one) => (
                    <input key={one} type="hidden" name={name} value={one} />
                ))}
        </>
    );
}
