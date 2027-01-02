import { createRef } from "react";
import { expect, test, vi } from "vitest";
import { userEvent } from "vitest/browser";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import {
    TableOfContents,
    type TableOfContentsPropsType,
} from "../table-of-contents.js";
import { Dialog } from "../../../dialog/react/dialog.js";
import {
    DialogContent,
    DialogTitle,
} from "../../../dialog/react/dialog-parts.js";
import { TableOfContentsModule } from "../../../../modules/table-of-contents-module/react/table-of-contents-module.js";

const parts = ["install", "theme", "usage", "help"];

/** Mounts the links before a box of 200 pixels that scrolls through the parts. */
async function drawn(
    props: Partial<TableOfContentsPropsType> = {},
    heights: readonly number[] = [250, 250, 250, 60],
) {
    const container = createRef<HTMLDivElement>();
    const { host, redraw } = mount(
        <>
            <TableOfContents container={container} {...props} />
            <div ref={container} style={{ height: 200, overflow: "auto" }}>
                {parts.map((id, index) => (
                    <section key={id} style={{ height: heights[index] }}>
                        {index === 2 ? (
                            <h3 id={`toc-${id}`}>{id}</h3>
                        ) : (
                            <h2 id={`toc-${id}`}>{id}</h2>
                        )}
                        <p>Words</p>
                    </section>
                ))}
            </div>
        </>,
    );
    await stylePage();
    const box = container.current as HTMLDivElement;
    const links = () => [...host.querySelectorAll("a")];
    const current = () =>
        host.querySelector("[aria-current=location]")?.textContent;

    return { host, box, links, current, redraw };
}

test("it reads the headings, with their levels", async () => {
    const { host, links } = await drawn();

    await vi.waitFor(() => {
        expect(links().map((link) => link.textContent)).toEqual(parts);
    });
    expect(links()[0]?.getAttribute("href")).toBe("#toc-install");
    expect(links()[2]?.style.paddingInlineStart).toBe("1.25rem");
    expect(host.querySelector("nav")?.getAttribute("aria-label")).toBe("On this page");
});

test("it marks the part being read, and the last one at the end", async () => {
    const { box, current, host } = await drawn();
    await vi.waitFor(() => {
        expect(current()).toBe("install");
    });

    box.scrollTop = 300;
    await vi.waitFor(() => {
        expect(current()).toBe("theme");
    });
    const mark = host.querySelector<HTMLElement>("[data-slot=table-of-contents-mark]");
    expect(mark?.hidden).toBe(false);
    expect(mark?.style.translate).not.toBe("");

    box.scrollTop = box.scrollHeight;
    await vi.waitFor(() => {
        expect(current()).toBe("help");
    });
});

test("a link scrolls the box and not the page, and moves focus", async () => {
    const { box, links, current } = await drawn({ offset: 20 });
    await vi.waitFor(() => {
        expect(links()).toHaveLength(4);
    });
    const push = vi.spyOn(history, "pushState").mockImplementation(() => {});

    links()[1]?.focus();
    await userEvent.keyboard("{Enter}");

    const heading = document.getElementById("toc-theme") as HTMLElement;
    await vi.waitFor(() => {
        expect(
            heading.getBoundingClientRect().top -
                box.getBoundingClientRect().top,
        ).toBeCloseTo(20, -1);
    });
    expect(document.activeElement).toBe(heading);
    expect(window.scrollY).toBe(0);
    expect(current()).toBe("theme");
    expect(push).toHaveBeenCalledWith(history.state, "", "#toc-theme");
    push.mockRestore();
});

test("it takes a list, and reads a container by selector", async () => {
    const { links, redraw } = await drawn({
        items: [
            { id: "toc-help", label: "Get help" },
            { id: "gone", label: "Not there" },
        ],
    });

    expect(links().map((link) => link.textContent)).toEqual([
        "Get help",
        "Not there",
    ]);
    redraw(
        <>
            <TableOfContents container="#by-selector" />
            <div id="by-selector">
                <h2 id="toc-only">Only</h2>
            </div>
        </>,
    );
    await vi.waitFor(() => {
        expect(links().map((link) => link.textContent)).toEqual(["Only"]);
    });
});

/** Gives the words of the links in `host`. */
const wordsOf = (host: HTMLElement): (string | null)[] =>
    [...host.querySelectorAll("a")].map((link) => link.textContent);

test("a container or parts that are not on the page list or mark nothing", async () => {
    const none = mount(<TableOfContents container="#nothing-here" />);
    const gone = mount(
        <TableOfContents items={[{ id: "gone", label: "Not there" }]} />,
    );
    // The time a wrong mark would need.
    await new Promise((resolve) => setTimeout(resolve, 100));

    expect(wordsOf(none.host)).toEqual([]);
    expect(wordsOf(gone.host)).toEqual(["Not there"]);
    expect(gone.host.querySelector("[aria-current]")).toBeNull();
});

