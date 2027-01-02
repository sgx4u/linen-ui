/**
 * The styled Command's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const commandClasses = {
    base: "flex w-full flex-col overflow-hidden rounded-xl bg-background text-foreground",
};

const commandSearchClasses = {
    base: "m-2 mb-0 flex items-center gap-2 rounded-md border bg-muted-accent px-2",
};

const commandInputClasses = {
    base: "h-9 min-w-0 flex-1 bg-transparent text-sm placeholder:text-muted-foreground focus-visible:outline-hidden",
};

const commandListClasses = {
    base: "scrollbar-none p-2",
};

const commandGroupClasses = {
    base: "[[data-slot=command-separator]+&]:mt-0",
};

// The fade over the top edge is under the words, and is their background.
const commandGroupLabelClasses = {
    base: "pointer-events-none -top-2 z-20 bg-transparent py-1",
};

const commandItemClasses = {
    base: "scroll-my-12 rounded-md *:data-[slot=keyboard-shortcut]:ms-auto [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-muted-foreground data-active:[&>svg]:text-foreground [[data-slot$=group-label]~&]:scroll-mt-12",
};

const commandSeparatorClasses = {
    base: "-mx-2 my-1 w-auto",
};

/** The Props of the Command: the source of their values and defaults. */
export const commandProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    hrefs: { type: "text-list", format: "url" },
    placeholder: { type: "text", default: "Search" },
    empty: { type: "text", default: "Nothing found" },
} as const;

/**
 * The Command: a search field over a list of actions, to run one by its name.
 * In a Page document an action opens its address.
 */
export const commandDefinition: ComponentDefinitionType<typeof commandProps> =
    /* @__PURE__ */ defineComponent({
        name: "Command",
        description: "Finds a page or an action by its name.",
        pattern: "static",
        parts: {
            root: { element: "div" },
            input: { element: "input", role: "combobox", nameRequired: true },
            list: { element: "div", role: "listbox" },
        },
        props: commandProps,
        classes: commandClasses,
    });

/**
 * Gives the classes of a Command.
 *
 * @example
 * commandClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandClassName(): string {
    return classNameOf(commandClasses);
}

/**
 * Gives the classes of the row with the search field.
 *
 * @example
 * commandSearchClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandSearchClassName(): string {
    return classNameOf(commandSearchClasses);
}

/**
 * Gives the classes of the search field. The caret and the
 * action under the keys show its focus.
 *
 * @example
 * commandInputClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandInputClassName(): string {
    return classNameOf(commandInputClasses);
}

/**
 * Gives the classes the list of a Command adds to those of a list of options.
 *
 * @example
 * commandListClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandListClassName(): string {
    return classNameOf(commandListClasses);
}

/**
 * Gives the classes a group of actions adds to those of a group of options. A
 * separator before it brings the space already.
 *
 * @example
 * commandGroupClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandGroupClassName(): string {
    return classNameOf(commandGroupClasses);
}

/**
 * Gives the classes the words above a group add to those of a list of options.
 *
 * @example
 * commandGroupLabelClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandGroupLabelClassName(): string {
    return classNameOf(commandGroupLabelClasses);
}

/**
 * Gives the classes an action adds to those of an option. The keys of a
 * KeyboardShortcut in it stand at its end.
 *
 * @example
 * commandItemClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandItemClassName(): string {
    return classNameOf(commandItemClasses);
}

/**
 * Gives the classes the rule between actions adds to those of a Separator. It
 * goes from one edge to the other.
 *
 * @example
 * commandSeparatorClassName();
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandSeparatorClassName(): string {
    return classNameOf(commandSeparatorClasses);
}

/**
 * Gives the classes that put the fade of a ScrollArea over one edge of the list.
 * It stays there while the list scrolls, and takes no room in it. It is solid
 * under its arrow, where the name of a group stands too, and a pixel past the edge.
 *
 * @example
 * commandHintClassName("bottom");
 * @see {@link commandListClassName} Gives the classes of the list.
 */
export function commandHintClassName(edge: "top" | "bottom"): string {
    const place = {
        top: "-top-2.25 -mb-12 items-start pt-1.25 [&+*]:mt-0!",
        bottom: "-bottom-2.25 -mt-12 items-end pb-1.25",
    };

    return `sticky -mx-2 h-12 w-[calc(100%+1rem)] cursor-pointer [--hint-solid:1.25rem] ${place[edge]}`;
}

const commandPartClasses = {
    icon: "size-4 shrink-0 text-muted-foreground",
} as const;

/**
 * Gives the classes of the pieces inside a Command.
 *
 * @example
 * commandPartClassName("icon");
 * @see {@link commandDefinition} The Definition of the Command.
 */
export function commandPartClassName(
    part: keyof typeof commandPartClasses,
): string {
    return commandPartClasses[part];
}
