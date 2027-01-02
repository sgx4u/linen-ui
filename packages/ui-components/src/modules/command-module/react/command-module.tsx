/**
 * The module of the Command: its Parts, arranged from a list of actions. A
 * Command Node in a Page document renders through it.
 */

import type { ReactElement, ReactNode } from "react";
import { optionsOf, safeUrl } from "linen-ui/react";
import { commandProps } from "../../../elements/command/core/command-definition.js";
import type { OptionType } from "../../../elements/select/react/option-list.js";
import {
    OptionContent,
    runsOf,
} from "../../../elements/select/react/option-list-parts.js";
import {
    CommandEmpty,
    CommandGroup,
    CommandGroupLabel,
    CommandInput,
    CommandItem,
    CommandList,
    Command,
    type CommandInputPropsType,
    type CommandListPropsType,
} from "../../../elements/command/react/command.js";

/** The Props of a `CommandModule`: the actions, and what its Parts show. */
export type CommandModulePropsType = {
    /** The accessible name of the search field and the list. */
    readonly label: string;
    /**
     * The actions. One that is only a string is both the value and the words,
     * and one given twice is one action.
     */
    readonly options: readonly (string | OptionType)[];
    /**
     * The page each action opens, in the order of `options`. An empty one opens
     * none.
     */
    readonly hrefs?: readonly string[] | undefined;
    /** Runs with the action the user takes. */
    readonly onSelect?: ((option: OptionType) => void) | undefined;
    /**
     * What the search field shows while it is empty.
     * @defaultValue `"Search"`
     */
    readonly placeholder?: string | undefined;
    /**
     * What shows when no action fits the search.
     * @defaultValue `"Nothing found"`
     */
    readonly empty?: ReactNode;
    /** More classes. They win over those of the look. */
    readonly className?: string | undefined;
    /** More Props for the search field. */
    readonly inputProps?: Omit<CommandInputPropsType, "aria-label"> | undefined;
    /** More Props for the list. */
    readonly listProps?: Omit<CommandListPropsType, "aria-label"> | undefined;
};

/**
 * Renders a search field and the actions that fit what is typed.
 *
 * A search looks in the label and the keywords of an action. The arrows go
 * through the actions, and Enter runs the one they are on, which is the first
 * after each key typed.
 *
 * @example
 * <CommandModule
 *     label="Commands"
 *     options={[
 *         { value: "new", label: "New file", group: "File" },
 *         { value: "theme", label: "Dark theme", keywords: ["night"] },
 *     ]}
 *     onSelect={({ value }) => run(value)}
 * />
 * @see {@link Command} Composes the Parts by hand.
 * @see CommandDialogModule, the same in a Dialog.
 */
export function CommandModule({
    label,
    options: given,
    hrefs = [],
    onSelect,
    placeholder = commandProps.placeholder.default,
    empty = commandProps.empty.default,
    className,
    inputProps,
    listProps,
}: CommandModulePropsType): ReactElement {
    const options = optionsOf([...new Set(given)]);

    return (
        <Command
            className={className}
            onSelect={(taken) => {
                // By its place in what was given: a word given twice is one action.
                const place = given.findIndex(
                    (one) =>
                        (typeof one === "string" ? one : one.value) ===
                        taken.value,
                );
                const href = safeUrl(hrefs[place], "href");
                const option = options.find((one) => one.value === taken.value);
                onSelect?.(option as OptionType);
                if (href) window.location.assign(href);
            }}
        >
            <CommandInput
                aria-label={label}
                placeholder={placeholder}
                {...inputProps}
            />
            <CommandList aria-label={label} {...listProps}>
                <CommandEmpty>{empty}</CommandEmpty>
                {runsOf(options).map(({ name, items }) => (
                    <CommandGroup key={items[0]?.value} aria-label={name}>
                        {name !== undefined && (
                            <CommandGroupLabel>{name}</CommandGroupLabel>
                        )}
                        {items.map((option) => (
                            <CommandItem
                                key={option.value}
                                value={option.value}
                                textValue={option.label}
                                keywords={option.keywords}
                                disabled={option.disabled}
                            >
                                <OptionContent option={option} />
                            </CommandItem>
                        ))}
                    </CommandGroup>
                ))}
            </CommandList>
        </Command>
    );
}
