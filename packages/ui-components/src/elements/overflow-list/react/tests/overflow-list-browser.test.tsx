import { act } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { createCompiler } from "../../../../tests/tailwind.js";
import { OverflowList, type OverflowListPropsType } from "../overflow-list.js";

const items = ["one", "two", "three", "four", "five"];

/** Draws one item, 100 pixels wide. */
const renderItem = (item: string) => (
    <button type="button" style={{ width: 100 }}>
        {item}
    </button>
);

/** A list in a box of a width. */
function list(
    width: number,
    props: Partial<OverflowListPropsType<string>> = {},
) {
    return (
        <div style={{ width }}>
            <OverflowList items={items} renderItem={renderItem} {...props} />
        </div>
    );
}

/** Mounts it with the CSS of an app. */
async function drawn(
    width: number,
    props: Partial<OverflowListPropsType<string>> = {},
) {
    const mounted = mount(list(width, props));
    await stylePage();
    const shown = (): string[] =>
        [
            ...mounted.host.querySelectorAll<HTMLElement>("[data-slot=overflow-list-item]:not([hidden])"),
        ].map((item) => item.textContent);
    const more = () =>
        mounted.host.querySelector<HTMLButtonElement>("[data-slot=popover-trigger]");

    return { ...mounted, shown, more };
}

test("it shows what fits, and counts the rest", async () => {
    const { shown, more, redraw } = await drawn(400);

    await vi.waitFor(() => {
        expect(shown()).toEqual(["one", "two", "three"]);
    });
    expect(more()?.getAttribute("aria-label")).toBe("Show 2 more");

    redraw(list(700));
    await vi.waitFor(() => {
        expect(shown()).toEqual(items);
    });
    expect(more()?.checkVisibility()).toBe(false);

    redraw(list(230));
    await vi.waitFor(() => {
        expect(shown()).toEqual(["one"]);
    });
});

test("it measures again when an item gets wider by itself", async () => {
    const { shown, host } = await drawn(400);
    await vi.waitFor(() => {
        expect(shown()).toEqual(["one", "two", "three"]);
    });

    const item = host.querySelector<HTMLElement>("[data-slot=overflow-list-item] button");
    (item as HTMLElement).style.width = "200px";

    await vi.waitFor(() => {
        expect(shown()).toEqual(["one", "two"]);
    });
});

test("the start can leave first, and the button goes there", async () => {
    const { shown, more, host } = await drawn(400, { collapseFrom: "start" });

    await vi.waitFor(() => {
        expect(shown()).toEqual(["three", "four", "five"]);
    });
    const line = host.querySelector("[data-slot=overflow-list]");
    expect(line?.firstElementChild?.contains(more())).toBe(true);
});

test("minVisible keeps items that get narrower", async () => {
    const { shown, more, host } = await drawn(150, { minVisible: 2 });

    await vi.waitFor(() => {
        expect(shown()).toEqual(["one", "two"]);
    });
    const box = host.firstElementChild as HTMLElement;
    expect(more()?.getBoundingClientRect().right).toBeLessThanOrEqual(
        box.getBoundingClientRect().right + 1,
    );
});

test("the button opens the hidden items, and Escape closes them", async () => {
    const onClick = vi.fn();
    const { shown, more } = await drawn(400, {
        moreProps: { onClick },
        labels: { more: (count) => `${count} weitere`, panel: "Weitere" },
    });
    await vi.waitFor(() => {
        expect(shown()).toHaveLength(3);
    });
    expect(more()?.getAttribute("aria-label")).toBe("2 weitere");

    more()?.focus();
    await userEvent.keyboard("{Enter}");

    const panel = () => document.querySelector("[aria-label=Weitere]");
    expect(panel()?.textContent).toBe("fourfive");
    expect(onClick).toHaveBeenCalledTimes(1);
    await userEvent.keyboard("{Escape}");
    await vi.waitFor(() => {
        expect(more()?.getAttribute("aria-expanded")).toBe("false");
    });
});

test("renderOverflow draws the layer, and can close it", async () => {
    const { shown, more } = await drawn(400, {
        getKey: (item) => item,
        renderOverflow: (hidden, close) => (
            <button type="button" data-testid="all" onClick={close}>
                {hidden.join(",")}
            </button>
        ),
    });
    await vi.waitFor(() => {
        expect(shown()).toHaveLength(3);
    });

    act(() => {
        more()?.click();
    });
    const own = document.querySelector<HTMLElement>("[data-testid=all]");
    expect(own?.textContent).toBe("four,five");
    act(() => {
        own?.click();
    });

    expect(more()?.getAttribute("aria-expanded")).toBe("false");
});

test("the server draws all, and hydrates without errors", async () => {
    const onError = vi.fn();
    const host = document.createElement("div");
    host.innerHTML = renderToString(list(400, { collapseFrom: "start" }));
    document.body.append(host);
    expect(
        host.querySelectorAll("[data-slot=overflow-list-item]"),
    ).toHaveLength(5);
    expect(host.querySelector("[data-slot=overflow-list-item][hidden]")).toBe(
        null,
    );

    const root = await act(async () =>
        hydrateRoot(host, list(400, { collapseFrom: "start" }), {
            onRecoverableError: onError,
        }),
    );
    onTestFinished(() => {
        act(() => {
            root.unmount();
        });
        host.remove();
    });

    expect(onError).not.toHaveBeenCalled();
});

