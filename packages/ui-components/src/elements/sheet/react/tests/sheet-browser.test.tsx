import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { conformanceOf } from "linen-ui";
import { sheetDefinition } from "../../core/sheet-definition.js";
import { mount } from "../../../../tests/mount.js";
import { swipe } from "../../../../tests/swipe.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import {
    DialogClose,
    DialogDescription,
    DialogTitle,
    DialogTrigger,
} from "../../../dialog/react/dialog-parts.js";
import { Sheet, SheetContent } from "../sheet.js";

/** The dialog on the page, open or not. */
const dialogOf = (): HTMLDialogElement | null =>
    document.querySelector("dialog");

test("a Sheet opens from its trigger at the end of the window, and closes with focus back", async () => {
    const onOpenChange = vi.fn();
    const { host } = mount(
        <Sheet onOpenChange={onOpenChange}>
            <DialogTrigger>Menu</DialogTrigger>
            <SheetContent className="custom">
                <DialogTitle>Navigation</DialogTitle>
                <DialogDescription>Where to go</DialogDescription>
                <DialogClose />
            </SheetContent>
        </Sheet>,
    );
    const trigger = page.getByRole("button", { name: "Menu" });

    expect(dialogOf()?.open ?? false).toBe(false);
    await userEvent.click(trigger);

    await expect.poll(() => dialogOf()?.open).toBe(true);
    await expect
        .element(page.getByRole("dialog", { name: "Navigation" }))
        .toBeInTheDocument();
    expect(dialogOf()?.matches(":modal")).toBe(true);
    for (const name of ["inset-e-0", "max-w-(--sheet,fit-content)", "custom"]) {
        expect(dialogOf()?.classList.contains(name)).toBe(true);
    }
    expect(dialogOf()?.classList.contains("[--sheet:26rem]")).toBe(true);
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(conformanceOf(sheetDefinition).run({ root: host })).toEqual([]);

    await userEvent.keyboard("{Escape}");

    await expect.poll(() => dialogOf()?.open ?? false).toBe(false);
    await expect.element(trigger).toHaveFocus();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
});

test("side and size set the edge and width, and defaultOpen starts it open", async () => {
    mount(
        <Sheet defaultOpen>
            <SheetContent side="bottom" size="lg" aria-label="Filters">
                <DialogClose />
            </SheetContent>
        </Sheet>,
    );

    await expect.poll(() => dialogOf()?.open).toBe(true);
    expect(dialogOf()?.classList.contains("bottom-0")).toBe(true);
    expect(dialogOf()?.classList.contains("[--sheet:36rem]")).toBe(true);

    await userEvent.click(page.getByRole("button", { name: "Close" }));

    await expect.poll(() => dialogOf()?.open ?? false).toBe(false);
});

test("the content takes a native prop, and needs its root", () => {
    mount(
        <Sheet>
            <SheetContent id="menu" aria-label="Menu" />
        </Sheet>,
    );
    expect(dialogOf()?.id).toBe("menu");

    const spy = vi.spyOn(console, "error").mockImplementation(() => undefined);
    expect(() => mount(<SheetContent aria-label="Menu" />)).toThrow("must be inside a Dialog.");
    spy.mockRestore();
});

test.each([
    { side: "right", away: [900, 0], back: [-900, 0] },
    { side: "left", away: [-900, 0], back: [900, 0] },
    { side: "bottom", away: [0, 900], back: [0, -900] },
    { side: "top", away: [0, -900], back: [0, 900] },
] as const)(
    "a finger drags a Sheet away to the $side, and nowhere else",
    async ({ side, away, back }) => {
        const onOpenChange = vi.fn();
        mount(
            <Sheet defaultOpen onOpenChange={onOpenChange}>
                <SheetContent side={side} aria-label="Filters">
                    Words
                </SheetContent>
            </Sheet>,
        );
        await expect.poll(() => dialogOf()?.open).toBe(true);

        await swipe(dialogOf() as HTMLElement, [back]);
        expect(onOpenChange).not.toHaveBeenCalled();
        await swipe(dialogOf() as HTMLElement, [away]);
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
        await expect.poll(() => dialogOf()?.open ?? false).toBe(false);
    },
);

test("a finger does not close an alert", async () => {
    mount(
        <Sheet defaultOpen>
            <SheetContent side="bottom" role="alertdialog" aria-label="Delete">
                <DialogClose />
            </SheetContent>
        </Sheet>,
    );
    const sheet = dialogOf() as HTMLDialogElement;
    await swipe(sheet, [
        [0, 40],
        [0, 400],
    ]);

    expect(sheet.open).toBe(true);
    expect(sheet.style.translate).toBe("");
});

test.each([
    // Right to left, the start of the window is its right and the end its left.
    ["start", 100],
    ["end", -100],
] as const)(
    "right to left, a finger closes a Sheet at the %s toward its edge",
    async (side, away) => {
        const onOpenChange = vi.fn();
        mount(
            <div dir="rtl">
                <Sheet defaultOpen onOpenChange={onOpenChange}>
                    <SheetContent side={side} aria-label="Menu">
                        <DialogClose />
                    </SheetContent>
                </Sheet>
            </div>,
        );
        await expect.poll(() => dialogOf()?.open).toBe(true);

        await swipe(dialogOf() as HTMLElement, [[-away, 0]]);
        expect(onOpenChange).not.toHaveBeenCalled();
        await swipe(dialogOf() as HTMLElement, [[away, 0]]);
        expect(onOpenChange).toHaveBeenCalledExactlyOnceWith(false);
    },
);

test.each([
    { side: "bottom", size: "md", height: 100, shown: 149 },
    { side: "bottom", size: "sm", height: 2000, shown: 320 },
    { side: "bottom", size: "md", height: 2000, shown: 400 },
    { side: "bottom", size: "fit", height: 2000, shown: 400 },
    { side: "top", size: "fit", height: 100, shown: 149 },
    { side: "top", size: "fit", height: 2000, shown: 400 },
    { side: "top", size: "xl", height: 2000, shown: 400 },
] as const)(
    "a $size Sheet at the $side with $height pixels in it is $shown high in a low window",
    async ({ side, size, height, shown }) => {
        const before = { width: innerWidth, height: innerHeight };
        await page.viewport(800, 400);
        const style = document.createElement("style");
        document.head.append(style);
        mount(
            <Sheet defaultOpen>
                <SheetContent side={side} size={size} aria-label="Terms">
                    <div style={{ height }} />
                </SheetContent>
            </Sheet>,
        );
        const sheet = dialogOf() as HTMLDialogElement;
        style.textContent = `${(await createCompiler()).build([...sheet.classList])} * { transition: none !important; }`;

        const box = sheet.getBoundingClientRect();
        expect([box.top, box.bottom]).toEqual(
            side === "top" ? [0, shown] : [400 - shown, 400],
        );
        // What does not fit is scrolled to.
        expect(sheet.scrollHeight > sheet.clientHeight).toBe(height === 2000);
        style.remove();
        await page.viewport(before.width, before.height);
    },
);

test("a Sheet at the side that fits is as wide as what it holds", async () => {
    const style = document.createElement("style");
    document.head.append(style);
    mount(
        <Sheet defaultOpen>
            <SheetContent size="fit" aria-label="Terms">
                <div style={{ width: 200 }} />
            </SheetContent>
        </Sheet>,
    );
    const sheet = dialogOf() as HTMLDialogElement;
    style.textContent = (await createCompiler()).build([...sheet.classList]);

    // The words, 24px on each side of them, and the border.
    expect(sheet.offsetWidth).toBe(249);
    style.remove();
});
