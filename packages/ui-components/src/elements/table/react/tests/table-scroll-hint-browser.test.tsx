import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Table, TableBody, TableCell, TableRow } from "../table.js";

/** A table with one row of two cells, each as wide as asked. */
function Wide({
    width,
    scrollHint,
}: {
    readonly width: number;
    readonly scrollHint?: boolean;
}): ReactElement {
    return (
        <div style={{ width: 300 }}>
            <Table
                scrollHint={scrollHint}
                className="custom"
                aria-label="Components"
            >
                <TableBody>
                    <TableRow>
                        <TableCell>
                            <div style={{ width }}>Button</div>
                        </TableCell>
                        <TableCell>Card</TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>
    );
}

const hints = (): Element[] => [
    ...document.querySelectorAll("[data-slot=scroll-area-hint]"),
];
const region = (): HTMLElement =>
    document.querySelector("[data-slot=table-wrapper]") as HTMLElement;

test("a wide Table has no fades unless it is asked for them", async () => {
    mount(<Wide width={600} />);
    await stylePage();
    await expect.element(page.getByRole("region")).toBeInTheDocument();

    expect(hints()).toEqual([]);
    expect(region().className).toContain("custom");
});

test("scrollHint fades the edge that hides cells, and a press scrolls there", async () => {
    mount(<Wide width={400} scrollHint />);
    await stylePage();
    await expect.poll(() => hints().length).toBe(1);

    const box = region();
    expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
    expect(box.offsetHeight).toBe(box.clientHeight);
    expect(box.parentElement?.className).toContain("custom");
    expect(box.className).not.toContain("custom");

    await userEvent.click(hints()[0] as Element);
    await expect
        .poll(() => box.scrollLeft + box.clientWidth)
        .toBeGreaterThanOrEqual(box.scrollWidth - 1);
    // Now only the start hides cells.
    await expect.poll(() => hints().length).toBe(1);
    expect(hints()[0]?.className).toContain("left-0");
});

test("a Table that fits has no fade", async () => {
    mount(<Wide width={50} scrollHint />);
    await stylePage();
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(hints()).toEqual([]);
});

test("the fade is longer than its button, and lets a press on a cell through", async () => {
    mount(<Wide width={400} scrollHint />);
    await stylePage();
    await expect.poll(() => hints().length).toBe(1);

    const hint = hints()[0] as Element;
    const { left, right, top } = hint.getBoundingClientRect();
    const fade = Number.parseFloat(getComputedStyle(hint, "::before").width);
    expect(fade).toBeGreaterThan(right - left);

    const under = document.elementFromPoint(right - fade + 4, top + 4);
    expect(region().contains(under)).toBe(true);
});

test("a table that scrolls without a name of its own is a group named Table", async () => {
    mount(
        <div style={{ width: 300 }}>
            <Table>
                <TableBody>
                    <TableRow>
                        <TableCell>
                            <div style={{ width: 900 }}>Button</div>
                        </TableCell>
                    </TableRow>
                </TableBody>
            </Table>
        </div>,
    );

    await expect
        .element(page.getByRole("group", { name: "Table" }))
        .toHaveAttribute("tabindex", "0");
});
