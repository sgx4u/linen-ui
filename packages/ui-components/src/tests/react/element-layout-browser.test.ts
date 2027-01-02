import { createElement, createRef, type ReactElement } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { afterEach, beforeAll, expect, test, vi } from "vitest";
import { scrollAreaHintClassName } from "../../core.js";
import { AspectRatio } from "../../elements/aspect-ratio/react/aspect-ratio.js";
import { AttachmentModule } from "../../modules/attachment-module/react/attachment-module.js";
import { FileInputModule } from "../../modules/file-input-module/react/file-input-module.js";
import { Image } from "../../elements/image/react/image.js";
import { Link } from "../../elements/link/react/link.js";
import { ResizableModule } from "../../modules/resizable-module/react/resizable-module.js";
import { CalendarModule } from "../../modules/calendar-module/react/calendar-module.js";
import { ConversationMarkerIcon } from "../../elements/conversation-marker/react/conversation-marker.js";
import { Loader } from "../../elements/loader/react/loader.js";
import { ScrollArea } from "../../elements/scroll-area/react/scroll-area.js";
import {
    TableBody,
    TableCell,
    Table,
    TableRow,
} from "../../elements/table/react/table.js";
import { Text } from "../../elements/text/react/text.js";
import {
    Virtualizer,
    type VirtualizerHandleType,
} from "../../elements/virtualizer/react/virtualizer.js";
import { VisuallyHidden } from "../../elements/visually-hidden/react/visually-hidden.js";
import {
    renderPage,
    type PageRegistryType,
    type PageViewType,
} from "linen-ui/react";
import { createCompiler } from "../tailwind.js";

const host = document.createElement("div");
const style = document.createElement("style");
let compiler: Awaited<ReturnType<typeof createCompiler>>;
/** Takes what the last test drew off the page. */
let unmount = (): void => undefined;

beforeAll(async () => {
    compiler = await createCompiler();
    host.style.cssText = "width:300px;height:100px";
    document.head.append(style);
    document.body.append(host);

    return () => {
        style.remove();
        host.remove();
    };
});

afterEach(() => {
    unmount();
});

/** Draws `element` in a box of 300 by 100 pixels, with the CSS an app has. */
function draw(element: ReactElement): void {
    const root = createRoot(host);
    flushSync(() => {
        root.render(element);
    });
    unmount = () => {
        root.unmount();
    };
    updateCss();
}

/** Writes the CSS of the classes drawn now, some of which come after `draw`. */
function updateCss(): void {
    style.textContent = compiler.build(
        [...host.querySelectorAll("*")].flatMap((item) => [...item.classList]),
    );
}

test.each(["row", "column"] as const)(
    "the handle of a full Resizable in a %s stays in its box",
    (direction) => {
        draw(
            createElement(ResizableModule, {
                label: "Resize",
                direction,
                size: 100,
                children: ["One", "Two"],
            }),
        );
        const handle = host.querySelector("[role=separator]") as HTMLElement;
        const box = host.getBoundingClientRect();
        const { right, bottom, width, height } = handle.getBoundingClientRect();

        expect(right).toBeLessThanOrEqual(box.right);
        expect(bottom).toBeLessThanOrEqual(box.bottom);
        expect(Math.min(width, height)).toBe(1);
    },
);

test("hidden words in a panel do not make the page longer", () => {
    const long = createElement(
        "div",
        null,
        createElement("div", { style: { height: 5000 } }),
        // At the start of the line they would be past the edge of the page,
        // where nothing makes it longer.
        "Shown",
        createElement(VisuallyHidden, null, "Words"),
    );
    draw(
        createElement(ResizableModule, {
            label: "Resize",
            children: [long, long],
        }),
    );

    expect(document.documentElement.scrollHeight).toBeLessThan(5000);
});

test("a Virtualizer puts the item it scrolls to at the top of its box", async () => {
    const ref = createRef<VirtualizerHandleType>();
    draw(
        createElement(Virtualizer, {
            count: 100,
            itemSize: 20,
            ref,
            children: (index: number) =>
                createElement("p", { id: `row-${String(index)}` }),
        }),
    );
    // Safari gives a box that scrolls no tab stop of its own.
    expect(host.firstElementChild?.getAttribute("tabindex")).toBe("0");
    ref.current?.scrollToIndex(50);

    await vi.waitFor(() => {
        const item = host.querySelector("#row-50")?.parentElement;
        const box = item?.getBoundingClientRect();
        expect([box?.top, box?.height]).toEqual([
            host.getBoundingClientRect().top,
            20,
        ]);
    });
});

