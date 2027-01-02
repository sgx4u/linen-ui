import { act } from "react";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { JsonViewer } from "../json-viewer.js";
import { JsonViewerModule } from "../json-viewer-module.js";

const row = (path: string): HTMLElement =>
    document.querySelector(
        `[role=treeitem][data-value="${CSS.escape(`$${path}`)}"]`,
    ) as HTMLElement;
const words = (path: string): string =>
    row(path).querySelector("[data-slot=tree-item-label]")?.textContent ?? "";

test("values are shown, and closed ones say how much they hold", async () => {
    const loop: Record<string, unknown> = {
        name: "button",
        tags: ["a"],
        empty: {},
        none: null,
        gone: undefined,
        big: 5n,
        when: new Date(0),
        bad: new Date(Number.NaN),
    };
    loop["self"] = loop;
    mount(<JsonViewer value={loop} />);

    expect(words("name")).toBe('name: "button"');
    expect(words("tags")).toBe("tags: […]1 item");
    expect(words("empty")).toBe("empty: {}");
    expect(words("gone")).toBe("gone: undefined");
    expect(words("big")).toBe("big: 5n");
    expect(words("when")).toBe("when: 1970-01-01T00:00:00.000Z");
    expect(words("bad")).toBe("bad: Invalid Date");
    expect(words("self")).toBe("self: Circular");

    row("tags").focus();
    await userEvent.keyboard("{ArrowRight}");
    await vi.waitFor(() => {
        expect(words("tags[0]")).toBe('0: "a"');
    });
});

test("the Tab key reaches the copy buttons, which copy value and path", async () => {
    const write = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    mount(<JsonViewer value={{ list: [1] }} />);
    // The buttons of a row are unseen until it has focus.
    await stylePage();

    row("list").focus();
    await userEvent.keyboard("{Tab}");
    await expect
        .element(
            page
                .elementLocator(row("list"))
                .getByRole("button", { name: "Copy value" }),
        )
        .toHaveFocus();
    await userEvent.keyboard("{Enter}");
    expect(write).toHaveBeenLastCalledWith("[\n  1\n]");
    await userEvent.keyboard("{Tab}{Enter}");
    expect(write).toHaveBeenLastCalledWith("list");
    expect(row("list").getAttribute("aria-expanded")).toBe("false");
    write.mockRestore();
});

test("typed letters find a row that says it was copied", async () => {
    const write = vi
        .spyOn(navigator.clipboard, "writeText")
        .mockResolvedValue();
    mount(<JsonViewer value={{ list: [1], name: "button" }} />);
    await stylePage();

    row("list").focus();
    await userEvent.keyboard("{Tab}{Enter}");
    await expect
        .poll(() => row("list").querySelector("[role=status]")?.textContent)
        .toBe("Copied");
    row("name").focus();
    await userEvent.keyboard("l");
    expect(document.activeElement).toBe(row("list"));
    write.mockRestore();
});

test("a long string is shortened until asked for, and long lists are ranges", async () => {
    const long = "x".repeat(200);
    mount(
        <JsonViewer
            value={{ long, many: Array.from({ length: 250 }, (_, n) => n) }}
            defaultExpandedDepth={2}
        />,
    );
    expect(words("long").length).toBeLessThan(100);
    await page.getByRole("button", { name: "Show all" }).click();
    expect(words("long")).toContain(long);
    await page.getByRole("button", { name: "Show less" }).click();
    expect(words("long")).toContain("…");

    expect(words("many:200-300")).toBe("[200 … 249]");
    await userEvent.click(page.getByText("[200 … 249]"));
    await vi.waitFor(() => {
        expect(words("many[249]")).toBe("249: 249");
    });
});

