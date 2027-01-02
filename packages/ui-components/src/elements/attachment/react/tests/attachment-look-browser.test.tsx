import { renderToStaticMarkup } from "react-dom/server";
import { expect, test } from "vitest";
import { AttachmentModule } from "../../../../modules/attachment-module/react/attachment-module.js";
import { draw, host } from "../../../../tests/core/draw.js";
import { attachmentProps } from "../../core/attachment-definition.js";
import { AttachmentActions, AttachmentTitle } from "../attachment.js";

test.each([
    ["row", 12, 20],
    ["picture", 8, 20],
    ["compact", 6, 18],
] as const)(
    "a %s has %i pixels around it, an icon of %i and details a little smaller than its title",
    (layout, padding, icon) => {
        for (const state of attachmentProps.state.values) {
            draw(
                renderToStaticMarkup(
                    <AttachmentModule
                        layout={layout}
                        state={state}
                        title="report.pdf"
                        description="2 MB"
                    />,
                ),
            );
            const styleOf = (slot: string): CSSStyleDeclaration =>
                getComputedStyle(
                    host.querySelector(`[data-slot=attachment${slot}]`)!,
                );

            expect(styleOf("").padding).toBe(`${String(padding)}px`);
            expect(styleOf("-title").fontSize).toBe("14px");
            expect(styleOf("-description").fontSize).toBe("12px");
            // Only a file that is worked on has a light over its name.
            expect(styleOf("-title").animationName).toBe(
                state === "uploading" || state === "processing"
                    ? "animate-gradient"
                    : "none",
            );
            // A Loader is as big as the icon it takes the place of. It turns, so
            // its style is read and not its box.
            expect(
                getComputedStyle(
                    host.querySelector("[data-slot=loader]") ??
                        host.querySelector("svg")!,
                ).width,
            ).toBe(`${String(icon)}px`);
        }
    },
);

test("a name can be on its own", () => {
    draw(renderToStaticMarkup(<AttachmentTitle>report.pdf</AttachmentTitle>));

    expect(getComputedStyle(host.querySelector("p")!).animationName).toBe("none");
});

test("a long line about a failed file stays on one line, cut off", () => {
    draw(
        `<div style="width:240px">${renderToStaticMarkup(
            <AttachmentModule
                state="failed"
                title="report.pdf"
                description="The upload did not finish because the network was lost"
            />,
        )}</div>`,
    );
    const line = host.querySelector("[data-slot=attachment-description]")!;

    expect(line.getBoundingClientRect().height).toBe(16);
    expect(line.scrollWidth).toBeGreaterThan(line.clientWidth);
    expect(getComputedStyle(line).textOverflow).toBe("ellipsis");
});

test("the icon of a failed file is red, and of a waiting one muted", () => {
    /** The color of the icon in one state, and of a word with `className`. */
    const colors = (
        state: "ready" | "waiting" | "failed",
        className: string,
    ): readonly string[] => {
        draw(
            `${renderToStaticMarkup(<AttachmentModule state={state} title="report.pdf" />)}<b class="${className}"></b>`,
        );

        return ["svg", "b"].map(
            (selector) => getComputedStyle(host.querySelector(selector)!).color,
        );
    };

    for (const [state, className] of [
        ["ready", "text-foreground"],
        ["waiting", "text-muted-foreground"],
        ["failed", "text-danger-dark"],
    ] as const) {
        const [icon, word] = colors(state, className);
        expect(icon).toBe(word);
    }
});

test("the actions of a compact file are twice as far from its words as its icon", () => {
    draw(
        renderToStaticMarkup(
            <AttachmentModule layout="compact" title="report.pdf">
                <AttachmentActions className="ms-auto">
                    <button type="button">x</button>
                </AttachmentActions>
            </AttachmentModule>,
        ),
    );
    const [icon, words, button] = [
        "svg",
        "[data-slot=attachment-content]",
        "button",
    ].map((selector) =>
        host.querySelector(selector)!.getBoundingClientRect(),
    ) as [DOMRect, DOMRect, DOMRect];

    expect(words.left - icon.right).toBeCloseTo(6);
    expect(button.left - words.right).toBeCloseTo(12);
});
