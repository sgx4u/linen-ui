import { act, createElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test } from "vitest";
import { usePointerFocus } from "../use-pointer-focus.js";

Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

/** A component that only calls the hook. */
function Watcher(): null {
    usePointerFocus();

    return null;
}

test("the page has the mark of the pointer while the component is mounted", () => {
    const root = createRoot(document.createElement("div"));
    /** Presses the pointer and tells whether the page has the mark. */
    const isMarked = (): boolean => {
        document.body.dispatchEvent(new PointerEvent("pointerdown"));

        return document.documentElement.hasAttribute("data-pointer-input");
    };
    expect(isMarked()).toBe(false);

    act(() => root.render(createElement(Watcher)));
    expect(isMarked()).toBe(true);

    act(() => root.unmount());
    expect(isMarked()).toBe(false);
});
