/**
 * The Parts of the styled DropdownMenu: a button and the list of actions it
 * opens. What stands between the items is in `menu-items.tsx`.
 */

import {
    createContext,
    useContext,
    useId,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import type { LayerPositionType } from "linen-ui";
import {
    dropdownMenuProps,
    type MenuEffectType,
} from "../core/dropdown-menu-definition.js";
import { Slot, useValue } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import { MenuLayer } from "./menu-layer.js";

/** The Props of a `DropdownMenu`. */
export type DropdownMenuPropsType = {
    /** Whether the menu is open. Giving it controls the DropdownMenu. */
    readonly open?: boolean | undefined;
    /**
     * Whether the menu starts open.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /** A `DropdownMenuTrigger` and a `DropdownMenuContent`. */
    readonly children?: ReactNode;
};

/** The Props of `DropdownMenuTrigger`: those of a Button. */
export type DropdownMenuTriggerPropsType = ButtonPropsType;

/**
 * The Props of `DropdownMenuContent`, and every other one of a `div` except
 * `id`, `role` and `popover`. Its children are the items, such as
 * `DropdownMenuItem`.
 */
export type DropdownMenuContentPropsType = Omit<LayerPositionType, "align"> &
    Omit<ComponentPropsWithRef<"div">, "id" | "role" | "popover"> & {
        /**
         * Which edges of the trigger and the menu line up: the starts, the centers
         * or the ends. In a page that reads right to left, the start of a menu
         * above or below is its right.
         * @defaultValue `"start"`
         */
        readonly align?: LayerPositionType["align"];
        /**
         * What the menu does on top of growing out of the press. `stagger`
         * lets the items come in one after another.
         */
        readonly effects?: readonly MenuEffectType[] | undefined;
    };

/** What a DropdownMenu shares with its Parts. */
type DropdownMenuSharedType = {
    /** Whether the menu is open. */
    readonly open: boolean;
    /** Asks to open or close the menu. */
    readonly setOpen: (open: boolean) => void;
    /** The button, or `null` before it is drawn. */
    readonly trigger: HTMLElement | null;
    /** Keeps the button. */
    readonly setTrigger: (node: HTMLElement | null) => void;
    /** The id of the menu; that of its button ends in `-trigger`. */
    readonly id: string;
};

const DropdownMenuContext = createContext<DropdownMenuSharedType | null>(null);

/**
 * Gives what the DropdownMenu around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `DropdownMenu`.
 */
function useDropdownMenu(part: string): DropdownMenuSharedType {
    const menu = useContext(DropdownMenuContext);
    if (menu === null) {
        throw new Error(`${part} must be inside a DropdownMenu.`);
    }

    return menu;
}

/**
 * Holds a button and the list of actions it opens. It draws no element of its
 * own.
 *
 * @example
 * <DropdownMenu>
 *     <DropdownMenuTrigger>Actions</DropdownMenuTrigger>
 *     <DropdownMenuContent>
 *         <DropdownMenuGroup>
 *             <DropdownMenuLabel>Edit</DropdownMenuLabel>
 *             <DropdownMenuItem onSelect={copy}>
 *                 Copy
 *                 <DropdownMenuShortcut>Ctrl C</DropdownMenuShortcut>
 *             </DropdownMenuItem>
 *         </DropdownMenuGroup>
 *         <DropdownMenuSub label="Share">
 *             <DropdownMenuItem onSelect={copyLink}>Copy the link</DropdownMenuItem>
 *         </DropdownMenuSub>
 *         <DropdownMenuSeparator />
 *         <DropdownMenuItem tone="danger" onSelect={remove}>
 *             Delete
 *         </DropdownMenuItem>
 *     </DropdownMenuContent>
 * </DropdownMenu>
 * @see DropdownMenuModule, the whole of it from a few Props.
 * @see ContextMenuModule, the same menu on a right click.
 */
export function DropdownMenu({
    open: openProp,
    defaultOpen = dropdownMenuProps.defaultOpen.default,
    onOpenChange,
    children,
}: DropdownMenuPropsType): ReactElement {
    const [open, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    const [trigger, setTrigger] = useState<HTMLElement | null>(null);
    const id = useId();

    return (
        <DropdownMenuContext value={{ open, setOpen, trigger, setTrigger, id }}>
            {children}
        </DropdownMenuContext>
    );
}

/**
 * Renders the Button that opens and closes the menu, and names it. Its own
 * `onClick` runs after that. The arrow down opens it too, unless your `onKeyDown`,
 * which runs first, prevents the default.
 *
 * @throws {Error} When it is not inside a `DropdownMenu`.
 * @example
 * <DropdownMenuTrigger variant="outline">Actions</DropdownMenuTrigger>
 * @see {@link DropdownMenuContent}
 */
export function DropdownMenuTrigger(
    props: DropdownMenuTriggerPropsType,
): ReactElement {
    const { open, setOpen, setTrigger, id } = useDropdownMenu("DropdownMenuTrigger");

    return (
        // Joins the ref of the caller with the one the menu is placed by.
        <Slot ref={setTrigger}>
            <Button
                data-slot="dropdown-menu-trigger"
                {...props}
                id={props.id ?? `${id}-trigger`}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-controls={open ? id : undefined}
                onKeyDown={(event) => {
                    props.onKeyDown?.(event);
                    if (props.disabled || event.defaultPrevented) return;
                    if (event.key !== "ArrowDown") return;
                    if (event.ctrlKey || event.metaKey) return;

                    event.preventDefault();
                    setOpen(true);
                }}
                onClick={(event) => {
                    setOpen(!open);

                    return props.onClick?.(event);
                }}
            />
        </Slot>
    );
}

/**
 * Renders the menu beside the trigger while it is open.
 *
 * Focus goes to the first item. The arrows, Home, End and typed letters move in
 * the menu, and Escape, the Tab key and a press outside close it.
 *
 * @throws {Error} When it is not inside a `DropdownMenu`.
 * @example
 * <DropdownMenuContent align="end">
 *     <DropdownMenuItem>Copy</DropdownMenuItem>
 * </DropdownMenuContent>
 * @see DropdownMenuItem, one action.
 */
export function DropdownMenuContent({
    align = "start",
    "aria-label": label,
    "aria-labelledby": labelledBy,
    ...props
}: DropdownMenuContentPropsType): ReactElement {
    const { open, setOpen, trigger, id } = useDropdownMenu("DropdownMenuContent");
    /** Closes the menu. */
    const close = (): void => {
        setOpen(false);
    };

    return (
        <MenuLayer
            {...props}
            align={align}
            id={id}
            label={label}
            aria-labelledby={
                labelledBy ?? (label === undefined ? trigger?.id : undefined)
            }
            open={open}
            anchor={trigger}
            onClose={close}
            onChoose={close}
        />
    );
}
