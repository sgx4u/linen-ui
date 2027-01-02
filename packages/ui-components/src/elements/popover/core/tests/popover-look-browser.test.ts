import { expect, test } from "vitest";
import { cn } from "linen-ui";
import { draw } from "../../../../tests/core/draw.js";
import { menuClassName } from "../../../dropdown-menu/core/dropdown-menu-definition.js";
import {
    optionLayerClassName,
    selectPartClassName,
} from "../../../select/core/select-definition.js";
import { actionDialClassName } from "../../../action-dial/core/action-dial-definition.js";
import { dialogClassName } from "../../../dialog/core/dialog-definition.js";
import { drawerClassName } from "../../../drawer/core/drawer-definition.js";
import { sheetClassName } from "../../../sheet/core/sheet-definition.js";
import { tooltipClassName } from "../../../tooltip/core/tooltip-definition.js";
import { popoverClassName } from "../popover-definition.js";

/** The space on the left and on the right of short words in an open layer. */
function spaceAround(className: string, dir: string): readonly number[] {
    const layer = draw(
        `<div dir="${dir}" data-target popover="manual" class="${className}"><div><span>Home</span></div></div>`,
    );
    layer.showPopover();
    const words = layer.querySelector("span")!;

    return [
        words.offsetLeft,
        layer.clientWidth - words.offsetLeft - words.offsetWidth,
    ];
}

test.each([
    ["Popover", popoverClassName()],
    ["menu", cn(popoverClassName(), menuClassName())],
])(
    "a %s with short words has space after them, also from right to left",
    (_, className) => {
        const [before, after] = spaceAround(className, "ltr");
        expect(after! - before!).toBeGreaterThan(40);

        const [left, right] = spaceAround(className, "rtl");
        expect(left! - right!).toBeGreaterThan(40);
    },
);

test("a class can take the minimum width off", () => {
    const [before, after] = spaceAround(
        cn(popoverClassName(), "min-w-0"),
        "ltr",
    );
    expect(Math.abs(after! - before!)).toBeLessThanOrEqual(1);
});

test("an option keeps the space of its check, so a list stays as wide with one chosen", () => {
    const text = `<span class="${selectPartClassName("text")}">A long option</span>`;
    const check = `<svg class="${selectPartClassName("check")}"></svg>`;
    const width = (content: string): number => {
        const layer = draw(
            `<div data-target popover="manual" class="${cn(popoverClassName(), optionLayerClassName(), "min-w-0")}"><div class="flex gap-2">${content}</div></div>`,
        );
        layer.showPopover();

        return layer.offsetWidth;
    };

    expect(width(text)).toBeGreaterThan(50);
    expect(width(text)).toBeCloseTo(width(text + check), 0);
});

const dialog = dialogClassName({ size: "md", padding: "md" });

test.each([
    ["Popover", "div", popoverClassName()],
    ["Tooltip", "span", tooltipClassName({ variant: "plain", size: "md" })],
    ["ActionDial", "ul", actionDialClassName("up")],
    ["Dialog", "dialog", dialog],
    [
        "Sheet",
        "dialog",
        cn(dialog, sheetClassName({ side: "end", size: "md" })),
    ],
    ["Drawer", "dialog", cn(dialog, drawerClassName({ side: "bottom" }))],
])(
    "a closed %s with a display class of the app is not on the page",
    (_, tag, className) => {
        for (const display of ["flex", "grid"]) {
            const layer = draw(
                `<${tag} data-target ${tag === "dialog" ? "" : 'popover="manual"'} class="${cn(className, display)}">Words</${tag}>`,
            );
            expect(getComputedStyle(layer).display).toBe("none");

            if (layer instanceof HTMLDialogElement) layer.showModal();
            else layer.showPopover();
            expect(getComputedStyle(layer).display).not.toBe("none");
        }
    },
);