test("a string is shortened by the letters a reader sees, so Show all always shows more", async () => {
    // Each of these letters is two or more code units.
    const words45 = "नि".repeat(45);
    const words80 = "😀".repeat(80);
    const words81 = "नि".repeat(81);
    mount(
        <JsonViewer value={{ some: words45, fits: words80, long: words81 }} />,
    );

    expect(words("some")).toBe(`some: "${words45}"`);
    expect(words("fits")).toBe(`fits: "${words80}"`);
    expect(words("long")).toContain("…");
    expect(
        page.getByRole("button", { name: "Show all" }).elements(),
    ).toHaveLength(1);
    await page.getByRole("button", { name: "Show all" }).click();
    expect(words("long")).toBe(`long: "${words81}"`);
});

test("a list of more than ten thousand has ranges inside its ranges", async () => {
    mount(<JsonViewer value={Array.from({ length: 10_050 }, (_, n) => n)} />);

    expect(words(":0-10000")).toBe("[0 … 9999]");
    await userEvent.click(page.getByText("[0 … 9999]"));
    await vi.waitFor(() => {
        expect(words(":9900-10000")).toBe("[9900 … 9999]");
    });
    await userEvent.click(page.getByText("[10000 … 10049]"));
    await vi.waitFor(() => {
        expect(words("[10049]")).toBe("10049: 10049");
    });
});

test("functions and symbols are named, and several items are counted", () => {
    mount(
        <JsonViewer
            value={{ run: () => 1, key: Symbol("id"), list: [1, 2] }}
        />,
    );

    expect(words("run")).toBe("run: function");
    expect(words("key")).toBe("key: Symbol(id)");
    expect(words("list")).toBe("list: […]2 items");
});

test("a press on the row of a long string shows all of it, and again less", async () => {
    mount(<JsonViewer value={{ long: "x".repeat(200), short: "y" }} />);
    const label = (path: string) =>
        page.elementLocator(
            row(path).querySelector("[data-slot=tree-item-label]") as Element,
        );
    const short = words("long");

    await label("short").click();
    expect(words("short")).toBe('short: "y"');
    await label("long").click();
    await vi.waitFor(() => {
        expect(words("long")).toBe(`long: "${"x".repeat(200)}"`);
    });
    await label("long").click();
    await vi.waitFor(() => {
        expect(words("long")).toBe(short);
    });
});

test("selecting a part of a long string leaves it open, and Enter still closes it", async () => {
    mount(<JsonViewer value={{ long: "x".repeat(200) }} />);
    const label = row("long").querySelector("[data-slot=tree-item-label]")!;
    await userEvent.click(label);
    await vi.waitFor(() => {
        expect(words("long")).toContain("x".repeat(200));
    });

    const text = label.lastElementChild?.firstChild as Text;
    getSelection()?.setBaseAndExtent(text, 5, text, 20);
    // What a drag over the words ends in.
    act(() => {
        label.dispatchEvent(
            new MouseEvent("click", { bubbles: true, detail: 1 }),
        );
    });
    expect(words("long")).toContain("x".repeat(200));
    expect(String(getSelection())).toBe("x".repeat(15));

    row("long").focus();
    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => {
        expect(words("long")).toContain("…");
    });
});

test("a JsonViewerModule shows its JSON, opens another one to its depth, and shows other text as text", () => {
    const { redraw } = mount(<JsonViewerModule json='{"a":{"b":1}}' />);
    expect(words("a")).toBe("a: {…}1 item");

    redraw(<JsonViewerModule json="[[2]]" />);
    expect(words("[0]")).toBe("0: […]1 item");

    redraw(<JsonViewerModule json="not JSON" />);
    expect(words("")).toBe('"not JSON"');
});

test("an open range stays open, with focus in it, while its list grows", async () => {
    const list = (length: number) => Array.from({ length }, (_, n) => n);
    const { redraw } = mount(<JsonViewer value={list(150)} />);
    await userEvent.click(page.getByText("[100 … 149]"));
    await vi.waitFor(() => {
        expect(words("[149]")).toBe("149: 149");
    });
    row("[149]").focus();
    redraw(<JsonViewer value={list(151)} />);

    expect(words("[150]")).toBe("150: 150");
    expect(document.activeElement).toBe(row("[149]"));
});
