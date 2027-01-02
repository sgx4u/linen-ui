import { act } from "react";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { VirtualizerModule } from "../virtualizer-module.js";

const names = Array.from({ length: 100 }, (_, index) => `Row ${String(index)}`);
/** Draws a list with a field for each name. */
const list = (shown: readonly string[]) => (
    <VirtualizerModule itemSize={20} height={100} style={{ overflow: "auto" }}>
        {shown.map((name) => (
            <input key={name} aria-label={name} />
        ))}
    </VirtualizerModule>
);
const field = (host: HTMLElement, name: string) =>
    host.querySelector<HTMLInputElement>(`[aria-label="${name}"]`);

test("an item with a key stays the same one when an item before it leaves or comes", async () => {
    const { host, redraw } = mount(list(names));
    const row = field(host, "Row 3") as HTMLInputElement;
    act(() => {
        row.focus();
    });
    row.value = "typed";

    redraw(list(names.slice(1)));
    expect(field(host, "Row 3")).toBe(row);
    redraw(list(["First", ...names]));
    expect(field(host, "Row 3")).toBe(row);
    expect(document.activeElement).toBe(row);

    // It is still the item that stays when it is scrolled out of view.
    const box = host.querySelector("[data-slot=virtualizer]") as HTMLElement;
    box.scrollTop = 1000;
    await expect.poll(() => field(host, "Row 50")).not.toBeNull();
    expect(field(host, "Row 3")).toBe(row);
    expect(field(host, "Row 4")).toBeNull();

    redraw(list(names.slice(2)));
    expect(field(host, "Row 3")).toBe(row);
    expect(document.activeElement).toBe(row);
    expect(row.parentElement?.style.top).toBe("20px");
});

test("no item stays out of view after the one that had the focus leaves", async () => {
    const { host, redraw } = mount(list(names));
    act(() => {
        field(host, "Row 0")?.focus();
    });
    const box = host.querySelector("[data-slot=virtualizer]") as HTMLElement;
    box.scrollTop = 1000;
    await expect.poll(() => field(host, "Row 50")).not.toBeNull();
    expect(field(host, "Row 0")).not.toBeNull();

    redraw(list(names.slice(1)));

    expect(field(host, "Row 50")).not.toBeNull();
    expect(field(host, "Row 1")).toBeNull();
});
