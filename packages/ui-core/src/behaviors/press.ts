/**
 * Press turns a click, Enter, and Space into one activation. A touch comes
 * as the click every browser makes of a tap.
 * A native button uses click only, because the browser already turns
 * Enter and Space into a click. A link does the same for Enter, and
 * does not stop the browser from following an enabled link. A
 * non-button element turns the keys into a click itself. Disabled blocks
 * activation. Pending blocks a second press until the handler settles,
 * and a polite announcement appears after one second.
 */

import type { ChangePipelineType, OriginType } from "./change-pipeline.js";
import {
    defineBehavior,
    type BehaviorType,
    type ConnectedBindingsType,
} from "./define-behavior.js";
import { rethrowLater } from "./errors.js";
import { holdOne, type HoldType } from "./hold-one.js";

/** What Press needs to bind one Part. */
export type PressInputType = {
    /** Records the Changes of `pending`. */
    readonly pipeline: ChangePipelineType;
    /**
     * Runs on a press, with the click that made it. A key on an element that is
     * not a button or a link is made a click first. While a returned promise is
     * unsettled, further presses are blocked.
     */
    readonly onPress: (event: Event) => void | Promise<void>;
    /** The text announced when a press is still pending after one second. */
    readonly busyAnnouncement: string;
    /**
     * Blocks the press. Leave `href` off a disabled link, because the browser
     * opens it in a new tab on a middle click without a `click` event.
     *
     * @defaultValue `false`
     */
    readonly disabled?: boolean;
    /**
     * Keeps a disabled button, native or not, in the Tab order. A disabled link
     * is out of it either way.
     *
     * @defaultValue `false`
     */
    readonly focusableWhenDisabled?: boolean;
    /**
     * The kind of element Press is bound to. `"button"` is a native button and
     * `"link"` is an `a`. Left out, it is another element, on which Press
     * handles the keys itself. Should that be a button or a link after all, the
     * browser keeps the keys, and Press runs from the click it makes of them.
     */
    readonly element?: "button" | "link";
    /**
     * The Origin of the Changes.
     *
     * @defaultValue `"user"`
     */
    readonly origin?: OriginType;
};

/** How long a press is pending before it is announced. */
const busyDelayMs = 1000;

/**
 * Turns a click, a tap, Enter and Space on a Part into one press.
 *
 * On the server the result has attributes only. `stop` ends a press still
 * pending, for a Part that is unmounted: it clears the busy timer, the busy
 * announcement and `aria-busy`, and puts `pending` back to false. An `aria-busy`
 * that is `"true"` before the press, or that anything else writes while it is
 * pending, stays as it is when the press ends, so a framework may draw it too. On an
 * element that is not a button or a link, a key counts only when it is pressed
 * on the element itself, not on a text field inside it. A key that the browser
 * turns into a click on a control inside it, as Space on a checkbox, counts as
 * that click. A handler that throws is rethrown on a microtask, and a rejected
 * promise is left unhandled, so the page reports both.
 *
 * The announcement is a hidden live region placed beside the Part, not
 * inside it, so the busy text never joins the Part's accessible name.
 *
 * @example
 * const bindings = press({
 *     pipeline: createChangePipeline({ pending: false }),
 *     busyAnnouncement: "Saving",
 *     element: "button",
 *     onPress: async () => {
 *         await fetch("/save", { method: "POST" });
 *     },
 * });
 * for (const [name, value] of Object.entries(bindings.attributes)) {
 *     button.setAttribute(name, value);
 * }
 * for (const [type, listener] of Object.entries(bindings.listeners)) {
 *     button.addEventListener(type, listener);
 * }
 * @see {@link createChangePipeline} Makes the pipeline.
 */
export const press: BehaviorType<PressInputType> =
    /* @__PURE__ */ defineBehavior(
        /** Binds one Part and keeps its pending presses for `stop`. */
        (
            input: PressInputType & { readonly server: boolean },
        ): ConnectedBindingsType => {
            const settlers = new Set<() => void>();

            return {
                attributes: pressAttributes(input),
                listeners: pressListeners(input, settlers),
                /** Ends the presses that are still pending. */
                stop(): void {
                    for (const settle of [...settlers]) settle();
                },
            };
        },
    );

/**
 * Gives the role, `tabindex` and disabled attributes for the kind of
 * element.
 */
function pressAttributes(
    input: PressInputType,
): Readonly<Record<string, string>> {
    const attributes: Record<string, string> = {};
    const kind = input.element;
    if (input.disabled === true) attributes["aria-disabled"] = "true";

    if (kind === "button") {
        if (input.disabled === true && input.focusableWhenDisabled !== true) {
            attributes.disabled = "true";
        }
        return attributes;
    }

    if (kind === "link") {
        if (input.disabled === true) {
            attributes.role = "link";
            attributes.tabindex = "-1";
        }
        return attributes;
    }

    attributes.role = "button";
    attributes.tabindex =
        input.disabled === true && input.focusableWhenDisabled !== true
            ? "-1"
            : "0";

    return attributes;
}

/**
 * The elements on which a Space went down and has not lifted yet. Kept by
 * element, so a new binding in between does not lose it.
 */
const heldSpaces = new WeakSet<Element>();

/** Styles that hide the live region from sight and not from readers. */
const visuallyHidden =
    "position:absolute;width:1px;height:1px;margin:-1px;" +
    "overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap";