test("without a box around the parts it scrolls the page, at once for less motion", async () => {
    const media = window.matchMedia.bind(window);
    const motion = vi
        .spyOn(window, "matchMedia")
        .mockImplementation((query) =>
            query.includes("reduced-motion") ? media("all") : media(query),
        );
    const push = vi.spyOn(history, "pushState").mockImplementation(() => {});
    const scroll = vi.spyOn(window, "scrollBy");
    const { host } = mount(
        <>
            <TableOfContents
                items={[
                    { id: "page-one", label: "One" },
                    { id: "page-two", label: "Two" },
                ]}
            />
            <div style={{ height: 300 }}>
                <h2 id="page-one">One</h2>
            </div>
            <div style={{ height: 3000 }}>
                <h2 id="page-two" tabIndex={0}>
                    Two
                </h2>
            </div>
        </>,
    );
    const current = (): string | null | undefined =>
        host.querySelector("[aria-current=location]")?.textContent;
    await vi.waitFor(() => {
        expect(current()).toBe("One");
    });

    await userEvent.click(host.querySelectorAll("a")[1] as HTMLElement);

    const heading = document.getElementById("page-two") as HTMLElement;
    expect(scroll).toHaveBeenCalledWith(
        expect.objectContaining({ behavior: "instant" }),
    );
    expect(heading.getBoundingClientRect().top).toBeCloseTo(0, -1);
    expect(document.activeElement).toBe(heading);
    expect(heading.tabIndex).toBe(0);
    expect(current()).toBe("Two");
    window.scrollTo(0, 0);
    motion.mockRestore();
    push.mockRestore();
    scroll.mockRestore();
});

test("a press for a new tab, or to a part that is gone, is left to the browser", async () => {
    const { host } = mount(
        <>
            <TableOfContents
                items={[
                    { id: "native-here", label: "Here" },
                    { id: "native-gone", label: "Gone" },
                ]}
            />
            <h2 id="native-here">Here</h2>
        </>,
    );
    const [here, gone] = [...host.querySelectorAll("a")];
    /** Presses a link, and says whether the browser may still follow it. */
    const follows = (link: Element, init: MouseEventInit = {}): boolean => {
        let left = false;
        const stop = (event: Event): void => {
            left = !event.defaultPrevented;
            event.preventDefault();
        };
        window.addEventListener("click", stop, { once: true });
        link.dispatchEvent(
            new MouseEvent("click", {
                bubbles: true,
                cancelable: true,
                ...init,
            }),
        );

        return left;
    };

    expect(follows(here as Element, { ctrlKey: true })).toBe(true);
    expect(follows(here as Element, { button: 1 })).toBe(true);
    expect(follows(gone as Element)).toBe(true);
});

test("the links follow the words and the levels of the headings", async () => {
    const tree = (Tag: "h2" | "h3", words: string) => (
        <>
            <TableOfContents container="#changing" />
            <div id="changing">
                <h2 id="change-first">First</h2>
                <Tag id="change-second">{words}</Tag>
            </div>
        </>
    );
    const { host, redraw } = mount(tree("h2", "Second"));
    const indent = (): string | undefined =>
        host.querySelectorAll("a")[1]?.style.paddingInlineStart;
    await vi.waitFor(() => {
        expect(wordsOf(host)).toEqual(["First", "Second"]);
    });

    redraw(tree("h2", "Renamed"));
    await vi.waitFor(() => {
        expect(wordsOf(host)).toEqual(["First", "Renamed"]);
    });
    redraw(tree("h3", "Renamed"));
    await vi.waitFor(() => {
        expect(indent()).toBe("1.25rem");
    });
});

test("the module takes the parts as two lists, also of different lengths", () => {
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    const { host } = mount(
        <TableOfContentsModule
            links={["One", "Two", "Three"]}
            hrefs={["#one"]}
        />,
    );

    expect(
        [...host.querySelectorAll("a")].map((link) =>
            link.getAttribute("href"),
        ),
    ).toEqual(["#one", "#", "#"]);
    expect(error).not.toHaveBeenCalled();
    error.mockRestore();
});

test("after a link, a later scroll and the way back mark what is read", async () => {
    const { box, links, current } = await drawn({ offset: 20 });
    await vi.waitFor(() => {
        expect(links()).toHaveLength(4);
    });
    const push = vi.spyOn(history, "pushState").mockImplementation(() => {});

    // The last part is too short to reach the top.
    await userEvent.click(links()[3] as HTMLElement);
    await vi.waitFor(() => {
        expect(box.scrollTop).toBe(box.scrollHeight - box.clientHeight);
    });
    await vi.waitFor(() => {
        expect(current()).toBe("help");
    });
    // A frame, in which the end of the glide is seen.
    await new Promise((done) => setTimeout(done, 50));
    box.scrollTop = 0;
    await vi.waitFor(() => {
        expect(current()).toBe("install");
    });

    // The first part cannot go as far down as the offset asks.
    box.scrollTop = 300;
    await userEvent.click(links()[0] as HTMLElement);
    await vi.waitFor(() => {
        expect(box.scrollTop).toBe(0);
    });
    await new Promise((done) => setTimeout(done, 50));
    box.scrollTop = 300;
    await vi.waitFor(() => {
        expect(current()).toBe("theme");
    });

    // Going back in the middle of the glide.
    await userEvent.click(links()[2] as HTMLElement);
    expect(current()).toBe("usage");
    box.scrollTo({ top: 0, behavior: "instant" });
    window.dispatchEvent(new PopStateEvent("popstate"));
    await vi.waitFor(() => {
        expect(current()).toBe("install");
    });
    push.mockRestore();
});

