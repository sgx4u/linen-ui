/**
 * The Parts of the styled Command: a search field and the list of actions under
 * it.
 */

import { createPortal } from "react-dom";
import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { Search } from "lucide-react";
import { cn, isComposingKey, searchOptions } from "linen-ui";
import { Slot } from "linen-ui/react";
import { watchOverflowEdges } from "../../scroll-area/core/scroll.js";
import { ScrollAreaHint } from "../../scroll-area/react/scroll-area-hint.js";
import {
    commandClassName,
    commandGroupClassName,
    commandGroupLabelClassName,
    commandHintClassName,
    commandInputClassName,
    commandItemClassName,
    commandListClassName,
    commandPartClassName,
    commandProps,
    commandSearchClassName,
    commandSeparatorClassName,
} from "../core/command-definition.js";
import {
    separatorClassName,
    separatorProps,
} from "../../separator/core/separator-definition.js";
import {
    itemsOf,
    OptionBox,
    OptionEmpty,
    OptionGroup,
    OptionGroupLabel,
    OptionItem,
    textOf,
    type OptionItemPropsType,
    type OptionListSharedType,
    type OptionPartPropsType,
} from "../../select/react/option-list-parts.js";
import {
    useOptions,
    type ActiveOptionType,
    type OptionType,
} from "../../select/react/option-list.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** The Props of a `Command`, and every other one of a `div`. */
export type CommandPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "onSelect"
> & {
    /** Runs with the action the user takes. */
    readonly onSelect: (option: OptionType) => void;
};

/** The Props of a `CommandInput`: those of an `input`, and its name. */
export type CommandInputPropsType = Omit<
    ComponentPropsWithRef<"input">,
    "value" | "defaultValue" | "type" | "role"
> & {
    /** The accessible name of the field. */
    readonly "aria-label": string;
};

/** The Props of a `CommandList`: those of a `div`, and its name. */
export type CommandListPropsType = OptionPartPropsType & {
    /** The accessible name of the list. */
    readonly "aria-label": string;
};

/** What a Command shares with its Parts. */
type CommandSharedType = OptionListSharedType &
    Pick<ActiveOptionType, "setActive" | "move"> & {
        /** What is typed. */
        readonly search: string;
        /** Changes what is typed. */
        readonly setSearch: (search: string) => void;
        /** The place a screen reader hears that nothing is found. */
        readonly status: HTMLElement | null;
    };

const CommandContext = createContext<CommandSharedType | null>(null);

/**
 * Gives what the Command around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Command`.
 */
function useCommand(part: string): CommandSharedType {
    const command = useContext(CommandContext);
    if (command === null) {
        throw new Error(`${part} must be inside a Command.`);
    }

    return command;
}

/**
 * Holds what is typed and the actions that fit it.
 *
 * It finds the `CommandItem`s written among its children, so a Component of your
 * own cannot draw them.
 *
 * @example
 * <Command onSelect={({ value }) => run(value)}>
 *     <CommandInput aria-label="Commands" />
 *     <CommandList aria-label="Commands">
 *         <CommandEmpty />
 *         <CommandGroup>
 *             <CommandGroupLabel>File</CommandGroupLabel>
 *             <CommandItem value="new">New file</CommandItem>
 *         </CommandGroup>
 *         <CommandSeparator />
 *         <CommandItem value="theme">Dark theme</CommandItem>
 *     </CommandList>
 * </Command>
 * @see CommandModule, the whole of it from a few Props.
 */
export function Command({
    onSelect,
    className,
    ...props
}: CommandPropsType): ReactElement {
    const id = useId();
    const [search, setSearch] = useState("");
    const [status, setStatus] = useState<HTMLElement | null>(null);
    const found = searchOptions(itemsOf(props.children, CommandItem), search);
    const { active, setActive, move } = useOptions(found, true);

    return (
        <CommandContext
            value={{
                id,
                options: found,
                active,
                setActive,
                move,
                onActiveChange: setActive,
                onChoose: onSelect,
                search,
                setSearch,
                status,
            }}
        >
            <div
                data-slot="command"
                {...props}
                className={cn(commandClassName(), className)}
            />
            <VisuallyHidden role="status" ref={setStatus} />
        </CommandContext>
    );
}

/**
 * Renders the search field in its row. The arrows go through the actions and
 * Enter runs the one they are on. Your `onKeyDown` runs first, and its
 * `preventDefault` stops that. `className` goes to the `input`.
 *
 * @throws {Error} When it is not inside a `Command`.
 * @example
 * <CommandInput aria-label="Commands" placeholder="Search" />
 * @see {@link CommandList}
 */
export function CommandInput({
    placeholder = commandProps.placeholder.default,
    className,
    onChange,
    onKeyDown,
    ...props
}: CommandInputPropsType): ReactElement {
    const command = useCommand("CommandInput");
    const { id, active, options } = command;

    return (
        <div
            data-slot="command-input-wrapper"
            className={commandSearchClassName()}
        >
            <Search
                className={commandPartClassName("icon")}
                aria-hidden="true"
            />
            <input
                data-slot="command-input"
                autoComplete="off"
                {...props}
                type="text"
                role="combobox"
                aria-autocomplete="list"
                aria-expanded={options.length > 0}
                aria-controls={id}
                aria-activedescendant={
                    active === -1 ? undefined : `${id}-${String(active)}`
                }
                placeholder={placeholder}
                className={cn(commandInputClassName(), className)}
                value={command.search}
                onChange={(event) => {
                    onChange?.(event);
                    command.setSearch(event.currentTarget.value);
                    command.setActive(-1);
                }}
                onKeyDown={(event) => {
                    onKeyDown?.(event);
                    if (
                        event.defaultPrevented ||
                        isComposingKey(event.nativeEvent)
                    ) {
                        return;
                    }
                    if (event.key !== "Enter") {
                        command.move(event);

                        return;
                    }
                    // Enter would send a form around it.
                    event.preventDefault();
                    const option = options[active];
                    // The app may have disabled it since the keys came to it.
                    if (option !== undefined && option.disabled !== true) {
                        command.onChoose(option);
                    }
                }}
            />
        </div>
    );
}