/**
 * Puts a live region after `element` that says `words` when the delay is over,
 * and returns what takes it away. It exists, empty, before it speaks, so a
 * screen reader already watches it when the text arrives.
 */
function announceLater(element: HTMLElement, words: string): () => void {
    const live = document.createElement("span");
    live.setAttribute("aria-live", "polite");
    live.dataset["pressBusy"] = "true";
    live.style.cssText = visuallyHidden;
    element.after(live);
    const timer = setTimeout(() => {
        live.textContent = words;
    }, busyDelayMs);

    return () => {
        clearTimeout(timer);
        live.remove();
    };
}

/** The `aria-busy` of each element with a pending press. */
const busyMarks = new WeakMap<HTMLElement, HoldType>();

/**
 * Marks `element` as busy, and returns what ends that. The mark stays when the
 * page set it too, before or meanwhile.
 */
function markBusy(element: HTMLElement): () => void {
    let isBusyOfPage = element.getAttribute("aria-busy") === "true";
    element.setAttribute("aria-busy", "true");
    const watcher = new MutationObserver(() => {
        isBusyOfPage = true;
    });
    watcher.observe(element, { attributeFilter: ["aria-busy"] });

    return () => {
        // The records are those that the watcher has not heard of yet.
        if (!isBusyOfPage && watcher.takeRecords().length === 0) {
            element.removeAttribute("aria-busy");
        }
        watcher.disconnect();
    };
}

/**
 * Makes the listeners for the kind of element, adding each pending press's
 * `settle` to `settlers`.
 */
function pressListeners(
    input: PressInputType,
    settlers: Set<() => void>,
): Readonly<Record<string, (event: Event) => void>> {
    const kind = input.element;
    const origin = input.origin ?? "user";

    /**
     * Runs one press. True when it ran; false when pending or a cancelled
     * Change blocked it.
     */
    function activate(event: Event): boolean {
        const element = event.currentTarget as HTMLElement;
        const started = input.pipeline.commit({
            name: "pending",
            value: true,
            origin,
        });
        if (started === undefined || started.cancelled) return false;

        // One element can have two bindings, as a trigger around a Button.
        const endBusy = holdOne(busyMarks, element, markBusy);
        let stopAnnouncing: (() => void) | undefined;
        /** Ends this press once, whether it settled or was stopped. */
        const settle = (): void => {
            if (!settlers.delete(settle)) return;

            stopAnnouncing?.();
            endBusy();
            input.pipeline.commit({ name: "pending", value: false, origin });
        };
        settlers.add(settle);

        let result: void | Promise<void> = undefined;
        try {
            result = input.onPress(event);
        } catch (error) {
            rethrowLater(error);
        }

        if (typeof (result as Promise<void> | undefined)?.then === "function") {
            // Only now, so `onPress` finds the page as it was, and not when it
            // stopped the binding itself.
            if (settlers.has(settle)) {
                stopAnnouncing = announceLater(element, input.busyAnnouncement);
            }
            // Not every thenable has `finally`.
            void Promise.resolve(result).finally(settle);
        } else settle();

        return true;
    }

    const listeners: Record<string, (event: Event) => void> = {
        /** Presses, unless it is disabled or the browser has the click. */
        click(event: Event): void {
            if (input.disabled === true) {
                event.preventDefault();
                return;
            }

            // A modified or non-main click on a link opens a new tab or
            // window: the browser has it, not the handler.
            if (kind === "link" && isBrowserLinkClick(event as MouseEvent)) {
                return;
            }

            // A blocked press also stops the native default, such as the
            // submit of a form button. This covers Enter and Space on a
            // native button or link, which the browser turns into a click.
            if (!activate(event)) event.preventDefault();
        },
    };

    if (kind !== undefined) return listeners;

    /** Clicks on Enter, and arms Space. */
    listeners["keydown"] = (event: Event): void => {
        const { key, repeat } = event as KeyboardEvent;
        if ((key !== "Enter" && key !== " ") || !isOwnKey(event)) return;

        // A held key is still the key of this element: it must not
        // scroll the page, though it activates nothing more.
        event.preventDefault();
        if (repeat) return;

        if (key === "Enter") {
            (event.currentTarget as HTMLElement).click();
            return;
        }

        heldSpaces.add(event.currentTarget as Element);
    };

    /**
     * Ends a Space that began here when focus leaves: its keyup belongs to
     * whatever has focus now.
     */
    listeners["blur"] = (event: Event): void => {
        heldSpaces.delete(event.currentTarget as Element);
    };

    /** Clicks when a held Space lifts. */
    listeners["keyup"] = (event: Event): void => {
        if ((event as KeyboardEvent).key !== " ") return;
        const element = event.currentTarget as HTMLElement;
        if (heldSpaces.delete(element)) element.click();
    };

    return listeners;
}

/** A click on a link that the browser opens elsewhere. */
function isBrowserLinkClick(event: MouseEvent): boolean {
    return (
        event.altKey ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.button !== 0
    );
}

/**
 * True when the key was pressed on the bound element, not a field inside it,
 * and the element is not one whose keys the browser turns into a click.
 */
function isOwnKey(event: Event): boolean {
    const element = event.currentTarget as Element;

    return (
        event.composedPath()[0] === element &&
        !element.matches("button,a[href]")
    );
}
