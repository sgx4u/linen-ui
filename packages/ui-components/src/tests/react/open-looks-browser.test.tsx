import type { ReactNode } from "react";
import {
    dropdownMenuItemProps,
    popoverProps,
    tooltipProps,
} from "../../core.js";
import { expect, test } from "vitest";
import { page, userEvent } from "vitest/browser";
import { DropdownMenuItem } from "../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { DropdownMenuModule } from "../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { PopoverModule } from "../../modules/popover-module/react/popover-module.js";
import { TooltipModule } from "../../modules/tooltip-module/react/tooltip-module.js";
import { mount } from "../mount.js";

/** The classes of what `selector` finds, for each of the trees in turn. */
function classesOf(trees: readonly ReactNode[], selector: string): string[] {
    const { redraw } = mount(null);

    return trees.map((tree) => {
        redraw(tree);
        const { className } = document.querySelector(selector) as HTMLElement;
        redraw(null);

        return className;
    });
}

/** Expects that no two of the looks are drawn with the same classes. */
function expectAllToDiffer(classes: readonly string[]): void {
    expect(classes.length).toBeGreaterThan(2);
    expect(new Set(classes).size).toBe(classes.length);
}

test("each shadow and each border of a Popover draws something else", () => {
    expectAllToDiffer(
        classesOf(
            popoverProps.shadow.values.map((shadow) => (
                <PopoverModule
                    key={shadow}
                    title="Tea"
                    shadow={shadow}
                    defaultOpen
                />
            )),
            "[role=dialog]",
        ),
    );
    expectAllToDiffer(
        classesOf(
            popoverProps.border.values.map((border) => (
                <PopoverModule
                    key={border}
                    title="Tea"
                    border={border}
                    defaultOpen
                />
            )),
            "[role=dialog]",
        ),
    );
});

test("each tone and each size of a DropdownMenuItem draws something else", async () => {
    mount(
        <DropdownMenuModule label="Teas">
            {dropdownMenuItemProps.tone.values.map((tone) => (
                <DropdownMenuItem key={tone} label={tone} tone={tone} />
            ))}
            {dropdownMenuItemProps.size.values.map((size) => (
                <DropdownMenuItem key={size} label={size} size={size} />
            ))}
        </DropdownMenuModule>,
    );
    await userEvent.click(page.getByRole("button", { name: "Teas" }));
    const classes = [...document.querySelectorAll("[role=menuitem]")].map(
        (item) => item.className,
    );
    const tones = dropdownMenuItemProps.tone.values.length;

    expectAllToDiffer(classes.slice(0, tones));
    expectAllToDiffer(classes.slice(tones));
});

test("each variant and each size of a Tooltip draws something else", async () => {
    const classes = async (tip: ReactNode): Promise<string> => {
        const { redraw } = mount(tip);
        await userEvent.tab();
        await expect.element(page.getByRole("tooltip")).toBeInTheDocument();
        const { className } = page.getByRole("tooltip").element();
        redraw(null);

        return className;
    };
    const drawn = { variant: [] as string[], size: [] as string[] };
    for (const variant of tooltipProps.variant.values) {
        drawn.variant.push(
            await classes(
                <TooltipModule label="Hot" variant={variant}>
                    <button type="button">Tea</button>
                </TooltipModule>,
            ),
        );
    }
    for (const size of tooltipProps.size.values) {
        drawn.size.push(
            await classes(
                <TooltipModule label="Hot" size={size}>
                    <button type="button">Tea</button>
                </TooltipModule>,
            ),
        );
    }

    expectAllToDiffer(drawn.variant);
    expectAllToDiffer(drawn.size);
});
