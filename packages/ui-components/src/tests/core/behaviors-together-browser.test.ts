import { afterEach, expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import {
    createChangePipeline,
    createLayerStack,
    dismiss,
    focusTrap,
    press,
    type PartBindingsType,
} from "linen-ui";
import { bindShortcut } from "../../elements/keyboard-shortcut/core/shortcut.js";
import { bindAreaSelection } from "../../elements/selection-area/core/area-selection.js";

afterEach(() => {
    document.body.replaceChildren();
});

/** Waits 60 ms, long enough for what a Behavior does a little later. */
const waitForPendingWork = (): Promise<void> =>
    new Promise((resolve) => setTimeout(resolve, 60));

/** Adds the listeners, and returns what removes them and stops the binding. */
function attach(bindings: PartBindingsType): () => void {
    const listeners = Object.entries(bindings.listeners);
    for (const [type, listener] of listeners) {
        document.addEventListener(type, listener);
    }

    return () => {
        for (const [type, listener] of listeners) {
            document.removeEventListener(type, listener);
        }
        bindings.stop();
    };
}

/**
 * A page with an opener. Its dialog holds a menu, an area of two items and a
 * button that saves, each with its own Behavior.
 */
function openPage() {
    document.body.innerHTML = `<main><button id="opener">Open</button>
        <div id="dialog" role="dialog" aria-label="Files" hidden style="position:fixed;left:150px;top:0;width:220px;height:220px">
            <button id="more">More</button>
            <div id="menu" hidden><button id="rename">Rename</button></div>
            <div id="area" tabindex="0" style="position:absolute;left:0;top:100px;width:200px;height:60px">
                <div data-area-item="a" style="position:absolute;left:50px;width:40px;height:40px">a</div>
                <div data-area-item="b" style="position:absolute;left:100px;width:40px;height:40px">b</div>
            </div>
            <button id="save" style="position:absolute;top:180px">Save</button>
        </div></main>`;
    /** The element of the page with the id. */
    const find = (id: string) => document.getElementById(id) as HTMLElement;
    const [opener, dialog, more, menu, area, save] = [
        "opener",
        "dialog",
        "more",
        "menu",
        "area",
        "save",
    ].map(find) as [
        HTMLElement,
        HTMLElement,
        HTMLElement,
        HTMLElement,
        HTMLElement,
        HTMLElement,
    ];
    const stack = createLayerStack();
    const saving = createChangePipeline({ pending: false });
    const onSave = vi.fn(() => new Promise<void>(() => undefined));
    const onUp = vi.fn();
    let picked: readonly string[] = [];
    let stops: (() => void)[] = [];

    opener.addEventListener("click", () => {
        dialog.hidden = false;
        stops = [
            // Dismiss stops first, so it does not hear the trap give focus back.
            attach(
                dismiss({
                    stack,
                    pipeline: createChangePipeline({ open: true }),
                    layer: dialog,
                    open: true,
                    onDismiss: () => {
                        for (const stop of stops) stop();
                        dialog.hidden = true;
                    },
                }),
            ),
            attach(focusTrap({ stack, layer: dialog, opener, open: true })),
            bindAreaSelection({
                region: area,
                picked: () => picked,
                onPick: (ids) => (picked = ids),
                onCurrent: () => undefined,
            }),
            bindShortcut({ keys: "up", onShortcut: onUp }),
        ];
    });
    more.addEventListener("click", () => {
        menu.hidden = false;
        const stop = attach(
            dismiss({
                stack,
                pipeline: createChangePipeline({ open: true }),
                layer: menu,
                open: true,
                onDismiss: () => {
                    stop();
                    menu.hidden = true;
                    more.focus();
                },
            }),
        );
        find("rename").focus();
    });
    const saver = press({
        pipeline: saving,
        onPress: onSave,
        busyAnnouncement: "Saving",
        element: "button",
    });
    for (const [type, listener] of Object.entries(saver.listeners)) {
        save.addEventListener(type, listener);
    }

    return {
        opener,
        dialog,
        more,
        menu,
        area,
        save,
        saver,
        saving,
        onSave,
        onUp,
        picked: () => picked,
    };
}

test("a dialog with a menu, an area and a button works from open to close", async () => {
    const page = openPage();
    const { opener, dialog, more, menu, area, save, saver, saving } = page;

    await userEvent.click(opener);
    expect(document.activeElement).toBe(more);
    expect(opener.inert).toBe(true);

    // One Escape closes the menu, and leaves the dialog around it open.
    await userEvent.keyboard("{Enter}");
    expect(menu.hidden).toBe(false);
    await userEvent.keyboard("{Escape}");
    await waitForPendingWork();
    expect([menu.hidden, dialog.hidden]).toEqual([true, false]);
    expect(document.activeElement).toBe(more);

    // A press elsewhere in the dialog closes the menu, and still picks.
    await userEvent.click(more);
    await userEvent.click(area.querySelector("[data-area-item=b]") as Element);
    await waitForPendingWork();
    expect([menu.hidden, dialog.hidden]).toEqual([true, false]);
    expect(page.picked()).toEqual(["b"]);

    // The area keeps its arrow from the shortcut of the page.
    await userEvent.keyboard("{ArrowUp} ");
    expect(page.picked()).toEqual(["a", "b"]);
    expect(page.onUp).not.toHaveBeenCalled();

    // Closing by a press outside while the save is pending leaves no mark.
    await userEvent.click(save);
    await userEvent.click(save);
    expect(page.onSave).toHaveBeenCalledTimes(1);
    expect(saving.get("pending")).toBe(true);
    await userEvent.click(document.documentElement, {
        position: { x: 20, y: 100 },
        force: true,
    });
    await waitForPendingWork();
    expect(dialog.hidden).toBe(true);
    expect(document.activeElement).toBe(opener);
    saver.stop();
    expect(saving.get("pending")).toBe(false);
    expect(
        document.querySelector("[inert], [aria-busy], [data-press-busy], [data-scroll-lock]"),
    ).toBeNull();
});

test("Control with A picks all in the area and runs no shortcut of the page", async () => {
    const { opener, area, picked } = openPage();
    const onShortcut = vi.fn();
    const stop = bindShortcut({ keys: "ctrl+a", onShortcut });
    await userEvent.click(opener);

    await userEvent.keyboard("{Control>}a{/Control}");
    expect(onShortcut).toHaveBeenCalledTimes(1);

    area.focus();
    await userEvent.keyboard("{Control>}a{/Control}");
    stop();
    expect(picked()).toEqual(["a", "b"]);
    expect(onShortcut).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Escape}");
});

