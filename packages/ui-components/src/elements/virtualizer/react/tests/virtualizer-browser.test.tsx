import { act } from "react";
import { expect, test } from "vitest";
import { mount } from "../../../../tests/mount.js";
import { Virtualizer } from "../virtualizer.js";

test("the item that had the focus stays when it is scrolled out of view", async () => {
    const { host } = mount(
        <Virtualizer
            count={100}
            itemSize={20}
            style={{ height: 100, overflow: "auto" }}
        >
            {(index) => <button type="button">Row {index}</button>}
        </Virtualizer>,
    );
    const box = host.querySelector("[data-slot=virtualizer]") as HTMLElement;
    const rows = (): (string | null)[] =>
        [...box.querySelectorAll("button")].map((row) => row.textContent);
    act(() => box.querySelector("button")?.focus());

    box.scrollTop = 1000;

    await expect.poll(() => rows()).toContain("Row 50");
    expect(rows()[0]).toBe("Row 0");
    expect(document.activeElement?.textContent).toBe("Row 0");
});

test("the item that had the focus stays below when the list goes back to its start", async () => {
    const { host } = mount(
        <Virtualizer
            count={100}
            itemSize={20}
            style={{ height: 100, overflow: "auto" }}
        >
            {(index) => <button type="button">Row {index}</button>}
        </Virtualizer>,
    );
    const box = host.querySelector("[data-slot=virtualizer]") as HTMLElement;
    const rows = (): (string | null)[] =>
        [...box.querySelectorAll("button")].map((row) => row.textContent);
    box.scrollTop = 1000;
    await expect.poll(rows).toContain("Row 50");
    const row = [...box.querySelectorAll("button")].find(
        ({ textContent }) => textContent === "Row 50",
    );
    act(() => row?.focus());

    box.scrollTop = 0;

    await expect.poll(rows).toContain("Row 0");
    expect(rows().at(-1)).toBe("Row 50");
    expect(document.activeElement).toBe(row);
});
