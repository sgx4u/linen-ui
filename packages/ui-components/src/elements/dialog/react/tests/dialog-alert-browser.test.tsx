import { act, createRef } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { Dialog, type DialogHandleType } from "../dialog.js";
import {
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from "../dialog-parts.js";

/** Opens a Dialog that asks a question. */
async function opened(modal = true) {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    mount(
        <>
            <Dialog modal={modal} onOpenChange={onOpenChange}>
                <DialogTrigger>Remove</DialogTrigger>
                <DialogContent role="alertdialog">
                    <DialogTitle>Remove the file?</DialogTitle>
                    <form method="dialog">
                        <button type="submit">Send</button>
                    </form>
                    <DialogClose>Keep</DialogClose>
                </DialogContent>
            </Dialog>
            <button type="button">Outside</button>
        </>,
    );
    await userEvent.click(page.getByRole("button", { name: "Remove" }));
    onOpenChange.mockClear();

    return {
        onOpenChange,
        layer: document.querySelector("dialog") as HTMLDialogElement,
    };
}

test("Escape and a press on the backdrop leave an alert open, and its button closes it", async () => {
    const { layer, onOpenChange } = await opened();

    await userEvent.keyboard("{Escape}");
    await userEvent.keyboard("{Escape}");
    act(() => {
        layer.dispatchEvent(
            new PointerEvent("pointerdown", {
                bubbles: true,
                cancelable: true,
                composed: true,
                isPrimary: true,
                clientX: 1,
                clientY: 1,
            }),
        );
    });
    expect(layer.open).toBe(true);
    expect(layer.contains(document.activeElement)).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();

    await userEvent.click(page.getByRole("button", { name: "Keep" }));
    expect(layer.open).toBe(false);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("a press outside leaves an alert that is not modal open", async () => {
    const { layer, onOpenChange } = await opened(false);

    await userEvent.click(page.getByRole("button", { name: "Outside" }));
    expect(layer.open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();
});

test("the back gesture of a phone shows an alert again, and a form in it closes it", async () => {
    const { layer, onOpenChange } = await opened();
    const cancel = new Event("cancel", { cancelable: true });
    layer.dispatchEvent(cancel);
    expect(cancel.defaultPrevented).toBe(true);

    // After a second one the browser closes it, whatever the page says.
    layer.dispatchEvent(new Event("cancel"));
    layer.close();
    await expect.poll(() => layer.open).toBe(true);
    expect(onOpenChange).not.toHaveBeenCalled();

    await userEvent.click(page.getByRole("button", { name: "Send" }));
    await expect.poll(() => layer.open).toBe(false);
    expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
});

test("a cancel of a field inside, as of a file field, is left alone", async () => {
    const { layer } = await opened();
    const field = layer.querySelector("form") as HTMLFormElement;
    const cancel = new Event("cancel", { bubbles: true, cancelable: true });
    field.dispatchEvent(cancel);

    expect(cancel.defaultPrevented).toBe(false);
    expect(layer.open).toBe(true);
});

test("the pipeline of an alert records no close for Escape, and one for its button", async () => {
    const ref = createRef<DialogHandleType>();
    mount(
        <Dialog ref={ref} defaultOpen>
            <DialogContent role="alertdialog" aria-label="Remove?">
                <DialogClose>Keep</DialogClose>
            </DialogContent>
        </Dialog>,
    );
    /** The value of each Change so far. */
    const recorded = () =>
        ref.current?.pipeline.records().map(({ value }) => value);

    await act(() => userEvent.keyboard("{Escape}"));
    await act(() => userEvent.keyboard("{Escape}"));
    expect(recorded()).toEqual([]);

    await act(() =>
        userEvent.click(page.getByRole("button", { name: "Keep" })),
    );
    expect(recorded()).toEqual([false]);
    expect(document.querySelector("dialog")?.open).toBe(false);
});