test("Escape in a drag puts the pick back and leaves the dialog open", async () => {
    const { opener, dialog, area, picked } = openPage();
    area.setPointerCapture = () => undefined;
    await userEvent.click(opener);
    area.focus();
    const { left, top } = area.getBoundingClientRect();
    /** Sends a mouse pointer event at a place in the area. */
    const point = (type: string, x: number, y: number) =>
        area.dispatchEvent(
            new PointerEvent(type, {
                bubbles: true,
                buttons: 1,
                clientX: left + x,
                clientY: top + y,
                pointerType: "mouse",
            }),
        );

    point("pointerdown", 10, 10);
    point("pointermove", 120, 30);
    expect(picked()).toEqual(["a", "b"]);

    await userEvent.keyboard("{Escape}");
    expect(picked()).toEqual([]);
    expect(dialog.hidden).toBe(false);

    await userEvent.keyboard("{Escape}");
    expect(dialog.hidden).toBe(true);
});

test.each(["before", "after"])(
    "a shortcut on Escape bound %s a layer opens runs, and Dismiss closes the layer",
    async (when) => {
        document.body.innerHTML = "<div></div>";
        const onShortcut = vi.fn();
        const onDismiss = vi.fn();
        /** Binds the shortcut. */
        const bind = () => bindShortcut({ keys: "esc", onShortcut });
        const early = when === "before" ? bind() : undefined;
        const close = attach(
            dismiss({
                stack: createLayerStack(),
                pipeline: createChangePipeline({ open: true }),
                layer: document.body.firstElementChild as HTMLElement,
                open: true,
                onDismiss,
            }),
        );
        const stop = early ?? bind();

        await userEvent.keyboard("{Escape}");
        stop();
        close();
        expect(onShortcut).toHaveBeenCalledTimes(1);
        expect(onDismiss).toHaveBeenCalledTimes(1);
    },
);
