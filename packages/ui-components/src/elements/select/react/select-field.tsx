/**
 * The button and the list of the Select and the MultiSelect: the Parts arranged
 * from a list of options.
 */

import type { AriaAttributes, FocusEventHandler, ReactElement } from "react";
import {
    selectProps,
    type SelectEffectType,
} from "../core/select-definition.js";
import { optionsOf } from "linen-ui/react";
import { ControlLabel } from "../../field/react/field-labels.js";
import type { InputLookType } from "../../input/react/input.js";
import type { OptionType } from "./option-list.js";
import {
    OptionContent,
    runsOf,
    type OptionItemPropsType,
} from "./option-list-parts.js";
import {
    SelectContent,
    SelectEmpty,
    SelectGroup,
    SelectGroupLabel,
    SelectItem,
    Select,
    SelectTrigger,
    type SelectChoiceType,
    type SelectContentPropsType,
    type SelectTriggerPropsType,
} from "./select.js";

/** The Props a Select and a MultiSelect share. */
export type SelectFieldPropsType = InputLookType & {
    /**
     * The words of its Label, drawn above it. Left out, a Label or `aria-label`
     * of yours names it.
     */
    readonly label?: string | undefined;
    /** The id of the button, for a Label. */
    readonly id?: string | undefined;
    /** The accessible name, when no Label gives it. */
    readonly "aria-label"?: string | undefined;
    /** The id of what describes the field, such as an error. */
    readonly "aria-describedby"?: string | undefined;
    /** Whether the choice is wrong. A `state` of `danger` says so too. */
    readonly "aria-invalid"?: AriaAttributes["aria-invalid"];
    /** Whether a screen reader says that it is required. `required` says so too. */
    readonly "aria-required"?: AriaAttributes["aria-required"];
    /**
     * The options. A string is an option whose value is its words, and one
     * given twice is one option.
     */
    readonly options: readonly (string | OptionType)[];
    /**
     * What the button shows while nothing is chosen.
     * @defaultValue `"Choose"`
     */
    readonly placeholder?: string | undefined;
    /**
     * What the list shows while there are no options.
     * @defaultValue `"No options"`
     */
    readonly empty?: string | undefined;
    /** The name of the field in a form. */
    readonly name?: string | undefined;
    /**
     * Whether nothing can be chosen. The form leaves the field out then.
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
    /** Runs when the button gets focus. */
    readonly onFocus?: FocusEventHandler<HTMLButtonElement> | undefined;
    /** Runs when the button loses focus. */
    readonly onBlur?: FocusEventHandler<HTMLButtonElement> | undefined;
    /** More classes of the button. They win over those of the look. */
    readonly className?: string | undefined;
    /**
     * What the list does on top of growing out of the press. `stagger` lets
     * the options come in one after another.
     */
    readonly effects?: readonly SelectEffectType[] | undefined;
    /** More Props for the button. */
    readonly triggerProps?: SelectTriggerPropsType | undefined;
    /** More Props for the layer with the list. */
    readonly contentProps?: SelectContentPropsType | undefined;
    /** More Props for every option. */
    readonly itemProps?: Omit<OptionItemPropsType, "value"> | undefined;
};

/** The Props of a `SelectField`: its look, and what is chosen. */
type SelectInsidePropsType = SelectFieldPropsType & {
    /** What is chosen, as `Select` takes it. */
    readonly choice: SelectChoiceType;
};

/**
 * Renders the button with the chosen options and the list it opens. The Select
 * and the MultiSelect are what an app uses.
 *
 * @example
 * <SelectField
 *     options={options}
 *     choice={{ value: "in", onValueChange: setCountry }}
 * />
 * @see {@link Select} Composes the Parts by hand.
 */
export function SelectField({
    label,
    id,
    "aria-label": ariaLabel,
    "aria-describedby": describedBy,
    "aria-invalid": invalid,
    "aria-required": ariaRequired,
    options,
    choice,
    placeholder = selectProps.placeholder.default,
    empty = "No options",
    name,
    disabled,
    required,
    autoFocus,
    onFocus,
    onBlur,
    variant,
    size,
    state,
    className,
    effects,
    triggerProps,
    contentProps,
    itemProps,
}: SelectInsidePropsType): ReactElement {
    return (
        <ControlLabel label={label} id={id} required={required}>
            {(controlId) => (
                <Select
                    {...choice}
                    name={name}
                    disabled={disabled}
                    required={required}
                    placeholder={placeholder}
                >
                    <SelectTrigger
                        id={controlId}
                        aria-label={ariaLabel}
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        aria-required={ariaRequired}
                        autoFocus={autoFocus}
                        onFocus={onFocus}
                        onBlur={onBlur}
                        variant={variant}
                        size={size}
                        state={state}
                        className={className}
                        {...triggerProps}
                    />
                    <SelectContent
                        aria-label={ariaLabel ?? label}
                        effects={effects}
                        {...contentProps}
                    >
                        <SelectEmpty>{empty}</SelectEmpty>
                        {runsOf(optionsOf([...new Set(options)])).map(
                            ({ name, items }) => (
                                <SelectGroup
                                    key={items[0]?.value}
                                    aria-label={name}
                                >
                                    {name !== undefined && (
                                        <SelectGroupLabel>
                                            {name}
                                        </SelectGroupLabel>
                                    )}
                                    {items.map((option: OptionType) => (
                                        <SelectItem
                                            key={option.value}
                                            value={option.value}
                                            textValue={option.label}
                                            disabled={option.disabled}
                                            {...itemProps}
                                        >
                                            <OptionContent option={option} />
                                        </SelectItem>
                                    ))}
                                </SelectGroup>
                            ),
                        )}
                    </SelectContent>
                </Select>
            )}
        </ControlLabel>
    );
}
