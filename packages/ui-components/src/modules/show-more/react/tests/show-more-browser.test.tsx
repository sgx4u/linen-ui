import { act } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { expect, onTestFinished, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { renderPage } from "linen-ui/react";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { ShowMore, type ShowMorePropsType } from "../show-more.js";

/** Six lines, with a link in the first and in the last. */
function words(props: Partial<ShowMorePropsType> = {}) {
    return (
        <ShowMore lines={2} {...props}>
            <p style={{ margin: 0 }}>
                <a href="#first">first</a>
                <br />
                two
                <br />
                three
                <br />
                four
                <br />
                five
                <br />
                <a href="#last">last</a>
            </p>
        </ShowMore>
    );
}

/** Mounts it with the CSS of an app. */
async function drawn(node = words()) {
    const mounted = mount(node);
    await stylePage();
    const content = () =>
        mounted.host.querySelector("[data-slot=show-more-content]") as HTMLElement;
    const button = () =>
        mounted.host.querySelector<HTMLButtonElement>("[data-slot=show-more-button]");

    return { ...mounted, content, button };
}

test("it cuts after the lines, and the button shows all", async () => {
    const onOpenChange = vi.fn();
    const onClick = vi.fn();
    const { content, button } = await drawn(
        words({ onOpenChange, buttonProps: { onClick } }),
    );
    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Show more");
    });
    const closed = content().offsetHeight;
    expect(button()?.getAttribute("aria-expanded")).toBe("false");
    expect(button()?.getAttribute("aria-controls")).toBe(content().id);

    button()?.focus();
    await userEvent.keyboard("{Enter}");

    await vi.waitFor(() => {
        expect(content().getAnimations()).toHaveLength(0);
        expect(content().offsetHeight).toBeGreaterThan(closed * 2);
    });
    expect(button()?.textContent).toBe("Show less");
    expect(button()?.getAttribute("aria-expanded")).toBe("true");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);
    expect(onClick).toHaveBeenCalledTimes(1);

    await userEvent.keyboard("{Enter}");
    await vi.waitFor(() => {
        expect(content().offsetHeight).toBe(closed);
    });
    expect(document.activeElement).toBe(button());
});

test("it only gets shorter while it closes", async () => {
    const { content, button } = await drawn(
        <ShowMore height={50} defaultOpen>
            <div style={{ height: 400 }} />
        </ShowMore>,
    );
    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Show less");
    });
    act(() => {
        button()?.click();
    });

    const heights = [content().offsetHeight];
    await vi.waitUntil(
        async () => {
            await new Promise(requestAnimationFrame);
            heights.push(content().offsetHeight);

            return content().hasAttribute("data-clamped");
        },
        { interval: 0, timeout: 5000 },
    );

    expect(heights.at(-1)).toBe(50);
    expect(heights).toEqual([...heights].sort((a, b) => b - a));
});

test("a control that is cut off is left out until it is shown", async () => {
    const { host, button, redraw } = await drawn(words({ open: false }));
    const [first, last] = [...host.querySelectorAll("a")];
    await vi.waitFor(() => {
        expect(last?.inert).toBe(true);
    });
    expect(first?.inert).toBe(false);

    redraw(words({ open: true }));

    await vi.waitFor(() => {
        expect(last?.inert).toBe(false);
        expect(button()?.textContent).toBe("Show less");
    });
});

test("a control the app made inert stays so when all is shown", async () => {
    const page = (open: boolean) => (
        <ShowMore height={20} open={open}>
            <div style={{ height: 100 }} />
            <button inert>Locked</button>
            <button>Free</button>
        </ShowMore>
    );
    const { host, redraw } = await drawn(page(false));
    const inertOf = () =>
        [...host.querySelectorAll("button")]
            .slice(0, 2)
            .map((control) => control.inert);
    await vi.waitFor(() => {
        expect(inertOf()).toEqual([true, true]);
    });

    redraw(page(true));

    await vi.waitFor(() => {
        expect(inertOf()).toEqual([true, false]);
    });
});

test("with nothing cut there is no button", async () => {
    const { button } = await drawn(
        <ShowMore>
            <p>Short.</p>
        </ShowMore>,
    );

    expect(button()).toBe(null);
});

