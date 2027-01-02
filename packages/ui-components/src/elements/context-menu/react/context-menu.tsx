/**
 * The Parts of the styled ContextMenu: an area, and the menu a right click opens
 * on it. The items are those of a DropdownMenu.
 */

import {
    createContext,
    useContext,
    useEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type SyntheticEvent,
} from "react";
import { cn } from "linen-ui";
import {
    contextMenuClassName,
    contextMenuPointClassName,
} from "../core/context-menu-definition.js";
import { askOnLongPress } from "../core/long-press.js";
import type { MenuEffectType } from "../../dropdown-menu/core/dropdown-menu-definition.js";
import { MenuLayer } from "../../dropdown-menu/react/menu-layer.js";

/** The Props of a `ContextMenu`. */
export type ContextMenuPropsType = {
    /** A `ContextMenuTrigger` and a `ContextMenuContent`. */
    readonly children?: ReactNode;
};

/** The Props of a `ContextMenuTrigger`: those of a `div`. */
export type ContextMenuTriggerPropsType = ComponentPropsWithRef<"div">;

/**
 * The Props of a `ContextMenuContent`, and every other one of a `div` except
 * `id`, `role` and `popover`. Its children are the items, such as
 * `DropdownMenuItem`.
 */
export type ContextMenuContentPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "id" | "role" | "popover" | "aria-label"
> & {
    /** The accessible name of the menu. */
    readonly "aria-label": string;
    /**
     * What the menu does on top of growing out of the press. `stagger` lets
     * the items come in one after another.
     */
    readonly effects?: readonly MenuEffectType[] | undefined;
};

/** A place in the window, in pixels. */
type PointType = {
    /** From the left edge. */
    readonly left: number;
    /** From the top edge. */
    readonly top: number;
};

/** What a ContextMenu shares with its Parts. */
type ContextMenuSharedType = {
    /** Whether the menu is open. */
    readonly open: boolean;
    /** Where it was asked for. */
    readonly point: PointType;
    /** Opens the menu at a place. */
    readonly openAt: (point: PointType) => void;
    /** Closes the menu. */
    readonly close: () => void;
};

const ContextMenuContext = createContext<ContextMenuSharedType | null>(null);

/**
 * Gives what the ContextMenu around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `ContextMenu`.
 */
function useContextMenu(part: string): ContextMenuSharedType {
    const menu = useContext(ContextMenuContext);
    if (menu === null) {
        throw new Error(`${part} must be inside a ContextMenu.`);
    }

    return menu;
}

/**
 * Holds an area and the menu a right click opens on it. It draws no element of
 * its own.
 *
 * @example
 * <ContextMenu>
 *     <ContextMenuTrigger>report.pdf</ContextMenuTrigger>
 *     <ContextMenuContent aria-label="File">
 *         <DropdownMenuItem onSelect={rename}>Rename</DropdownMenuItem>
 *     </ContextMenuContent>
 * </ContextMenu>
 * @see ContextMenuModule, the whole of it from a few Props.
 * @see DropdownMenu, the same menu on a button.
 */
export function ContextMenu({ children }: ContextMenuPropsType): ReactElement {
    const [open, setOpen] = useState(false);
    const [point, setPoint] = useState<PointType>({ left: 0, top: 0 });

    return (
        <ContextMenuContext
            value={{
                open,
                point,
                openAt(next) {
                    setPoint(next);
                    setOpen(true);
                },
                close() {
                    setOpen(false);
                },
            }}
        >
            {children}
        </ContextMenuContext>
    );
}

/**
 * Whether an event comes from a layer that is written inside the area, such as an
 * open DropdownMenu or a Dialog. It lies over the page, and is no part of the area.
 */
function isInLayer(event: SyntheticEvent<HTMLElement>): boolean {
    const area = event.currentTarget;
    const target = event.target as Element;
    const layer = target.closest("[popover], dialog");

    // A Portal has the layer outside the area.
    return !area.contains(target) || area.contains(layer);
}

/**
 * Renders the area the menu is for. A right click opens it, and a finger that
 * rests on the area for half a second. The Menu key and Shift+F10 open it too,
 * while focus is on a control in the area. An area that holds none needs a
 * `tabIndex` of 0, or the keyboard cannot reach its menu. Your `onContextMenu` runs
 * first, for a finger too, and its `preventDefault` keeps the menu closed. A layer
 * that is open inside the area, such as a DropdownMenu, does not open it.
 *
 * @throws {Error} When it is not inside a `ContextMenu`.
 * @example
 * <ContextMenuTrigger className="p-4" tabIndex={0}>
 *     report.pdf
 * </ContextMenuTrigger>
 * @see {@link ContextMenuContent}
 */
export function ContextMenuTrigger({
    onContextMenu,
    onPointerDown,
    className,
    ...props
}: ContextMenuTriggerPropsType): ReactElement {
    const { open, openAt } = useContextMenu("ContextMenuTrigger");
    const stopWaiting = useRef<() => void>(undefined);
    useEffect(
        () => () => {
            stopWaiting.current?.();
        },
        [],
    );

    return (
        <div
            data-slot="context-menu-trigger"
            data-state={open ? "open" : "closed"}
            {...props}
            className={cn(contextMenuClassName(), className)}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                if (event.defaultPrevented || isInLayer(event)) return;

                stopWaiting.current = askOnLongPress(event.nativeEvent);
            }}
            onContextMenu={(event) => {
                onContextMenu?.(event);
                // An area inside this one has opened its own menu, or the
                // caller keeps it closed.
                if (event.defaultPrevented || isInLayer(event)) return;

                event.preventDefault();
                openAt({ left: event.clientX, top: event.clientY });
            }}
        />
    );
}

/**
 * Renders the menu at the place of the right click while it is open.
 *
 * @throws {Error} When it is not inside a `ContextMenu`.
 * @example
 * <ContextMenuContent aria-label="File">
 *     <DropdownMenuItem>Rename</DropdownMenuItem>
 * </ContextMenuContent>
 * @see {@link ContextMenu}
 */
export function ContextMenuContent({
    "aria-label": label,
    ...props
}: ContextMenuContentPropsType): ReactElement {
    const { open, point, close } = useContextMenu("ContextMenuContent");
    const [anchor, setAnchor] = useState<HTMLElement | null>(null);
    // The same function each time, so React does not attach it again.
    const [keepPoint] = useState(() => (node: HTMLElement) => {
        const show = (): void => {
            if (node.isConnected && !node.matches(":popover-open")) {
                node.showPopover();
            }
        };
        setAnchor(node);
        show();
        // The browser hides the point when its area moves in a list. The menu is
        // shown again in the same way and placed beside the point. Its observer
        // is made after this one, so it runs after it.
        const moves = new MutationObserver(show);
        moves.observe(document, { childList: true, subtree: true });

        return () => {
            moves.disconnect();
            setAnchor(null);
        };
    });

    return (
        <>
            {open && (
                <span
                    data-slot="context-menu-point"
                    // Above the page, so an element around it that is moved or
                    // scaled does not move it too.
                    popover="manual"
                    ref={keepPoint}
                    className={contextMenuPointClassName()}
                    // The browser gives an element above the page a box of its own.
                    style={{ margin: 0, border: 0, padding: 0, ...point }}
                />
            )}
            <MenuLayer
                {...props}
                // A right click at another place opens it there.
                key={`${String(point.left)} ${String(point.top)}`}
                label={label}
                open={open}
                anchor={anchor}
                opener={null}
                align="start"
                gap={0}
                onClose={close}
                onChoose={close}
            />
        </>
    );
}
