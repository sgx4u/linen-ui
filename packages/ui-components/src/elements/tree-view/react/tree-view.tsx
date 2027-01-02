/**
 * The styled TreeView: a list whose items hold more items.
 */

import {
    createContext,
    useEffect,
    useState,
    type ComponentPropsWithRef,
    type Context,
    type KeyboardEvent,
    type ReactElement,
} from "react";
import { toggleItem } from "@sgx4u/array";
import { cn, createTypeahead, focusByKey, isRtl } from "linen-ui";
import {
    treeViewClassName,
    treeViewProps,
} from "../core/tree-view-definition.js";
import { useValue } from "linen-ui/react";

/** The Props of a TreeView, and every other one of a `ul`. */
export type TreeViewPropsType = Omit<
    ComponentPropsWithRef<"ul">,
    | "role"
    | "defaultValue"
    | "aria-label"
    | "aria-multiselectable"
    | "aria-disabled"
    | "tabIndex"
> & {
    /** The accessible name of the tree. */
    readonly label: string;
    /** The values of the chosen items. Giving it controls them. */
    readonly value?: readonly string[] | undefined;
    /**
     * The values of the items that start chosen.
     * @defaultValue `[]`
     */
    readonly defaultValue?: readonly string[] | undefined;
    /** Runs with the values the user chooses. */
    readonly onValueChange?: ((value: readonly string[]) => void) | undefined;
    /** The values of the open items. Giving it controls them. */
    readonly expanded?: readonly string[] | undefined;
    /**
     * The values of the items that start open.
     * @defaultValue `[]`
     */
    readonly defaultExpanded?: readonly string[] | undefined;
    /** Runs with the values of the items that are to be open. */
    readonly onExpandedChange?:
        ((expanded: readonly string[]) => void) | undefined;
    /**
     * Whether several items can be chosen. A press on a chosen one lets go of
     * it then.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /**
     * Whether no item can be chosen or opened.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** What a TreeView shares with its items. */
export type TreeSharedType = {
    /** The values of the chosen items. */
    readonly value: readonly string[];
    /** The values of the open items. */
    readonly expanded: readonly string[];
    /** Whether the whole tree is disabled. */
    readonly disabled: boolean;
    /** Chooses an item. */
    readonly choose: (value: string) => void;
    /** Opens an item, or closes an open one. */
    readonly toggle: (value: string) => void;
};

/** Gives a `TreeItem` what its tree shares, or `null` outside one. */
export const TreeContext: Context<TreeSharedType | null> =
    createContext<TreeSharedType | null>(null);

/** The items of a tree that show, in order. */
function itemsOf(tree: HTMLElement): HTMLElement[] {
    return [
        ...tree.querySelectorAll<HTMLElement>("[data-slot=tree-item]"),
    ].filter((item) => item.checkVisibility({ visibilityProperty: true }));
}

/** An item that can be chosen and opened. */
const enabledItem = "[data-slot=tree-item]:not([aria-disabled=true])";

/**
 * Renders items that open to show the items inside them.
 *
 * A press on an item chooses it, and opens or closes one that holds more. A press
 * on its arrow opens or closes it without choosing it. The tree is one stop of the
 * Tab key. Inside it, the up and down arrows go from item to item, the right arrow
 * opens an item, the left one closes it, Enter and the space bar do what a press
 * does, and typed letters go to the item they name. A hidden item is passed over.
 *
 * @example
 * <TreeView label="Files" defaultExpanded={["src"]}>
 *     <TreeItem value="src">
 *         <TreeItemTrigger>src</TreeItemTrigger>
 *         <TreeItemContent>
 *             <TreeItem value="main">
 *                 <TreeItemTrigger>main.ts</TreeItemTrigger>
 *             </TreeItem>
 *         </TreeItemContent>
 *     </TreeItem>
 *     <TreeItem value="readme">
 *         <TreeItemTrigger>README.md</TreeItemTrigger>
 *     </TreeItem>
 * </TreeView>
 * @see TreeItemModule, an item from a few Props.
 */
export function TreeView({
    label,
    value: valueProp,
    defaultValue = treeViewProps.defaultValue.default,
    onValueChange,
    expanded: expandedProp,
    defaultExpanded = treeViewProps.defaultExpanded.default,
    onExpandedChange,
    multiple = treeViewProps.multiple.default,
    disabled = treeViewProps.disabled.default,
    className,
    children,
    onFocus,
    onBlur,
    onKeyDown: onKeyDownProp,
    ...props
}: TreeViewPropsType): ReactElement {
    const [value, setValue] = useValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [expanded, setExpanded] = useValue({
        value: expandedProp,
        defaultValue: defaultExpanded,
        onChange: onExpandedChange,
    });
    const [indexOfTyping] = useState(createTypeahead);
    // The value of the item that had focus last, on it or on a control in its row,
    // and the tree while it has it.
    const [current, setCurrent] = useState<string>();
    const [focused, setFocused] = useState<HTMLElement | null>(null);
    // An item that is taken away while it has focus sends no blur.
    useEffect(() => {
        if (focused === null) return undefined;

        // In a shadow root the document knows only the host as focused.
        const root = focused.getRootNode() as Document;
        const changes = new MutationObserver(() => {
            if (!focused.contains(root.activeElement)) setFocused(null);
        });
        changes.observe(focused, { childList: true, subtree: true });

        return () => {
            changes.disconnect();
        };
    }, [focused]);

    /** Moves to another item, or opens, closes or chooses the current one. */
    const onKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
        const items = itemsOf(event.currentTarget);
        const item = event.target as HTMLElement;
        if (!items.includes(item)) return;
        // These are the browser's own, such as Alt with the arrow to go back.
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (focusByKey(event.nativeEvent, items, { loop: false })) return;

        const rightToLeft = isRtl(item);
        // A disabled item does not open or close, but the arrows leave it.
        const open =
            item.ariaDisabled === "true"
                ? null
                : item.getAttribute("aria-expanded");
        const id = item.dataset.value as string;
        const { key } = event;
        if (key === "Enter" || key === " ") {
            rowOf(item).click();
        } else if (key === (rightToLeft ? "ArrowLeft" : "ArrowRight")) {
            if (open === "false")
                setExpanded(toggleItem({ array: expanded, item: id }));
            if (open === "true") {
                items
                    .find(
                        (one) =>
                            one !== item &&
                            item.contains(one) &&
                            one.matches(enabledItem),
                    )
                    ?.focus();
            }
        } else if (key === (rightToLeft ? "ArrowRight" : "ArrowLeft")) {
            if (open === "true")
                setExpanded(toggleItem({ array: expanded, item: id }));
            else {
                item.parentElement?.closest<HTMLElement>(enabledItem)?.focus();
            }
        } else {
            const typed = indexOfTyping({
                event,
                // No letter goes to a disabled item.
                labels: items.map((one) =>
                    one.ariaDisabled === "true"
                        ? ""
                        : // The row may have an icon and a status with words too.
                          (
                              one.querySelector("[data-slot=tree-item-label]") as HTMLElement
                          ).textContent,
                ),
                current: items.indexOf(item),
            });
            if (typed === undefined) return;

            items[typed]?.focus();
        }
        event.preventDefault();
    };

    return (
        <ul
            data-slot="tree-view"
            {...props}
            role="tree"
            aria-label={label}
            aria-multiselectable={multiple || undefined}
            aria-disabled={disabled || undefined}
            className={cn(treeViewClassName(), className)}
            // The tree itself is the stop, and hands focus to an item.
            tabIndex={focused || disabled ? -1 : 0}
            onFocus={(event) => {
                onFocus?.(event);
                const tree = event.currentTarget;
                if (event.target !== tree) {
                    setFocused(tree);
                    // It may be a control inside the row of an item.
                    setCurrent(
                        event.target.closest<HTMLElement>("[data-slot=tree-item]")
                            ?.dataset.value,
                    );
                    return;
                }
                const items = itemsOf(tree).filter((item) =>
                    item.matches(enabledItem),
                );
                const last =
                    items.find((item) => item.dataset.value === current) ??
                    items.find((item) => item.ariaSelected === "true") ??
                    items[0];
                last?.focus();
            }}
            onBlur={(event) => {
                onBlur?.(event);
                setFocused(null);
            }}
            onKeyDown={(event) => {
                onKeyDownProp?.(event);
                onKeyDown(event);
            }}
        >
            <TreeContext
                value={{
                    value,
                    expanded,
                    disabled,
                    choose(item) {
                        setValue(
                            multiple
                                ? toggleItem({ array: value, item })
                                : [item],
                        );
                    },
                    toggle(item) {
                        setExpanded(toggleItem({ array: expanded, item }));
                    },
                }}
            >
                {children}
            </TreeContext>
        </ul>
    );
}

/** The element with the arrow, the icon and the label of an item. */
function rowOf(item: HTMLElement): HTMLElement {
    return item.querySelector("[data-slot=tree-item-trigger]") as HTMLElement;
}