test("a hint of a ScrollArea is not drawn over what covers the area", async () => {
    draw(
        createElement(
            "div",
            { className: "relative size-full" },
            createElement("div", {
                id: "cover",
                className: "absolute inset-0 z-10",
            }),
            createElement(
                ScrollArea,
                { label: "Log", hints: true },
                createElement("div", { style: { height: 900 } }),
            ),
        ),
    );
    await vi.waitFor(() => {
        expect(host.querySelector("button")).not.toBeNull();
    });
    updateCss();
    const { left, bottom } = host.getBoundingClientRect();

    expect(document.elementFromPoint(left + 150, bottom - 10)?.id).toBe("cover");
});

test.each([
    ["vertical", ["bottom"]],
    ["horizontal", ["right"]],
    ["both", ["right", "bottom"]],
] as const)(
    "a %s ScrollArea hints only where it scrolls",
    async (orientation, edges) => {
        draw(
            createElement(
                ScrollArea,
                { label: "Log", orientation, hints: true },
                createElement("div", {
                    style: { width: "900px", height: "900px" },
                }),
            ),
        );

        await vi.waitFor(() => {
            expect(
                [...host.querySelectorAll("button")].map(
                    (hint) => hint.className,
                ),
            ).toEqual(edges.map((edge) => scrollAreaHintClassName(edge)));
        });
    },
);

test.each(["ltr", "rtl"])(
    "the hints of a ScrollArea leave its scrollbars free in %s",
    async (dir) => {
        draw(
            createElement(
                "div",
                { dir, className: "size-full" },
                createElement(
                    ScrollArea,
                    { label: "Log", hints: true },
                    createElement("div", {
                        style: { width: "900px", height: "900px" },
                    }),
                ),
            ),
        );
        const region = host.querySelector("[role=region]") as HTMLElement;
        region.scrollTo(dir === "rtl" ? -300 : 300, 300);
        await vi.waitFor(() => {
            expect(host.querySelectorAll("button")).toHaveLength(4);
        });
        updateCss();
        const bar = region.offsetWidth - region.clientWidth;
        expect(bar).toBeGreaterThan(0);

        const box = region.getBoundingClientRect();
        const start = box.left + (dir === "rtl" ? bar : 0);
        /** Checks how far the hints are from the sides the scrollbars leave. */
        const expectInset = (inset: number): void => {
            const edges = [...host.querySelectorAll("button")].map((hint) =>
                hint.getBoundingClientRect(),
            );
            expect(Math.min(...edges.map(({ left }) => left))).toBe(
                start + inset,
            );
            expect(Math.max(...edges.map(({ right }) => right))).toBe(
                start + region.clientWidth - inset,
            );
            expect(Math.min(...edges.map(({ top }) => top))).toBe(
                box.top + inset,
            );
            expect(Math.max(...edges.map(({ bottom }) => bottom))).toBe(
                box.top + region.clientHeight - inset,
            );
        };
        expectInset(0);
        // The focus ring is two pixels inside the region, and stays free.
        region.focus({ focusVisible: true } as FocusOptions);
        updateCss();
        expectInset(2);
        region.blur();
        // A press between two hints reaches the content.
        expect(document.elementFromPoint(box.left + 150, box.top + 45)).toBe(
            region.firstElementChild,
        );
    },
);

test.each([
    ["wide", 800, 400, "300x150"],
    ["small", 80, 60, "80x60"],
])(
    "a %s Image keeps its proportions, in a line that stretches too",
    async (_, width, height, size) => {
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        draw(
            createElement(
                "div",
                { className: "flex" },
                createElement(Image, { src: canvas.toDataURL(), alt: "A" }),
                createElement("div", { style: { height: "500px" } }),
            ),
        );
        const image = host.querySelector("img") as HTMLImageElement;
        await image.decode();
        const box = image.getBoundingClientRect();
        expect(`${String(box.width)}x${String(box.height)}`).toBe(size);
    },
);

test("a picture of an Attachment fills the box of the preview", async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 400;
    canvas.height = 100;
    draw(
        createElement(AttachmentModule, {
            title: "Photo",
            src: canvas.toDataURL(),
        }),
    );
    const image = host.querySelector("img") as HTMLImageElement;
    await image.decode();
    const box = image.getBoundingClientRect();
    expect([box.width, box.height]).toEqual([40, 40]);
});

test("a Table wider than its place can take focus, so the arrow keys scroll it", async () => {
    draw(
        createElement(
            Table,
            null,
            createElement(
                TableBody,
                null,
                createElement(
                    TableRow,
                    null,
                    ...Array.from({ length: 12 }, (_, index) =>
                        createElement(
                            TableCell,
                            { key: index },
                            `Column${String(index)}`,
                        ),
                    ),
                ),
            ),
        ),
    );
    const box = host.firstElementChild as HTMLElement;
    expect(box.scrollWidth).toBeGreaterThan(box.clientWidth);
    // Safari gives a box that scrolls no tab stop of its own.
    await vi.waitFor(() => {
        expect(box.getAttribute("tabindex")).toBe("0");
    });
});