test("a ref gets the line", async () => {
    const ref = { current: null as HTMLDivElement | null };
    await drawn(400, { ref });

    expect(ref.current?.dataset["slot"]).toBe("overflow-list");
});

test("a line at the top of a shadow root, with no parent element, measures too", async () => {
    const compiler = await createCompiler();
    const box = document.createElement("div");
    box.style.width = "400px";
    document.body.append(box);
    const shadow = box.attachShadow({ mode: "open" });
    const root = createRoot(shadow);
    onTestFinished(() => {
        act(() => {
            root.unmount();
        });
        box.remove();
    });
    act(() => {
        root.render(<OverflowList items={items} renderItem={renderItem} />);
    });
    const style = document.createElement("style");
    style.textContent = compiler.build(
        [...shadow.querySelectorAll("[class]")].flatMap((element) => [
            ...element.classList,
        ]),
    );
    shadow.append(style);

    await vi.waitFor(() => {
        expect(
            shadow.querySelectorAll("[data-slot=overflow-list-item]:not([hidden])"),
        ).toHaveLength(3);
    });
});

test("the layer that closed because all fit stays closed when the line narrows again", async () => {
    const { shown, more, redraw } = await drawn(400);
    await vi.waitFor(() => {
        expect(shown()).toHaveLength(3);
    });
    act(() => {
        more()?.click();
    });
    expect(more()?.getAttribute("aria-expanded")).toBe("true");

    redraw(list(700));
    await vi.waitFor(() => {
        expect(shown()).toEqual(items);
    });
    redraw(list(400));
    await vi.waitFor(() => {
        expect(shown()).toHaveLength(3);
    });

    expect(more()?.getAttribute("aria-expanded")).toBe("false");
});

test("what fits is the same in a box that is drawn smaller, as a Dialog that opens", async () => {
    const { host } = mount(<div style={{ scale: "0.8" }}>{list(400)}</div>);
    await stylePage();

    await vi.waitFor(() => {
        expect(
            host.querySelectorAll("[data-slot=overflow-list-item]:not([hidden])"),
        ).toHaveLength(3);
    });
});

test("a list that is not drawn yet keeps its items, and measures once it is", async () => {
    const { host, redraw } = mount(<div hidden>{list(400)}</div>);
    await stylePage();
    const shown = () =>
        host.querySelectorAll("[data-slot=overflow-list-item]:not([hidden])");
    expect(shown()).toHaveLength(5);

    redraw(<div>{list(400)}</div>);
    await vi.waitFor(() => {
        expect(shown()).toHaveLength(3);
    });
});

test("the count reads the same in a right-to-left page, its plus before the number", async () => {
    const { host } = mount(<div dir="rtl">{list(400)}</div>);
    await stylePage();
    const counts = [
        ...host.querySelectorAll("[data-slot=popover-trigger] span > span"),
    ];
    await vi.waitFor(() => {
        expect(counts.map(({ textContent }) => textContent)).toEqual([
            "+5",
            "+2",
        ]);
    });

    for (const count of counts) {
        /** Where the sign or the number is drawn. */
        const leftOf = (part: number): number => {
            const range = document.createRange();
            const [sign, number] = count.childNodes as unknown as [Text, Text];
            range.selectNodeContents(part === 0 ? sign : number);

            return range.getBoundingClientRect().left;
        };
        expect(leftOf(0)).toBeLessThan(leftOf(1));
    }
});

test.each(["ltr", "rtl"])(
    "a %s box with no padding does not scroll, and the focus outline of an item is not cut",
    async (dir) => {
        const { host } = mount(
            <div dir={dir} style={{ overflow: "auto", width: 400 }}>
                <OverflowList items={items} renderItem={renderItem} />
            </div>,
        );
        await stylePage();
        const box = host.firstElementChild as HTMLElement;
        const line = box.firstElementChild as HTMLElement;
        const first = line.firstElementChild as HTMLElement;
        await vi.waitFor(() => {
            expect(
                line.querySelectorAll("[data-slot=overflow-list-item]:not([hidden])"),
            ).toHaveLength(3);
        });

        expect(box.scrollWidth).toBe(box.clientWidth);
        expect(box.scrollHeight).toBe(box.clientHeight);
        // The outline of a Button is 2 pixels wide, 2 pixels from it.
        const room = Math.abs(
            dir === "ltr"
                ? first.getBoundingClientRect().left -
                      line.getBoundingClientRect().left
                : line.getBoundingClientRect().right -
                      first.getBoundingClientRect().right,
        );
        expect(room).toBe(4);
        expect(getComputedStyle(line).overflowY).toBe("visible");
        // The items start where the box does.
        expect(
            first.getBoundingClientRect()[dir === "ltr" ? "left" : "right"],
        ).toBe(box.getBoundingClientRect()[dir === "ltr" ? "left" : "right"]);
    },
);
