/**
 * The list of options of the Select, the AutoComplete and the Command. Focus
 * stays in the field, which names the option the keys are on.
 */

import {
    useState,
    type KeyboardEvent,
    type ReactElement,
    type ReactNode,
} from "react";
import { indexOfKey } from "linen-ui";
import {
    OptionBox,
    OptionContent,
    OptionEmpty,
    OptionGroup,
    OptionGroupLabel,
    OptionItem,
    runsOf,
} from "./option-list-parts.js";

/** One option of a list. */
export type OptionType = {
    /** The value, different from every other in the list. */
    readonly value: string;
    /** The words the option shows, and what is searched and typed. */
    readonly label: string;
    /** More words, under the label. */
    readonly description?: string | undefined;
    /** A picture before the label. */
    readonly icon?: ReactNode;
    /** What stands at the end, such as the keys of an action. */
    readonly hint?: ReactNode;
    /** The name of its group. Options of one group follow each other. */
    readonly group?: string | undefined;
    /** Other words that find it in a search. */
    readonly keywords?: readonly string[] | undefined;
    /**
     * Whether it cannot be chosen.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** What `useOptions` gives. */
export type ActiveOptionType = {
    /** The index of the option the keys are on, or -1 for none. */
    readonly active: number;
    /** Puts the keys on an option. */
    readonly setActive: (index: number) => void;
    /**
     * Moves by an arrow key, or by Home or End outside a text field, and stops
     * the page from scrolling by it. An arrow with Alt, Ctrl or Meta, and any key
     * with Alt, is left to the browser.
     *
     * @returns Whether the key moved.
     */
    readonly move: (event: KeyboardEvent<HTMLElement>) => boolean;
};

/**
 * Keeps which option the keys are on, also when others come before it, and none
 * once that one goes away. A disabled option is passed over. With
 * `fromFirst` they start on the first option that is not disabled, and not on
 * none.
 *
 * @example
 * const { active, setActive, move } = useOptions(options);
 * @see {@link OptionList} Draws the options.
 */
export function useOptions(
    options: readonly OptionType[],
    fromFirst = false,
): ActiveOptionType {
    const [asked, setAsked] = useState<{
        readonly index: number;
        readonly value: string;
    }>();
    const start = fromFirst
        ? options.findIndex((option) => option.disabled !== true)
        : -1;
    // The list can change under it, as by a search.
    const found =
        asked === undefined || options[asked.index]?.value === asked.value
            ? asked?.index
            : options.findIndex(({ value }) => value === asked.value);
    const active = found === undefined || found === -1 ? start : found;
    /** Puts the keys on the option at an index, or on none. */
    const setActive = (index: number): void => {
        const option = options[index];
        setAsked(option && { index, value: option.value });
    };

    return {
        active,
        setActive,
        move(event) {
            const { key, altKey, ctrlKey, metaKey, currentTarget } = event;
            if (altKey || ((ctrlKey || metaKey) && key.startsWith("Arrow")))
                return false;
            // In a text field these two move the caret.
            const inText = currentTarget.localName === "input";
            if (inText && (key === "Home" || key === "End")) return false;

            const enabled = [...options.keys()].filter(
                (index) => options[index]?.disabled !== true,
            );
            const next = indexOfKey({
                key,
                current: enabled.indexOf(active),
                count: enabled.length,
            });
            if (next === undefined) return false;

            event.preventDefault();
            setActive(enabled[next] as number);

            return true;
        },
    };
}

/** The Props of an `OptionList`. */
export type OptionListPropsType = {
    /** The id of the list. That of an option ends in its index. */
    readonly id: string;
    /** The accessible name of the list. */
    readonly label: string;
    /** The options. */
    readonly options: readonly OptionType[];
    /** The values that are chosen, or none for a list of actions. */
    readonly chosen?: readonly string[] | undefined;
    /**
     * Whether several options can be chosen.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /** The index of the option the keys are on. */
    readonly active: number;
    /** Runs with the index of the option under the pointer. */
    readonly onActiveChange: (index: number) => void;
    /** Runs with the option that is pressed. */
    readonly onChoose: (option: OptionType) => void;
    /** What shows when there are no options. */
    readonly empty?: ReactNode;
    /** More classes. They win over those of the look. */
    readonly className?: string | undefined;
};

/**
 * Renders a `listbox` with its options, in groups when they have one.
 *
 * A press on an option leaves focus in the field, and a disabled option takes
 * neither a press nor the keys. The option the keys are on is scrolled into view.
 *
 * @example
 * <OptionList
 *     id={id}
 *     label="Country"
 *     options={options}
 *     active={active}
 *     onActiveChange={setActive}
 *     onChoose={({ value }) => choose(value)}
 * />
 * @see {@link useOptions} Keeps which option the keys are on.
 */
export function OptionList({
    label,
    empty,
    className,
    ...list
}: OptionListPropsType): ReactElement {
    /** One option of `options`, drawn with the list it is in. */
    const item = (option: OptionType): ReactElement => (
        <OptionItem
            key={option.value}
            list={list}
            value={option.value}
            textValue={option.label}
            disabled={option.disabled}
        >
            <OptionContent option={option} />
        </OptionItem>
    );

    return (
        <OptionBox
            list={list}
            item={OptionItem}
            aria-label={label}
            className={className}
        >
            <OptionEmpty list={list}>{empty}</OptionEmpty>
            {runsOf(list.options).map(({ name, items }) => (
                <OptionGroup
                    key={items[0]?.value}
                    list={list}
                    item={OptionItem}
                    words={OptionGroupLabel}
                    aria-label={name}
                >
                    {name !== undefined && (
                        <OptionGroupLabel>{name}</OptionGroupLabel>
                    )}
                    {items.map(item)}
                </OptionGroup>
            ))}
        </OptionBox>
    );
}
