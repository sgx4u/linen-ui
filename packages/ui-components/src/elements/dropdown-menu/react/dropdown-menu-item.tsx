/**
 * The styled DropdownMenuItem: one action or link of a menu.
 */

import {
    cloneElement,
    isValidElement,
    type AnchorHTMLAttributes,
    type MouseEvent,
    type ReactElement,
    type ReactNode,
    type Ref,
} from "react";
import { cn } from "linen-ui";
import {
    menuItemClassName,
    dropdownMenuItemProps,
    type MenuItemSizeType,
    type MenuItemToneType,
} from "../core/dropdown-menu-item-definition.js";
import { fromServer, isDrawn, safeUrl, Slot } from "linen-ui/react";
import { useMenu } from "./menu-layer.js";
import { DropdownMenuShortcut } from "./menu-items.js";

/**
 * The Props of a `DropdownMenuItem`, and every other one of an `a`, which a
 * `button` item takes too.
 */
export type DropdownMenuItemPropsType = Omit<
    AnchorHTMLAttributes<HTMLElement>,
    "href" | "onSelect" | "role" | "tabIndex" | "type"
> & {
    /** Receives the element that is drawn. */
    readonly ref?: Ref<HTMLElement> | undefined;
    /** Runs when the item is chosen. */
    readonly onSelect?: (() => void) | undefined;
    /** Where the item goes, which makes it a link. */
    readonly href?: string | undefined;
    /**
     * Makes its single child element the item, such as the link of a router. A
     * Component has to put the props and the `ref` it is given on the element it
     * draws. While `disabled`, a plain item shows the words of the child.
     * @defaultValue `false`
     */
    readonly asChild?: boolean | undefined;
    /**
     * The color of the words: `plain`, `primary`, `secondary`, `success`,
     * `warn`, `muted`, or `danger` for one that destroys something.
     * @defaultValue `"plain"`
     */
    readonly tone?: MenuItemToneType | undefined;
    /**
     * The height and the size of the words: `sm`, `md` or `lg`.
     * @defaultValue `"md"`
     */
    readonly size?: MenuItemSizeType | undefined;
    /**
     * Whether the menu stays open after the item is chosen.
     * @defaultValue `false`
     */
    readonly keepOpen?: boolean | undefined;
    /**
     * Whether the item cannot be chosen.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** What stands at the end, such as the keys of the action. */
    readonly hint?: ReactNode;
    /** What the item shows, when it has no children. */
    readonly label?: string | undefined;
    /** What the item shows, and its accessible name. */
    readonly children?: ReactNode;
};

/**
 * Renders one action of a menu. Choosing it closes the menu, unless `keepOpen`
 * is set. Your `onClick` runs first, and its `preventDefault` stops the choice.
 *
 * @throws {Error} When it is not inside a menu.
 * @example
 * <DropdownMenuItem tone="danger" onSelect={remove}>
 *     Delete
 * </DropdownMenuItem>
 * @example
 * <DropdownMenuItem asChild>
 *     <RouterLink to="/settings">Settings</RouterLink>
 * </DropdownMenuItem>
 * @see DropdownMenuContent, the menu around it.
 */
export function DropdownMenuItem({
    onSelect,
    href,
    asChild = false,
    tone = dropdownMenuItemProps.tone.default,
    size = dropdownMenuItemProps.size.default,
    keepOpen = false,
    disabled = false,
    hint,
    label,
    children = label,
    className,
    onClick,
    ref,
    ...rest
}: DropdownMenuItemPropsType): ReactElement {
    const { close } = useMenu("DropdownMenuItem");
    const sent = fromServer(children);
    const child =
        asChild && isValidElement<{ readonly children?: ReactNode }>(sent)
            ? sent
            : undefined;
    const props = {
        ...rest,
        // Last, because the menu finds its items by it.
        "data-slot": "dropdown-menu-item",
        role: "menuitem",
        tabIndex: -1,
        className: cn(menuItemClassName({ tone, size }), className),
        /** Closes first, so what the action focuses keeps the focus. */
        onClick(event: MouseEvent<HTMLElement>) {
            // The link of a router has prevented it before this runs.
            const prevented = event.defaultPrevented;
            onClick?.(event);
            if (!prevented && event.defaultPrevented) return;

            if (!keepOpen) close();
            onSelect?.();
        },
    };
    const content = (
        <>
            {child === undefined ? children : child.props.children}
            {isDrawn(hint) && (
                <DropdownMenuShortcut>{hint}</DropdownMenuShortcut>
            )}
        </>
    );

    if (child !== undefined && !disabled) {
        return (
            <Slot {...props} ref={ref} href={safeUrl(href, "href")}>
                {cloneElement(child, undefined, content)}
            </Slot>
        );
    }

    // The Slot gives the `ref` to the button or the link.
    return (
        <Slot ref={ref}>
            {href === undefined || disabled ? (
                <button type="button" disabled={disabled} {...props}>
                    {content}
                </button>
            ) : (
                <a href={safeUrl(href, "href")} {...props}>
                    {content}
                </a>
            )}
        </Slot>
    );
}
