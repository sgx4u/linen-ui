import { act, useState, type ReactElement } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { ActionDialModule } from "../../../../modules/action-dial-module/react/action-dial-module.js";
import { DropdownMenuModule } from "../../../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { PopoverModule } from "../../../../modules/popover-module/react/popover-module.js";
import { SelectModule } from "../../../../modules/select-module/react/select-module.js";
import { mount } from "../../../../tests/mount.js";
import { Drawer, DrawerContent } from "../../../drawer/react/drawer.js";
import { Sheet, SheetContent } from "../../../sheet/react/sheet.js";
import { DialogClose, DialogContent, DialogTrigger } from "../dialog-parts.js";
import { Dialog } from "../dialog.js";

/** The `dialog` of the page. */
function dialog(): HTMLDialogElement {
    return document.querySelector("dialog") as HTMLDialogElement;
}

/** What shows: whether the Dialog is open, and how many layers in it. */
function shown(): readonly [boolean, number] {
    return [
        dialog().open,
        document.querySelectorAll(":popover-open[data-state=open]").length,
    ];
}

/** Does what the back gesture of a phone does: it asks the `dialog` to close. */
async function goBack(): Promise<void> {
    await act(async () => {
        dialog().requestClose();
        // The browser tells of a close in a task of its own.
        await new Promise((done) => setTimeout(done, 50));
    });
}

/** Presses the button with these words. */
async function press(name: string): Promise<void> {
    await act(() => userEvent.click(page.getByRole("button", { name })));
}

const letters = <SelectModule label="Letter" options={["a", "b"]} />;

test.each<[string, ReactElement]>([
    [
        "Dialog",
        <Dialog>
            <DialogTrigger>Open</DialogTrigger>
            <DialogContent aria-label="Box">{letters}</DialogContent>
        </Dialog>,
    ],
    [
        "Drawer",
        <Drawer>
            <DialogTrigger>Open</DialogTrigger>
            <DrawerContent aria-label="Box">{letters}</DrawerContent>
        </Drawer>,
    ],
    [
        "Sheet",
        <Sheet>
            <DialogTrigger>Open</DialogTrigger>
            <SheetContent aria-label="Box">{letters}</SheetContent>
        </Sheet>,
    ],
])(
    "the back gesture closes the layer in a %s first, and then the %s",
    async (_, box) => {
        const { host } = mount(box);
        await press("Open");
        const field = page.getByRole("combobox");
        await act(() => userEvent.click(field));
        expect(shown()).toEqual([true, 1]);

        await goBack();
        expect(shown()).toEqual([true, 0]);
        expect(document.activeElement).toBe(field.element());

        await goBack();
        expect(shown()).toEqual([false, 0]);
        expect(document.activeElement).toBe(host.querySelector("button"));
    },
);

test("a back gesture that the browser does not let the page refuse closes only the layer too", async () => {
    const onOpenChange = vi.fn();
    mount(
        <Dialog defaultOpen onOpenChange={onOpenChange}>
            <DialogContent aria-label="Box">{letters}</DialogContent>
        </Dialog>,
    );
    await act(() => userEvent.click(page.getByRole("combobox")));

    await act(async () => {
        dialog().dispatchEvent(new Event("cancel"));
        dialog().close();
        await new Promise((done) => setTimeout(done, 50));
    });
    expect(shown()).toEqual([true, 0]);
    expect(onOpenChange).not.toHaveBeenCalled();

    await goBack();
    expect(shown()).toEqual([false, 0]);
});

test("the back gesture closes the layer in an alert, and not the alert", async () => {
    mount(
        <Dialog defaultOpen>
            <DialogContent role="alertdialog" aria-label="Box">
                {letters}
            </DialogContent>
        </Dialog>,
    );
    await act(() => userEvent.click(page.getByRole("combobox")));

    await goBack();
    expect(shown()).toEqual([true, 0]);
    await goBack();
    expect(shown()).toEqual([true, 0]);
});

