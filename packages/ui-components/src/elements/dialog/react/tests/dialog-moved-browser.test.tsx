import { expect, test, vi } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Dialog } from "../dialog.js";
import { DialogContent, DialogTitle } from "../dialog-parts.js";

/** Rows in this order, the one named `open` with an open Dialog in it. */
function list(
    names: readonly string[],
    props: {
        readonly modal?: boolean;
        readonly onOpenChange?: () => void;
    } = {},
) {
    return (
        <ul>
            {names.map((name) => (
                <li key={name}>
                    {name === "open" && (
                        <Dialog open {...props}>
                            <DialogContent>
                                <DialogTitle>Rename</DialogTitle>
                                <input aria-label="First" />
                                <input aria-label="Second" />
                            </DialogContent>
                        </Dialog>
                    )}
                </li>
            ))}
        </ul>
    );
}

test("a modal Dialog whose row moves in its list stays over the page, and keeps the focus", async () => {
    const onOpenChange = vi.fn();
    const { host, redraw } = mount(list(["open", "b", "c"], { onOpenChange }));
    const layer = host.querySelector("dialog") as HTMLDialogElement;
    const field = host.querySelector("[aria-label=Second]") as HTMLElement;
    expect(layer.matches(":modal")).toBe(true);
    field.focus();

    redraw(list(["b", "c", "open"], { onOpenChange }));

    await expect.poll(() => layer.matches(":modal")).toBe(true);
    expect(document.activeElement).toBe(field);
    // The browser tells of the close that came before a moment later.
    await new Promise((resolve) => setTimeout(resolve, 50));
    expect(layer.matches(":modal")).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
});

test("one that is not modal stays so when its row moves", async () => {
    const { host, redraw } = mount(list(["open", "b"], { modal: false }));
    const layer = host.querySelector("dialog") as HTMLDialogElement;

    redraw(list(["b", "open"], { modal: false }));
    await new Promise((resolve) => setTimeout(resolve, 50));

    expect(layer.open).toBe(true);
    expect(layer.matches(":modal")).toBe(false);
});
