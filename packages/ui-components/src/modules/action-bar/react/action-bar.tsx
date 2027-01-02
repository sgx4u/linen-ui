/** The Action Bar: a floating Toolbar for what is selected. */

import {
    createContext,
    useContext,
    useEffect,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { X } from "lucide-react";
import { cn, isComposingKey } from "linen-ui";
import { isDrawn } from "linen-ui/react";
import {
    Button,
    type ButtonPropsType,
} from "../../../elements/button/react/button.js";
import type {
    GhostButtonType,
    IconOrWordsButtonType,
} from "../../../elements/button/react/button-defaults.js";
import { nameFor } from "../../../elements/button/react/name-for.js";
import { Portal } from "../../../elements/portal/react/portal.js";
import {
    Toolbar,
    type ToolbarPropsType,
} from "../../../elements/toolbar/react/toolbar.js";
import {
    actionBarClassName,
    actionBarPartClassName,
    actionBarProps,
    type ActionBarSideType,
} from "../core/action-bar-definition.js";

/** The Props of an `ActionBar`, and every other one of its `Toolbar`. */
export type ActionBarPropsType = Omit<
    ToolbarPropsType,
    "orientation" | "variant"
> & {
    /**
     * The look, one of those of a Toolbar.
     * @defaultValue `"floating"`
     */
    readonly variant?: ToolbarPropsType["variant"];
    /**
     * Whether the bar shows, such as while something is selected.
     * @defaultValue `true`
     */
    readonly open?: boolean | undefined;
    /** Runs with `false` on Escape and on a press of `ActionBarClose`. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * The edge of the window it is at: `bottom` or `top`.
     * @defaultValue `"bottom"`
     */
    readonly side?: ActionBarSideType | undefined;
    /**
     * Whether it is drawn where it is written, in place of the end of the body,
     * as inside a box with a `transform`, which then holds the bar.
     * @defaultValue `false`
     */
    readonly inline?: boolean | undefined;
};

/** The Props of an `ActionBarCount`: those of a `span`. */
export type ActionBarCountPropsType = ComponentPropsWithRef<"span">;

/** The Props of an `ActionBarClose`: those of a Button. */
export type ActionBarClosePropsType = Omit<
    ButtonPropsType,
    "variant" | "size"
> &
    GhostButtonType &
    IconOrWordsButtonType;

/** What an ActionBar shares with its Parts. */
type ActionBarSharedType = {
    /** Closes the bar. */
    readonly close: () => void;
    /** Says a text to a screen reader. */
    readonly say: (words: string) => void;
};

const ActionBarContext = createContext<ActionBarSharedType | null>(null);

/**
 * Gives what the ActionBar around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `ActionBar`.
 */
function useActionBar(part: string): ActionBarSharedType {
    const bar = useContext(ActionBarContext);
    if (bar === null) throw new Error(`${part} must be inside an ActionBar.`);

    return bar;
}

/**
 * What opens over the page and closes on Escape by itself, and what opened it. A
 * listbox and the combobox of one are none: those of a Select are for a popover,
 * and a SelectionArea and a Command are parts of the page.
 */
const layers = "dialog, [popover], [role=dialog], [role=menu], [aria-haspopup][aria-expanded=true]";

/**
 * Tells whether Escape on an element is for a layer: it is in one, or it opened
 * one. What opens in place, such as a branch of a tree, is none.
 */
function isOfLayer(element: Element): boolean {
    if (element.closest(layers) !== null) return true;

    // The button of an ActionDial and the field of an AutoComplete have no
    // `aria-haspopup`, and the list of the second is inside its popover.
    const opened = element
        .closest("[aria-expanded=true]")
        ?.getAttribute("aria-controls");

    return document.getElementById(opened ?? "")?.closest("[popover]") != null;
}

/**
 * Renders a floating Toolbar at the bottom of the window that slides in while
 * `open`, such as for the rows that are checked.
 *
 * It does not block the page or take focus as it opens. Escape closes it, unless
 * a menu or another layer uses that key. When it closes while focus is inside,
 * focus goes back to where it came from.
 *
 * @example
 * <ActionBar label="Selected files" open={count > 0} onOpenChange={clear}>
 *     <ActionBarCount>{count} selected</ActionBarCount>
 *     <Button variant="ghost" size="sm">Move</Button>
 *     <ActionBarClose />
 * </ActionBar>
 * @see {@link Toolbar}
 */
export function ActionBar({
    open = true,
    onOpenChange,
    side = actionBarProps.side.default,
    inline = false,
    onFocus,
    children,
    ...props
}: ActionBarPropsType): ReactElement {
    const [box, setBox] = useState<HTMLElement | null>(null);
    const [words, setWords] = useState("");
    const from = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (!open) return undefined;

        /** Closes the bar on an Escape that nothing else used. */
        const onKey = (event: KeyboardEvent): void => {
            if (event.key !== "Escape" || event.defaultPrevented) return;
            if (isComposingKey(event)) return;
            const { target } = event;
            if (target instanceof Element && isOfLayer(target)) return;

            onOpenChange?.(false);
        };
        document.addEventListener("keydown", onKey);

        return () => {
            document.removeEventListener("keydown", onKey);
        };
    }, [open, onOpenChange]);

    useLayoutEffect(() => {
        if (!open && box?.contains(document.activeElement)) {
            from.current?.focus({ preventScroll: true });
        }
    }, [open, box]);

    const content = (
        <ActionBarContext
            value={{
                close() {
                    onOpenChange?.(false);
                },
                say: setWords,
            }}
        >
            {/* Here all the time, so a screen reader hears its first words. */}
            <span role="status" className="sr-only">
                {open ? words : ""}
            </span>
            <div
                ref={setBox}
                data-slot="action-bar"
                data-state={open ? "open" : "closed"}
                inert={!open}
                className={actionBarClassName(side)}
            >
                <Toolbar
                    variant="floating"
                    {...props}
                    onFocus={(event) => {
                        onFocus?.(event);
                        const before = event.relatedTarget;
                        if (before && !event.currentTarget.contains(before)) {
                            from.current = before as HTMLElement;
                        }
                    }}
                >
                    {children}
                </Toolbar>
            </div>
        </ActionBarContext>
    );

    return inline ? content : <Portal>{content}</Portal>;
}

