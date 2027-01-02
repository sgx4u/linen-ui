/**
 * The styled KeyboardShortcut. Markup, classes and the wiring of
 * the Shortcut Behavior.
 */

import {
    Fragment,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useSyncExternalStore,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    bindShortcut,
    shortcutAriaKeys,
    shortcutKeyLabels,
    shortcutPlatform,
    type ShortcutPlatformType,
} from "../core/shortcut.js";
import {
    keyboardShortcutClassName,
    keyboardShortcutProps,
    type KeyboardShortcutSizeType,
    type KeyboardShortcutVariantType,
} from "../core/keyboard-shortcut-definition.js";

/** The Props of a KeyboardShortcut: its own, and every one of a `span`. */
export type KeyboardShortcutPropsType = Omit<
    ComponentPropsWithRef<"span">,
    "children" | "hidden"
> & {
    /**
     * Modifiers and one key, such as `mod+k`. `mod` is Command on Apple
     * platforms and Control elsewhere.
     */
    readonly keys: string;
    /**
     * Runs while focus is in a field too, and on a key such as Space or an
     * arrow that the control with focus acts on, unless it prevented the key.
     * @defaultValue `false`
     */
    readonly allowInFields?: boolean;
    /**
     * The look: `plain` is words alone, and `filled` has a small box around each
     * key, with no `+` between them.
     * @defaultValue `"plain"`
     */
    readonly variant?: KeyboardShortcutVariantType;
    /**
     * The size of the keys: `sm`, `md` or `lg`.
     * @defaultValue `"md"`
     */
    readonly size?: KeyboardShortcutSizeType;
    /**
     * Listens and shows nothing.
     * @defaultValue `false`
     */
    readonly hidden?: boolean;
    /** Runs in place of a press of the control around the keys. */
    readonly onTrigger?: () => void;
};

/**
 * Subscribes to nothing, because the platform does not change while the page
 * is open.
 */
function neverChanges(): () => void {
    return () => undefined;
}

/**
 * Gives the platform of the device, and `other` on the server and in its
 * hydration.
 *
 * @example
 * shortcutAriaKeys("mod+k", useShortcutPlatform());
 * @see {@link KeyboardShortcut}
 */
export function useShortcutPlatform(): ShortcutPlatformType {
    return useSyncExternalStore(neverChanges, shortcutPlatform, () => "other");
}

/** Gives the button or the link around the keys, or `null`. */
function controlAround(place: HTMLElement): HTMLElement | null {
    return place.closest<HTMLElement>("button, a[href], [role='button']");
}

/**
 * Renders the keys of a shortcut and runs it while it is on the page. They read as
 * one label: `Ctrl+K`, or `⌘K` on an Apple device.
 *
 * The shortcut clicks the button or link around the keys, or calls
 * `onTrigger` when that is given; with neither the page keeps the key. A control
 * behind an open modal layer is not clicked, as it cannot be with the mouse,
 * and inside a closed Dialog nothing runs; the page then keeps the key. Each key
 * is a `kbd`, and a screen reader skips them all: it hears them from the
 * `aria-keyshortcuts` that the button or link gets, unless it has its own. The server render, and its
 * hydration, show the keys of `other` platforms, and an Apple device then shows
 * its own.
 *
 * @throws {Error} When `keys` is not modifiers and one key.
 * @example
 * <button type="button" onClick={() => search()}>
 *     Search <KeyboardShortcut keys="mod+k" />
 * </button>
 */
export function KeyboardShortcut({
    keys,
    allowInFields = false,
    variant = keyboardShortcutProps.variant.default,
    size = keyboardShortcutProps.size.default,
    hidden = false,
    onTrigger,
    ref,
    className,
    ...props
}: KeyboardShortcutPropsType): ReactElement {
    const element = useRef<HTMLSpanElement>(null);
    useImperativeHandle(ref, () => element.current as HTMLSpanElement, []);
    const platform = useShortcutPlatform();
    // Read through a ref, so a new inline callback does not listen again.
    const latest = useRef(onTrigger);
    useLayoutEffect(() => {
        latest.current = onTrigger;
    });

    useLayoutEffect(
        () =>
            bindShortcut({
                keys,
                allowInFields,
                // A closed Dialog keeps its content on the page, unseen, and a
                // control behind an open modal layer is inert.
                isEnabled() {
                    const place = element.current as HTMLElement;
                    if (latest.current !== undefined) {
                        return place.closest("dialog:not([open])") === null;
                    }

                    return (
                        controlAround(place) !== null &&
                        place.closest("[inert], dialog:not([open])") === null
                    );
                },
                onShortcut() {
                    if (latest.current !== undefined) latest.current();
                    else controlAround(element.current as HTMLElement)?.click();
                },
            }),
        [keys, allowInFields],
    );
    useLayoutEffect(() => {
        const control = controlAround(element.current as HTMLElement);
        if (control === null || control.ariaKeyShortcuts !== null) return;

        control.setAttribute(
            "aria-keyshortcuts",
            shortcutAriaKeys(keys, platform),
        );

        return () => {
            control.removeAttribute("aria-keyshortcuts");
        };
    }, [keys, platform]);

    return (
        <span
            {...props}
            data-slot="keyboard-shortcut"
            ref={element}
            aria-hidden="true"
            // Key names are read left to right in every language.
            dir="ltr"
            hidden={hidden}
            className={
                hidden
                    ? className
                    : cn(
                          keyboardShortcutClassName({ variant, size }),
                          className,
                      )
            }
        >
            {shortcutKeyLabels(keys, platform).map((key, index) => (
                // By place, because `mod+ctrl+k` shows Ctrl twice off Apple.
                <Fragment key={index}>
                    {index > 0 &&
                        platform === "other" &&
                        variant === "plain" &&
                        "+"}
                    <kbd data-slot="keyboard-shortcut-key">{key}</kbd>
                </Fragment>
            ))}
        </span>
    );
}