test("the back gesture leaves a layer that Escape does not close, above the Dialog", async () => {
    mount(
        <Dialog defaultOpen>
            <DialogContent aria-label="Box">
                <ActionDialModule
                    label="More"
                    closeOnEscape={false}
                    items={[{ label: "Inside", content: "I" }]}
                />
            </DialogContent>
        </Dialog>,
    );
    await press("More");
    await goBack();

    expect(shown()).toEqual([true, 1]);
    // A press reaches it, so the Dialog is not over it.
    await press("Inside");
});

test.each<[string, ReactElement]>([
    [
        "Popover",
        <PopoverModule triggerLabel="Discard" title="Sure?">
            <DialogClose>Yes</DialogClose>
        </PopoverModule>,
    ],
    [
        "DropdownMenu",
        <DropdownMenuModule label="Discard">
            <DialogClose>Yes</DialogClose>
        </DropdownMenuModule>,
    ],
    [
        "form of a Popover",
        <PopoverModule triggerLabel="Discard" title="Sure?">
            <form method="dialog">
                <button type="submit">Yes</button>
            </form>
        </PopoverModule>,
    ],
])(
    "a button that closes the Dialog closes it with the open %s",
    async (_, layer) => {
        const onOpenChange = vi.fn();
        const { host } = mount(
            <Dialog onOpenChange={onOpenChange}>
                <DialogTrigger>Open</DialogTrigger>
                <DialogContent aria-label="Box">{layer}</DialogContent>
            </Dialog>,
        );
        await press("Open");
        await press("Discard");
        expect(shown()).toEqual([true, 1]);
        onOpenChange.mockClear();

        // By the element, because its place may be under the layer.
        await act(async () => {
            [...document.querySelectorAll("button")]
                .find((one) => one.textContent === "Yes")
                ?.click();
            await new Promise((done) => setTimeout(done, 50));
        });
        expect(shown()).toEqual([false, 0]);
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
        expect(document.activeElement).toBe(host.querySelector("button"));
        expect(document.querySelectorAll("[inert]")).toHaveLength(0);

        // Nothing is left over: it opens alone, and one Escape closes it.
        await press("Open");
        expect(shown()).toEqual([true, 0]);
        await act(() => userEvent.keyboard("{Escape}"));
        expect(shown()).toEqual([false, 0]);
    },
);

test("a DialogClose closes the Dialog beside actions that a press outside leaves open", async () => {
    mount(
        <Dialog defaultOpen>
            <DialogContent aria-label="Box">
                <DialogClose />
                <ActionDialModule
                    label="More"
                    closeOnClickOutside={false}
                    items={[{ label: "Inside", content: "I" }]}
                />
            </DialogContent>
        </Dialog>,
    );
    await press("More");
    expect(shown()).toEqual([true, 1]);

    await press("Close");
    expect(dialog().open).toBe(false);
});

/** A Dialog whose parent lets it close only the second time. */
function Asking(): ReactElement {
    const [asked, setAsked] = useState(0);

    return (
        <Dialog
            open={asked < 2}
            onOpenChange={() => {
                setAsked(asked + 1);
            }}
        >
            <DialogContent aria-label="Box">
                <PopoverModule triggerLabel="Discard" title="Sure?">
                    <DialogClose>Yes</DialogClose>
                </PopoverModule>
            </DialogContent>
        </Dialog>
    );
}

test("a Dialog that its parent keeps open keeps the Popover that asked", async () => {
    mount(<Asking />);
    await press("Discard");

    await press("Yes");
    expect(shown()).toEqual([true, 1]);
    await press("Yes");
    expect(shown()).toEqual([false, 0]);
});

test("a Dialog with no trigger that its parent closes closes every layer in it", async () => {
    /** A Dialog with a Select in a Popover. */
    const box = (open: boolean): ReactElement => (
        <Dialog open={open}>
            <DialogContent aria-label="Box">
                <PopoverModule triggerLabel="More" title="More">
                    {letters}
                </PopoverModule>
            </DialogContent>
        </Dialog>
    );
    const { redraw } = mount(box(true));
    await press("More");
    await act(() => userEvent.click(page.getByRole("combobox")));
    expect(shown()).toEqual([true, 2]);

    redraw(box(false));
    expect(shown()).toEqual([false, 0]);
    expect(document.documentElement.style.overflow).toBe("");

    redraw(box(true));
    expect(shown()).toEqual([true, 0]);
});
