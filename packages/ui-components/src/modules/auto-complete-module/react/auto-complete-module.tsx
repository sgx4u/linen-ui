/**
 * The module of the AutoComplete: its Parts, arranged from a list of options. An
 * AutoComplete Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import { optionsOf } from "linen-ui/react";
import type { InputPropsType } from "../../../elements/input/react/input.js";
import type { OptionType } from "../../../elements/select/react/option-list.js";
import {
    OptionContent,
    runsOf,
} from "../../../elements/select/react/option-list-parts.js";
import {
    AutoCompleteContent,
    AutoCompleteGroup,
    AutoCompleteGroupLabel,
    AutoCompleteInput,
    AutoCompleteItem,
    AutoComplete,
    type AutoCompleteContentPropsType,
} from "../../../elements/auto-complete/react/auto-complete.js";

/** The Props of an `AutoCompleteModule`: those of an Input, with options. */
export type AutoCompleteModulePropsType = Omit<
    InputPropsType,
    "value" | "defaultValue" | "type" | "role" | "onSelect"
> & {
    /**
     * What can be offered. A string is an option whose value is its words, and
     * one given twice is one option.
     */
    readonly options: readonly (string | OptionType)[];
    /** The text of the field. Giving it controls the AutoComplete. */
    readonly value?: string | undefined;
    /**
     * The text to start with.
     * @defaultValue `""`
     */
    readonly defaultValue?: string | undefined;
    /** Runs with the text, typed or taken from an option. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /** Runs with the option the user takes. */
    readonly onSelect?: ((option: OptionType) => void) | undefined;
    /**
     * Whether `options` are already those that fit, as when a server finds them.
     * All of them are offered then.
     * @defaultValue `false`
     */
    readonly filtered?: boolean | undefined;
    /** More Props for the layer with the options. */
    readonly contentProps?: AutoCompleteContentPropsType | undefined;
};

/**
 * Renders a text field, and under it the options that hold what is typed.
 *
 * The user may type any text; an option only fills it in. The arrows go through
 * the options, Enter takes one and Escape hides them. Every other attribute goes
 * to the field; `label`, a Label of yours or `aria-label` names it.
 *
 * @example
 * <AutoCompleteModule
 *     label="City"
 *     options={["Kolkata", "Mumbai"]}
 * />
 * @see {@link AutoComplete} Composes the Parts by hand.
 * @see SelectModule, for a value that has to be one of the options.
 */
export function AutoCompleteModule({
    options: optionsProp,
    value,
    defaultValue,
    onValueChange,
    onSelect,
    filtered,
    contentProps,
    ...props
}: AutoCompleteModulePropsType): ReactElement {
    const options = optionsOf([...new Set(optionsProp)]);

    return (
        <AutoComplete
            value={value}
            defaultValue={defaultValue}
            onValueChange={onValueChange}
            onSelect={(taken) => {
                const option = options.find((one) => one.value === taken.value);
                onSelect?.(option as OptionType);
            }}
            filtered={filtered}
        >
            <AutoCompleteInput {...props} />
            <AutoCompleteContent
                aria-label={props["aria-label"] ?? props.label ?? "Suggestions"}
                {...contentProps}
            >
                {runsOf(options).map(({ name, items }) => (
                    <AutoCompleteGroup key={items[0]?.value} aria-label={name}>
                        {name !== undefined && (
                            <AutoCompleteGroupLabel>
                                {name}
                            </AutoCompleteGroupLabel>
                        )}
                        {items.map((option) => (
                            <AutoCompleteItem
                                key={option.value}
                                value={option.value}
                                textValue={option.label}
                                keywords={option.keywords}
                                disabled={option.disabled}
                            >
                                <OptionContent option={option} />
                            </AutoCompleteItem>
                        ))}
                    </AutoCompleteGroup>
                ))}
            </AutoCompleteContent>
        </AutoComplete>
    );
}