test("a height cuts and fades, with words of the app", async () => {
    const { content, button } = await drawn(
        words({
            height: 40,
            labels: { more: "Mehr", less: "Weniger" },
            buttonProps: { className: "font-bold" },
        }),
    );

    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Mehr");
    });
    expect(content().offsetHeight).toBe(40);
    // The fade came with the button, so its CSS is made now.
    await stylePage();
    expect(getComputedStyle(content()).maskImage).toContain("linear-gradient");
    expect(button()?.className).toContain("font-bold");

    act(() => {
        button()?.click();
    });
    expect(button()?.textContent).toBe("Weniger");
});

test("the server draws it closed, and hydrates without errors", async () => {
    const onError = vi.fn();
    const host = document.createElement("div");
    host.innerHTML = renderToString(words());
    document.body.append(host);
    expect(host.querySelector("[data-clamped]")).not.toBe(null);
    expect(host.querySelector("button")).toBe(null);

    const root = await act(async () =>
        hydrateRoot(host, words(), { onRecoverableError: onError }),
    );
    onTestFinished(() => {
        act(() => {
            root.unmount();
        });
        host.remove();
    });

    expect(onError).not.toHaveBeenCalled();
});

test("it opens at once when the reader asks for reduced motion", async () => {
    const { content, button } = await drawn();
    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Show more");
    });
    vi.spyOn(window, "matchMedia").mockReturnValue({
        matches: true,
    } as MediaQueryList);
    const animate = vi.spyOn(content(), "animate");
    await userEvent.click(button()!);

    await vi.waitFor(() => {
        expect(animate).toHaveBeenCalled();
    });
    expect(animate.mock.calls[0]?.[1]).toMatchObject({ duration: 0 });
    vi.restoreAllMocks();
});

// A build writes the 150ms of the theme as .15s.
test.each([
    { time: ".3s", duration: 300 },
    { time: "80ms", duration: 80 },
    { time: "", duration: 150 },
])("it takes the time of the theme: $time", async ({ time, duration }) => {
    const { host, content, button } = await drawn();
    host.style.setProperty("--transition-duration-fast", time || "initial");
    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Show more");
    });
    const animate = vi.spyOn(content(), "animate");
    await userEvent.click(button()!);

    await vi.waitFor(() => {
        expect(animate).toHaveBeenCalled();
    });
    expect(animate.mock.calls[0]?.[1]).toMatchObject({ duration });
});

test("a render leaves the scroll around an open one where it is", async () => {
    /** An open one in a box that scrolls, and would not if it were closed. */
    const page = (note: string) => (
        <div data-scroll style={{ height: 300, overflow: "auto" }}>
            <ShowMore height={50} defaultOpen style={{ minHeight: 10 }}>
                <div style={{ height: 1000 }} />
            </ShowMore>
            {note}
        </div>
    );
    const { host, button, redraw } = await drawn(page("one"));
    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Show less");
    });
    const box = host.querySelector("[data-scroll]") as HTMLElement;
    box.scrollTop = box.scrollHeight;
    const before = box.scrollTop;
    expect(before).toBeGreaterThan(0);

    redraw(page("two"));

    expect(box.scrollTop).toBe(before);
    const root = host.querySelector("[data-slot=show-more]") as HTMLElement;
    expect(root.style.minHeight).toBe("10px");
});

test("in a Page document it hears that a Node grows past the height", async () => {
    const { element } = renderPage({
        document: {
            root: "more",
            nodes: {
                more: {
                    id: "more",
                    type: "ShowMore",
                    props: { height: 100 },
                    children: ["picture"],
                },
                picture: {
                    id: "picture",
                    type: "Picture",
                    props: {},
                    children: [],
                },
            },
        },
        registry: {
            ShowMore: (props) => <ShowMore {...props} />,
            Picture: () => <img alt="" className="block" />,
        },
    });
    const { host, content, button } = await drawn(element);
    const picture = host.querySelector("img") as HTMLElement;
    // As one that fills the height exactly, so the box itself stays the same.
    picture.style.height = "100px";
    await vi.waitFor(() => {
        expect(content().offsetHeight).toBe(100);
    });
    await new Promise((resolve) => {
        requestAnimationFrame(() => setTimeout(resolve));
    });
    expect(button()).toBe(null);

    picture.style.height = "300px";

    await vi.waitFor(() => {
        expect(button()?.textContent).toBe("Show more");
    });
});