const link = { label: "", href: "#a" };
const picture = {
    alt: "A",
    src: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='80' height='60'/%3E",
};

test.each([
    ["an Image", ["Link", "Image"], "inline-block 80x60"],
    ["a Text", ["Link", "Text"], "block 300x24"],
    [
        "an Image in an AspectRatio",
        ["AspectRatio", "Link", "Image"],
        "block 300x169",
    ],
])(
    "a Link around %s has the box on a page that it has in JSX",
    async (_, types, expected) => {
        const registry: PageRegistryType = {
            AspectRatio: (props) => createElement(AspectRatio, props),
            Link: (props) => createElement(Link, { ...link, ...props }),
            Image: () => createElement(Image, picture),
            Text: () => createElement(Text, { text: "Read more" }),
        };
        const written = types.reduceRight<ReactElement | undefined>(
            (child, type) =>
                createElement(registry[type] as PageViewType, null, child),
            undefined,
        ) as ReactElement;
        const { element } = renderPage({
            document: {
                root: "n0",
                nodes: Object.fromEntries(
                    types.map((type, at) => [
                        `n${String(at)}`,
                        {
                            id: `n${String(at)}`,
                            type,
                            props: {},
                            children:
                                at + 1 < types.length
                                    ? [`n${String(at + 1)}`]
                                    : [],
                        },
                    ]),
                ),
            },
            registry,
        });

        for (const drawn of [written, element]) {
            unmount();
            draw(drawn);
            await host.querySelector("img")?.decode();
            const anchor = host.querySelector("a") as HTMLElement;
            const { width, height } = anchor.getBoundingClientRect();
            expect(
                `${getComputedStyle(anchor).display} ${String(Math.round(width))}x${String(Math.round(height))}`,
            ).toBe(expected);
        }
    },
);

test("a Loader turns around its middle where the element around it sizes its icons", () => {
    draw(
        createElement(
            ConversationMarkerIcon,
            null,
            createElement(Loader, { className: "size-3.5" }),
        ),
    );
    updateCss();
    const box = host.querySelector("[data-slot=loader]") as HTMLElement;
    const mark = box.querySelector("svg") as SVGElement;
    expect(getComputedStyle(mark).width).toBe(`${String(box.offsetWidth)}px`);
});

test("the days that slide into a Calendar give the box around it no scrollbar", () => {
    draw(
        createElement(
            "div",
            { className: "w-max overflow-auto p-3" },
            createElement(CalendarModule, {
                label: "Day",
                defaultValue: "2027-01-12",
            }),
        ),
    );
    const box = host.firstElementChild as HTMLElement;
    flushSync(() => {
        host.querySelector<HTMLElement>("[data-slot=calendar-next]")?.click();
    });
    updateCss();
    const [slide] = (
        host.querySelector("tbody") as HTMLElement
    ).getAnimations();
    expect(slide).toBeDefined();
    slide?.pause();
    expect(box.scrollWidth).toBe(box.clientWidth);
});

test("a FileInput keeps its size and moves its icon while files are over it", async () => {
    draw(createElement(FileInputModule, { label: "Drop a report" }));
    const area = host.querySelector("[data-slot=file-input]") as HTMLLabelElement;
    area.style.transition = "none";
    const look = getComputedStyle(area);
    const before = look.backgroundColor;
    const height = area.offsetHeight;

    area.dispatchEvent(new DragEvent("dragenter", { bubbles: true }));
    await vi.waitFor(() => {
        expect(area.dataset["over"]).toBe("true");
    });
    updateCss();
    expect(look.borderStyle).toBe("dashed");
    expect(look.backgroundColor).not.toBe(before);
    expect(area.offsetHeight).toBe(height);
    const icon = getComputedStyle(area.querySelector("svg") as SVGElement);
    expect(icon.animationName).toBe("bounce");
    // They would take the drop from the field under them.
    expect(icon.pointerEvents).toBe("none");
    const title = area.querySelector("[data-slot=file-input-title]") as Element;
    expect(getComputedStyle(title).pointerEvents).toBe("none");
});

test("the scrollbars the browser draws follow the Theme", () => {
    style.textContent = compiler.build([]);
    const box = document.createElement("div");
    host.append(box);

    expect(getComputedStyle(box).colorScheme).toBe("light");
    host.classList.add("dark");
    expect(getComputedStyle(box).colorScheme).toBe("dark");

    host.classList.remove("dark");
    box.remove();
});