test("a press that scrolls nothing leaves the mark of a link", async () => {
    const { box, links, current } = await drawn({}, [250, 250, 60, 60]);
    await vi.waitFor(() => {
        expect(links()).toHaveLength(4);
    });
    const push = vi.spyOn(history, "pushState").mockImplementation(() => {});

    // The last two parts are both in view at the end of the box.
    await userEvent.click(links()[2] as HTMLElement);
    await vi.waitFor(() => {
        expect(box.scrollTop).toBe(box.scrollHeight - box.clientHeight);
    });
    for (const press of [
        () => userEvent.keyboard("{Shift}"),
        () => userEvent.click(document.body),
        () => box.dispatchEvent(new WheelEvent("wheel", { bubbles: true })),
    ]) {
        await press();
        // The time a wrong mark would need.
        await new Promise((done) => setTimeout(done, 100));
        expect(current()).toBe("usage");
    }

    box.scrollTop = 0;
    await vi.waitFor(() => {
        expect(current()).toBe("install");
    });
    push.mockRestore();
});

test("the same link again adds no entry to the history", async () => {
    const before = location.href;
    const { host } = mount(
        <>
            <TableOfContents items={[{ id: "größe", label: "Size" }]} />
            <h2 id="größe">Size</h2>
        </>,
    );
    const push = vi.spyOn(history, "pushState");
    const link = host.querySelector("a") as HTMLElement;

    await userEvent.click(link);
    await userEvent.click(link);

    expect(push).toHaveBeenCalledOnce();
    expect(decodeURIComponent(location.hash)).toBe("#größe");
    push.mockRestore();
    history.replaceState(history.state, "", before);
});

test("without a container it reads the whole page, and a change elsewhere keeps the links", async () => {
    const { host } = mount(
        <>
            <TableOfContents />
            <h2 id="whole-page">Anywhere</h2>
            <p>Words</p>
        </>,
    );
    await vi.waitFor(() => {
        expect(wordsOf(host)).toEqual(["Anywhere"]);
    });

    (host.querySelector("p") as HTMLElement).textContent = "Other words";
    // The time the page is read again.
    await new Promise((done) => setTimeout(done, 50));
    expect(wordsOf(host)).toEqual(["Anywhere"]);
});

test("a container that comes later, or is replaced as by the next page, is read", async () => {
    const view = (name: string | null) => (
        <>
            <TableOfContents container="#routed" />
            {name !== null && (
                <div id="routed" key={name}>
                    <h2 id={`routed-${name}`}>{name}</h2>
                </div>
            )}
        </>
    );
    const { host, redraw } = mount(view(null));
    // The time the page is read first.
    await new Promise((done) => setTimeout(done, 50));
    expect(wordsOf(host)).toEqual([]);

    for (const name of ["First", "Second"]) {
        redraw(view(name));
        await vi.waitFor(() => {
            expect(wordsOf(host)).toEqual([name]);
        });
    }
    redraw(view(null));
    await vi.waitFor(() => {
        expect(wordsOf(host)).toEqual([]);
    });
});

test("the title of a layer is no part of the page, but one of the layer it lists", async () => {
    const view = (open: boolean) => (
        <>
            <TableOfContents />
            <h2 id="layer-page">Page</h2>
            <Dialog open={open} modal={false}>
                <DialogContent>
                    <DialogTitle>Delete it?</DialogTitle>
                </DialogContent>
            </Dialog>
            <div role="dialog" id="layer-box">
                <TableOfContents container="#layer-box" />
                <h2 id="layer-help">Help</h2>
            </div>
        </>
    );
    const { host, redraw } = mount(view(false));
    const words = () =>
        [...host.querySelectorAll("nav")].map((nav) => wordsOf(nav));
    await vi.waitFor(() => {
        expect(words()).toEqual([["Page"], ["Help"]]);
    });

    redraw(view(true));
    // The time the page is read again.
    await new Promise((done) => setTimeout(done, 50));
    expect(words()).toEqual([["Page"], ["Help"]]);
});

test("parts of a given list that are drawn later are marked without a scroll", async () => {
    const view = (ready: boolean) => (
        <>
            <TableOfContents items={[{ id: "late-part", label: "Late" }]} />
            <div style={{ height: 200, overflow: "auto" }}>
                {ready && <h2 id="late-part">Late</h2>}
            </div>
        </>
    );
    const { host, redraw } = mount(view(false));
    // The time the page is read first.
    await new Promise((done) => setTimeout(done, 100));
    expect(host.querySelector("[aria-current]")).toBeNull();

    redraw(view(true));
    await vi.waitFor(() => {
        expect(host.querySelector("[aria-current]")?.textContent).toBe("Late");
    });
});