/**
 * Renders the words that say how much is selected. A screen reader hears them
 * each time they change.
 *
 * @throws {Error} When it is not inside an `ActionBar`.
 * @example
 * <ActionBarCount>3 selected</ActionBarCount>
 * @see {@link ActionBar}
 */
export function ActionBarCount({
    className,
    ref,
    ...props
}: ActionBarCountPropsType): ReactElement {
    const { say } = useActionBar("ActionBarCount");
    const node = useRef<HTMLSpanElement>(null);
    useImperativeHandle(ref, () => node.current as HTMLSpanElement, []);

    // The number can be a component of the app, which changes by itself.
    useLayoutEffect(() => {
        const words = node.current as HTMLSpanElement;
        /** Tells the words of now. */
        const tell = (): void => {
            say(words.textContent);
        };
        tell();
        const changes = new MutationObserver(tell);
        changes.observe(words, {
            subtree: true,
            childList: true,
            characterData: true,
        });

        return () => {
            changes.disconnect();
        };
    }, [say]);

    return (
        <span
            data-slot="action-bar-count"
            {...props}
            ref={node}
            className={cn(actionBarPartClassName("count"), className)}
        />
    );
}

/**
 * Renders a Button that closes the bar. With nothing to show, as with children that
 * draw nothing, it is an X. Words of its own name it, and an icon alone is named
 * Clear selection. Its own `onClick` runs before that.
 *
 * @throws {Error} When it is not inside an `ActionBar`.
 * @example
 * <ActionBarClose />
 * @see {@link ActionBar}
 */
export function ActionBarClose({
    children,
    label,
    "aria-label": ariaLabel,
    variant = "ghost",
    size,
    onClick,
    ...props
}: ActionBarClosePropsType): ReactElement {
    const { close } = useActionBar("ActionBarClose");
    const words = isDrawn(children) ? children : label;
    const isCross = !isDrawn(words);

    return (
        <Button
            data-slot="action-bar-close"
            {...props}
            aria-label={ariaLabel ?? nameFor(words, "Clear selection", label)}
            variant={variant}
            size={size ?? (isCross ? "icon-sm" : "sm")}
            onClick={(event) => {
                const result = onClick?.(event);
                close();

                return result;
            }}
        >
            {isCross ? <X aria-hidden="true" /> : words}
        </Button>
    );
}
