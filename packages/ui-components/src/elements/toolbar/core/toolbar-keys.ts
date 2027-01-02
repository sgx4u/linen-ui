/** The keys of a Toolbar, on the elements that are in it. */

import { indexOfKey, isComposingKey, isRtl } from "linen-ui";
import type { ToolbarOrientationType } from "./toolbar-definition.js";

const controls = "button, [href], input, select, textarea, [tabindex], [contenteditable=true]";

// What opens from a control has keys of its own.
const layers = "[popover], dialog, [role=menu], [role=listbox], [role=dialog]";

// A control that has its list open.
const openList = "[role=combobox][aria-expanded=true]";

// Fields whose arrows move a caret or change the value.
const fields = "input:not([type=checkbox], [type=button], [type=submit], [type=reset], [type=file], [type=color], [type=image]), textarea, [contenteditable=true], [role=slider], [role=spinbutton]";

/** Whether a field needs every arrow, as a slider and a number field do. */
function keepsArrows(field: HTMLElement): boolean {
    return (
        field.matches(fields) &&
        typeof (field as HTMLInputElement).selectionStart !== "number"
    );
}

/** Gives the controls of a toolbar that can take focus, also an `aria-disabled` one. */
function toolbarControls(bar: HTMLElement): HTMLElement[] {
    const layerAround = bar.closest(layers);

    return [...bar.querySelectorAll<HTMLElement>(controls)].filter(
        (item) =>
            item.closest(layers) === layerAround &&
            !item.matches(":disabled, [type=hidden]") &&
            !item.closest("[aria-hidden=true], [inert]") &&
            item.checkVisibility({ visibilityProperty: true }) &&
            !keepsArrows(item),
    );
}

/**
 * Gives the controls of a toolbar that the arrow keys go to, in their order. A
 * field that needs every arrow is not one of them: the arrows could go into it
 * and not out. One that is `aria-disabled` is, while it has focus: the arrows go
 * on from it.
 */
export function toolbarItems(bar: HTMLElement): HTMLElement[] {
    return toolbarControls(bar).filter(
        (item) =>
            item.ariaDisabled !== "true" || item === document.activeElement,
    );
}

/** Whether a field needs this key for itself. */
function keepsKey(
    target: HTMLElement,
    key: string,
    orientation: ToolbarOrientationType,
): boolean {
    if (!target.matches(fields)) return false;

    const rtl = isRtl(target);
    const forward =
        orientation === "vertical"
            ? "ArrowDown"
            : rtl
              ? "ArrowLeft"
              : "ArrowRight";
    const back =
        orientation === "vertical"
            ? "ArrowUp"
            : rtl
              ? "ArrowRight"
              : "ArrowLeft";
    // Only a text caret at an end of the field lets the key go.
    const { selectionStart, selectionEnd, value } = target as HTMLInputElement;
    if (key === forward) return selectionStart !== value.length;

    return key !== back || selectionEnd !== 0;
}

/**
 * Moves focus to another control of the toolbar for an arrow key, Home or End,
 * and says whether it did.
 */
export function moveInToolbar(
    bar: HTMLElement,
    event: KeyboardEvent,
    orientation: ToolbarOrientationType,
): boolean {
    const items = toolbarItems(bar);
    const target = event.target as HTMLElement;
    const { key, shiftKey, altKey, ctrlKey, metaKey } = event;
    if (!items.includes(target)) return false;
    if (shiftKey || altKey || ctrlKey || metaKey) return false;
    // The arrows go through the words an input method offers.
    if (isComposingKey(event)) return false;
    // Such as a Select: focus stays on it, and the keys go through its list.
    if (target.matches(openList)) return false;
    if (keepsKey(target, key, orientation)) return false;

    // Not `focusByKey`, which passes over the current control when it is disabled.
    const next = indexOfKey({
        key,
        current: items.indexOf(target),
        count: items.length,
        orientation,
        rightToLeft: isRtl(target),
    });
    if (next === undefined) return false;

    event.preventDefault();
    items[next]?.focus();

    return true;
}

/**
 * Keeps one control of a toolbar in the Tab order: the one that had focus last,
 * or the first. A field that needs every arrow stays in it too, and a disabled
 * control only while it has focus. Returns how to stop.
 */
export function keepOneStop(bar: HTMLElement): () => void {
    // A control with `autoFocus` has it before anything here listens.
    let last = document.activeElement as HTMLElement;

    /** Gives every control but one a `tabindex` of -1. */
    const update = (): void => {
        const items = toolbarItems(bar);
        const stop = items.includes(last) ? last : items[0];
        for (const item of toolbarControls(bar)) {
            const index = item === stop ? 0 : -1;
            if (item.tabIndex !== index) item.tabIndex = index;
        }
    };
    /** Makes the control that takes focus the stop. */
    const onFocus = (event: FocusEvent): void => {
        const target = event.target as HTMLElement;
        if (toolbarItems(bar).includes(target)) last = target;
        update();
    };
    const changes = new MutationObserver(update);
    changes.observe(bar, {
        subtree: true,
        childList: true,
        attributeFilter: [
            "tabindex",
            "disabled",
            "aria-disabled",
            "hidden",
            "class",
        ],
    });
    // The CSS of a narrower page can hide a control, and a closed panel all of them.
    const sizes = new ResizeObserver(update);
    sizes.observe(bar);
    bar.addEventListener("focusin", onFocus);
    bar.addEventListener("focusout", update);
    update();

    return () => {
        changes.disconnect();
        sizes.disconnect();
        bar.removeEventListener("focusin", onFocus);
        bar.removeEventListener("focusout", update);
    };
}