/**
 * Renders the `listbox` with the actions. It has no scrollbar: its edges fade
 * where they hide actions, and a click of the mouse on one scrolls toward
 * it. A finger goes through them.
 *
 * @throws {Error} When it is not inside a `Command`.
 * @example
 * <CommandList aria-label="Commands">
 *     <CommandItem value="new">New file</CommandItem>
 * </CommandList>
 * @see {@link CommandItem}
 */
export function CommandList({
    className,
    children,
    ...props
}: CommandListPropsType): ReactElement {
    const command = useCommand("CommandList");
    const [list, setList] = useState<HTMLElement | null>(null);
    const [hidden, setHidden] = useState({ top: false, bottom: false });
    useLayoutEffect(
        () =>
            list === null
                ? undefined
                : watchOverflowEdges({ region: list, onChange: setHidden }),
        [list],
    );
    /** The fade over an edge, while it hides actions. */
    const hint = (edge: "top" | "bottom"): ReactElement | false =>
        hidden[edge] && (
            <ScrollAreaHint
                edge={edge}
                region={() => list}
                className={commandHintClassName(edge)}
                behavior="smooth"
            />
        );

    return (
        <Slot ref={setList}>
            <OptionBox
                data-slot="command-list"
                {...props}
                className={cn(commandListClassName(), className)}
                list={command}
                item={CommandItem}
            >
                {hint("top")}
                {children}
                {hint("bottom")}
            </OptionBox>
        </Slot>
    );
}

/**
 * Renders what shows when no action fits the search.
 *
 * @throws {Error} When it is not inside a `Command`.
 * @example
 * <CommandEmpty>No such action</CommandEmpty>
 * @see {@link CommandList}
 */
export function CommandEmpty({
    children = commandProps.empty.default,
    ...props
}: OptionPartPropsType): ReactElement {
    const command = useCommand("CommandEmpty");

    return (
        <>
            <OptionEmpty data-slot="command-empty" {...props} list={command}>
                {children}
            </OptionEmpty>
            {command.status !== null &&
                command.options.length === 0 &&
                createPortal(textOf(children), command.status)}
        </>
    );
}

/**
 * Renders one action. Its words are what is searched. A `KeyboardShortcut` in it
 * stands at its end.
 *
 * @throws {Error} When it is not inside a `Command`.
 * @example
 * <CommandItem value="theme" keywords={["night"]}>Dark theme</CommandItem>
 * @see {@link CommandGroup}
 */
export function CommandItem({
    className,
    ...props
}: OptionItemPropsType): ReactElement {
    return (
        <OptionItem
            {...props}
            className={cn(commandItemClassName(), className)}
            list={useCommand("CommandItem")}
        />
    );
}

/**
 * Renders a group of actions, named by its `CommandGroupLabel` or by
 * `aria-label`. It draws nothing when a search leaves none of them.
 *
 * @throws {Error} When it is not inside a `Command`.
 * @example
 * <CommandGroup>
 *     <CommandGroupLabel>File</CommandGroupLabel>
 *     <CommandItem value="new">New file</CommandItem>
 * </CommandGroup>
 * @see {@link CommandItem}
 */
export function CommandGroup({
    className,
    ...props
}: OptionPartPropsType): ReactElement {
    return (
        <OptionGroup
            data-slot="command-group"
            {...props}
            className={cn(commandGroupClassName(), className)}
            list={useCommand("CommandGroup")}
            item={CommandItem}
            words={CommandGroupLabel}
        />
    );
}

/**
 * Renders the words above a group of actions.
 *
 * @example
 * <CommandGroupLabel>File</CommandGroupLabel>
 * @see {@link CommandGroup}
 */
export function CommandGroupLabel({
    className,
    ...props
}: OptionPartPropsType): ReactElement {
    return (
        <OptionGroupLabel
            data-slot="command-group-label"
            {...props}
            className={cn(commandGroupLabelClassName(), className)}
        />
    );
}

/**
 * Renders a rule between actions, which a screen reader skips. It draws nothing
 * while something is searched.
 *
 * @throws {Error} When it is not inside a `Command`.
 * @example
 * <CommandSeparator />
 * @see {@link CommandList}
 */
export function CommandSeparator({
    className,
    ...props
}: OptionPartPropsType): ReactElement | null {
    if (useCommand("CommandSeparator").search !== "") return null;

    return (
        <div
            {...props}
            // Last, because a class looks for it.
            data-slot="command-separator"
            role="none"
            aria-hidden="true"
            className={cn(
                separatorClassName({
                    orientation: separatorProps.orientation.default,
                    variant: separatorProps.variant.default,
                    size: separatorProps.size.default,
                }),
                commandSeparatorClassName(),
                className,
            )}
        />
    );
}
