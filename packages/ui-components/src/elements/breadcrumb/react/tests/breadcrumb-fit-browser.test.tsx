import { act, useEffect, useState, type ReactElement } from "react";
import { createRoot } from "react-dom/client";
import { expect, test, vi } from "vitest";
import { page, userEvent } from "vitest/browser";
import { draw, host } from "../../../../tests/core/draw.js";
import { mount } from "../../../../tests/mount.js";
import { stylePage } from "../../../../tests/style-page.js";
import { Link } from "../../../link/react/link.js";
import { breadcrumbPartClassName } from "../../core/breadcrumb-definition.js";
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbSeparator,
} from "../breadcrumb.js";

const steps = ["Home", "Documentation", "Components", "Navigation"];

/** Gives a box of this width with the trail in it, and the CSS of an app. */
function trail(
    width: number,
    onFollow?: (event: { preventDefault: () => void }) => void,
): { readonly box: HTMLElement; readonly visible: () => string[] } {
    const { host: box } = mount(
        <Breadcrumb>
            {steps.map((step, index) => (
                <BreadcrumbItem key={step} onClick={onFollow}>
                    {index > 0 && <BreadcrumbSeparator />}
                    <Link href={`#${step}`}>{step}</Link>
                </BreadcrumbItem>
            ))}
            <BreadcrumbItem>
                <BreadcrumbSeparator />
                <span aria-current="page">Breadcrumb</span>
            </BreadcrumbItem>
        </Breadcrumb>,
    );
    // The CSS is that of the classes in the page by now.
    act(() => {
        draw(box.innerHTML);
        host.replaceChildren(box);
        box.style.width = `${String(width)}px`;
    });

    return {
        box,
        visible: () =>
            [...box.querySelectorAll<HTMLElement>("nav > ol > li")]
                .filter((item) => item.offsetWidth > 0)
                .map((item) => item.innerText.replace(/\s|\//gu, "")),
    };
}

test("the steps after the first leave when there is no room, and come back when there is", async () => {
    const { box, visible } = trail(1200);
    await expect
        .poll(visible)
        .toEqual([
            "Home",
            "Documentation",
            "Components",
            "Navigation",
            "Breadcrumb",
        ]);

    box.style.width = "330px";
    await expect
        .poll(visible)
        .toEqual(["Home", "", "Navigation", "Breadcrumb"]);
    const list = box.querySelector("ol") as HTMLElement;
    expect(list.scrollWidth).toBeLessThanOrEqual(330);
    // One line, and not two.
    expect(list.offsetHeight).toBeLessThan(30);

    box.style.width = "120px";
    await expect.poll(visible).toEqual(["Home", "", "Breadcrumb"]);

    box.style.width = "1200px";
    await expect.poll(() => visible().length).toBe(5);
});

test("the button with three dots opens the steps that left, and following one follows the step itself", async () => {
    const onFollow = vi.fn((event: { preventDefault: () => void }) => {
        event.preventDefault();
    });
    const { visible } = trail(330, onFollow);
    await expect.poll(() => visible().length).toBe(4);

    await userEvent.click(page.getByRole("button", { name: "More pages" }));
    const menu = page.getByRole("dialog", { name: "More pages" });
    const links = menu.getByRole("link");
    await expect.poll(() => links.elements().length).toBe(2);
    expect(links.elements().map((link) => link.getAttribute("href"))).toEqual([
        "#Documentation",
        "#Components",
    ]);
    // A Typeset around the trail leaves these alone.
    expect(
        menu.element().querySelector(":is(ul, li):not([data-slot])"),
    ).toBeNull();
    // They have the look of the steps in the trail.
    for (const link of links.elements()) {
        expect([...link.classList]).toEqual(
            expect.arrayContaining(breadcrumbPartClassName("link").split(" ")),
        );
    }

    // A click with a key held is the browser's, and leaves the step alone.
    const second = links.elements()[1] as HTMLElement;
    second.addEventListener(
        "click",
        (event) => {
            if (event.ctrlKey) event.preventDefault();
        },
        { capture: true, once: true },
    );
    second.dispatchEvent(
        new MouseEvent("click", {
            bubbles: true,
            cancelable: true,
            ctrlKey: true,
        }),
    );
    expect(onFollow).not.toHaveBeenCalled();

    await userEvent.click(links.nth(1));
    expect(onFollow).toHaveBeenCalledOnce();
    await expect.poll(() => menu.elements().length).toBe(0);
});

test("a trail straight in a shadow root is drawn too", () => {
    const place = document.createElement("div");
    document.body.append(place);
    const shadow = place.attachShadow({ mode: "open" });
    const root = createRoot(shadow);
    act(() => {
        root.render(
            <Breadcrumb>
                <BreadcrumbItem>Home</BreadcrumbItem>
            </Breadcrumb>,
        );
    });
    expect(shadow.querySelector("li")?.textContent).toBe("Home");
    act(() => {
        root.unmount();
    });
    place.remove();
});

test("the current page stands out in the menu too", async () => {
    mount(
        <div style={{ width: 200 }}>
            <Breadcrumb>
                <BreadcrumbItem>
                    <Link href="#home">Home</Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Link href="#docs">Documentation</Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Link href="#parts" active>
                        Components
                    </Link>
                </BreadcrumbItem>
                <BreadcrumbItem>
                    <Link href="#next">Breadcrumb</Link>
                </BreadcrumbItem>
            </Breadcrumb>
        </div>,
    );
    await userEvent.click(page.getByRole("button", { name: "More pages" }));
    const links = page
        .getByRole("dialog", { name: "More pages" })
        .getByRole("link");
    await expect.poll(() => links.elements().length).toBe(2);
    expect(
        links.elements().map((link) => link.getAttribute("aria-current")),
    ).toEqual([null, "page"]);
});

/** Draws a trail of four steps. */
function Short(): ReactElement {
    return (
        <Breadcrumb>
            {steps.map((step, index) => (
                <BreadcrumbItem key={step}>
                    {index > 0 && <BreadcrumbSeparator />}
                    <Link href={`#${step}`}>{step}</Link>
                </BreadcrumbItem>
            ))}
        </Breadcrumb>
    );
}

/** How many steps of the trail in `host` are in view, without the three dots. */
const inView = (host: HTMLElement): number =>
    host.querySelectorAll("[data-slot=breadcrumb-item]:not([hidden])").length;

test("in a box that is drawn smaller, as a Dialog is while it opens, every step stays", async () => {
    const box = (scale: number): ReactElement => (
        <div style={{ display: "flex", scale: String(scale) }}>
            <Short />
        </div>
    );
    const { host, redraw } = mount(box(1));
    await stylePage();
    await expect.poll(() => inView(host)).toBe(4);

    redraw(box(0.9));
    expect(inView(host)).toBe(4);
});

test("beside words that take a part of the room, the trail settles at every width", async () => {
    const { host } = mount(
        <div style={{ display: "flex", width: 2000 }}>
            <Short />
            <p style={{ width: 700 }}>Words beside the trail</p>
        </div>,
    );
    await stylePage();
    await expect.poll(() => inView(host)).toBe(4);
    const row = host.firstElementChild as HTMLElement;
    const all = (host.querySelector("ol") as HTMLElement).offsetWidth + 700;

    // A trail that does not settle throws, as React stops its renders.
    for (let missing = 0; missing <= 80; missing += 5) {
        row.style.width = `${String(all - missing)}px`;
        await new Promise((done) => setTimeout(done, 30));
        expect(inView(host)).toBeGreaterThanOrEqual(2);
    }
});

test.each([0, 1])(
    "step %i hidden by a class takes no room, and the others stay",
    async (place) => {
        const { host } = mount(
            <div style={{ width: 900 }}>
                <Breadcrumb>
                    {steps.map((step, index) => (
                        <BreadcrumbItem
                            key={step}
                            className={index === place ? "hidden" : undefined}
                        >
                            <Link href={`#${step}`}>{step}</Link>
                        </BreadcrumbItem>
                    ))}
                </Breadcrumb>
            </div>,
        );
        await stylePage();
        // The time a wrong measure would need.
        await new Promise((done) => setTimeout(done, 50));

        expect(inView(host)).toBe(4);
        expect(host.querySelector("[data-slot=breadcrumb-more]")).toBeNull();
    },
);

test("the open menu stays as it is when the trail is drawn or measured again", async () => {
    const box = (width: number): ReactElement => (
        <div style={{ width }}>
            <Short />
        </div>
    );
    const { host, redraw } = mount(box(200));
    await stylePage();
    await userEvent.click(page.getByRole("button", { name: "More pages" }));
    const menu = page.getByRole("dialog", { name: "More pages" }).element();
    // The classes of the menu are on the page only now.
    await stylePage();
    const look = (): readonly [string, number] => [
        getComputedStyle(menu).opacity,
        menu.getAnimations().length,
    ];
    await expect.poll(look).toEqual(["1", 0]);

    redraw(box(200));
    expect(look()).toEqual(["1", 0]);

    redraw(box(195));
    // The resize is seen in the next frame.
    await new Promise((done) => requestAnimationFrame(done));
    await new Promise((done) => requestAnimationFrame(done));
    expect(look()).toEqual(["1", 0]);
    expect(inView(host)).toBe(2);
});

test.each([{ hidden: true }, { className: "hidden" }])(
    "a step that the app hides with %o is not in the menu, and takes no room",
    async (props) => {
        const box = (width: number): ReactElement => (
            <div style={{ width }}>
                <Breadcrumb>
                    {steps.map((step, index) => (
                        <BreadcrumbItem
                            key={step}
                            {...(index === 1 ? props : {})}
                        >
                            <Link href={`#${step}`}>{step}</Link>
                        </BreadcrumbItem>
                    ))}
                </Breadcrumb>
            </div>
        );
        const { host, redraw } = mount(box(900));
        await stylePage();
        const list = host.querySelector("ol") as HTMLElement;
        const shown = [0, 2, 3].map(
            (index) =>
                (list.children[index] as HTMLElement).getBoundingClientRect()
                    .width,
        );
        const needed = shown.reduce((sum, width) => sum + width + 8, -8);
        const more = (): Element | null =>
            host.querySelector("[data-slot=breadcrumb-more]");

        redraw(box(Math.ceil(needed)));
        await new Promise((done) => setTimeout(done, 50));
        expect(more()).toBeNull();

        redraw(box(Math.ceil(needed) - 10));
        await expect.poll(more).not.toBeNull();
        expect((list.children[1] as HTMLElement).offsetWidth).toBe(0);
        await userEvent.click(page.getByRole("button", { name: "More pages" }));
        const links = page
            .getByRole("dialog", { name: "More pages" })
            .getByRole("link");
        expect(links.elements().map((link) => link.textContent)).toEqual([
            "Components",
        ]);
    },
);

test.each([
    [
        "the one of the steps",
        <BreadcrumbSeparator key="mark" className="self-center">
            <svg />
        </BreadcrumbSeparator>,
        1,
    ],
    ["none when they have none", null, 0],
])("the mark before the three dots is %s", async (_, separator, count) => {
    const { host } = mount(
        <div style={{ width: 200 }}>
            <Breadcrumb>
                {steps.map((step, index) => (
                    <BreadcrumbItem key={step}>
                        {index > 0 && separator}
                        <Link href={`#${step}`}>{step}</Link>
                    </BreadcrumbItem>
                ))}
            </Breadcrumb>
        </div>,
    );
    await stylePage();
    const more = (): Element | null =>
        host.querySelector("[data-slot=breadcrumb-more]");
    await expect.poll(more).not.toBeNull();
    const marks = more()!.querySelectorAll("[data-slot=breadcrumb-separator]");

    expect(marks).toHaveLength(count);
    for (const mark of marks) {
        expect(
            mark.isEqualNode(
                host.querySelector("[data-slot=breadcrumb-item]:last-child > [data-slot=breadcrumb-separator]"),
            ),
        ).toBe(true);
    }
    expect(more()!.textContent).toBe("");
});

test("the mark before the three dots changes with the one of the steps", async () => {
    const { host } = mount(
        <div style={{ width: 200 }}>
            <Breadcrumb>
                {steps.map((step, index) => (
                    <BreadcrumbItem key={step}>
                        {index > 0 && <ChangingSeparator />}
                        <Link href={`#${step}`}>{step}</Link>
                    </BreadcrumbItem>
                ))}
            </Breadcrumb>
        </div>,
    );
    await stylePage();
    const mark = (): Element | null =>
        host.querySelector("[data-slot=breadcrumb-more] [data-slot=breadcrumb-separator]");
    await expect.poll(() => mark()?.textContent).toBe("/");

    act(() => {
        dispatchEvent(new Event("other-mark"));
    });
    await expect.poll(() => mark()?.textContent).toBe(">");
    expect(mark()?.className).toBe("other");
});

/** A separator that becomes another one by itself. */
function ChangingSeparator(): ReactElement {
    const [changed, setChanged] = useState(false);
    useEffect(() => {
        const change = (): void => {
            setChanged(true);
        };
        addEventListener("other-mark", change);

        return () => {
            removeEventListener("other-mark", change);
        };
    }, []);

    return (
        <BreadcrumbSeparator className={changed ? "other" : undefined}>
            {changed ? ">" : "/"}
        </BreadcrumbSeparator>
    );
}
