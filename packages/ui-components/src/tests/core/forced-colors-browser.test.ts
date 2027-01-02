import { expect, onTestFinished, test } from "vitest";
import { cdp, userEvent } from "vitest/browser";
import {
    conversationMarkerClassName,
    drawerPartClassName,
    eventCalendarDotClassName,
    eventCalendarPartClassName,
    imageCropperHandleClassName,
    linkClassName,
    menuSeparatorClassName,
    separatorClassName,
    sidebarPartClassName,
    skeletonClassName,
    stepLineClassName,
    tableOfContentsPartClassName,
} from "../../core.js";
import { stylePage } from "../style-page.js";

/** Sends one command of the Chrome DevTools Protocol. */
type SendType = (
    method: "Emulation.setEmulatedMedia",
    params: { features: { name: string; value: string }[] },
) => Promise<unknown>;

/** Turns the high contrast of the system on or off. */
async function setForcedColors(value: "active" | "none"): Promise<void> {
    const session = cdp() as unknown as { readonly send: SendType };
    await session.send("Emulation.setEmulatedMedia", {
        features: [{ name: "forced-colors", value }],
    });
}

/** Each line that only a background color draws: its classes, and what draws it. */
const lines: readonly (readonly [
    name: string,
    classes: string,
    drawn?: "::before" | "::after",
])[] = [
    [
        "a Separator",
        separatorClassName({
            orientation: "horizontal",
            variant: "solid",
            size: "sm",
        }),
    ],
    [
        "a ConversationMarker, before its words",
        conversationMarkerClassName("divider"),
        "::before",
    ],
    [
        "a ConversationMarker, after its words",
        conversationMarkerClassName("divider"),
        "::after",
    ],
    ["a separator of a menu", menuSeparatorClassName()],
    [
        "a line after a step",
        stepLineClassName({ status: "coming", orientation: "vertical" }),
    ],
    [
        "a line after a step that is done",
        stepLineClassName({ status: "done", orientation: "horizontal" }),
    ],
    ["a mark of a TableOfContents", tableOfContentsPartClassName("mark")],
    ["a handle of a Drawer", drawerPartClassName("handleAcross"), "::before"],
    [
        "an upright handle of a Drawer",
        drawerPartClassName("handleUpright"),
        "::before",
    ],
    ...(["n", "s", "w", "e"] as const).map(
        (side) =>
            [
                `a handle ${side} of an ImageCropper`,
                imageCropperHandleClassName(side).mark,
            ] as const,
    ),
    ["the time now of an EventCalendar", eventCalendarPartClassName("nowLine")],
    [
        "the start of the time now of an EventCalendar",
        eventCalendarPartClassName("nowLine"),
        "::before",
    ],
    ["a dot of an EventCalendar", eventCalendarDotClassName("primary")],
];

test("every line that only a background color draws shows in forced colors", async () => {
    const drawn = lines.map(([name, classes, pseudo]) => {
        const element = document.createElement("div");
        element.className = classes;
        document.body.append(element);

        return { name, element, pseudo };
    });
    const page = document.createElement("div");
    page.style.backgroundColor = "Canvas";
    const links = (["dot", "bar"] as const).map((mark) => {
        const link = document.createElement("a");
        link.className = linkClassName({
            variant: "plain",
            size: "md",
            mark,
            markSide: "bottom",
            button: "none",
        });
        link.setAttribute("aria-current", "page");

        return {
            name: `a Link with a ${mark}`,
            element: link,
            pseudo: "::after",
        };
    });
    document.body.append(page, ...links.map(({ element }) => element));
    onTestFinished(async () => {
        await setForcedColors("none");
        document.body.replaceChildren();
    });
    await stylePage();
    await setForcedColors("active");

    const colorOf = (element: Element, pseudo?: string): string =>
        getComputedStyle(element, pseudo).backgroundColor;
    /** The names of the lines that have the color of the page, or none. */
    const hidden = (): string[] =>
        [...drawn, ...links]
            .filter(({ element, pseudo }) =>
                [colorOf(page), "rgba(0, 0, 0, 0)"].includes(
                    colorOf(element, pseudo),
                ),
            )
            .map(({ name }) => name);

    expect(matchMedia("(forced-colors: active)").matches).toBe(true);
    // Some lines fade to their color.
    await expect.poll(hidden).toEqual([]);
});

test("the line beside a Sidebar shows in forced colors while the pointer is on it", () => {
    expect(sidebarPartClassName("rail")).toContain("forced-colors:hover:after:bg-[CanvasText]");
});

test("a box that waits for its content has an outline in forced colors only, and keeps its size", async () => {
    const waiting = [
        ...(["pulse", "wave", "none"] as const).map((animation) =>
            skeletonClassName({ shape: "block", animation }),
        ),
        "shimmer-box h-24 w-full",
    ].map((classes) => {
        const box = document.createElement("div");
        box.className = classes;

        return box;
    });
    const button = document.createElement("button");
    button.className = "shimmer-box focus-visible:outline-3";
    const plain = document.createElement("button");
    plain.className = "shimmer-box";
    const own = document.createElement("div");
    own.className = "shimmer-box outline-4 outline-dashed";
    document.body.append(...waiting, button, plain, own);
    onTestFinished(async () => {
        await setForcedColors("none");
        document.body.replaceChildren();
    });
    await stylePage();

    /** The outline of an element, as its style and its width. */
    const outlineOf = (element: Element): string => {
        const { outlineStyle, outlineWidth } = getComputedStyle(element);

        return outlineStyle === "none"
            ? "none"
            : `${outlineStyle} ${outlineWidth}`;
    };
    const sizes = (): string[] =>
        waiting.map(
            (box) => `${String(box.offsetWidth)} ${String(box.offsetHeight)}`,
        );
    const before = sizes();
    expect(waiting.map(outlineOf)).toEqual(waiting.map(() => "none"));

    await setForcedColors("active");
    expect(waiting.map(outlineOf)).toEqual(waiting.map(() => "solid 1px"));
    expect(sizes()).toEqual(before);

    // An outline that something else draws wins.
    expect(outlineOf(own)).toBe("dashed 4px");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(button);
    expect(outlineOf(button)).toBe("solid 3px");
    await userEvent.keyboard("{Tab}");
    expect(document.activeElement).toBe(plain);
    expect(outlineOf(plain)).toMatch(/^auto/);
});
