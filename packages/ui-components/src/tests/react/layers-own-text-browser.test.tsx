import type { ReactElement } from "react";
import { expect, test } from "vitest";
import { userEvent } from "vitest/browser";
import { DropdownMenuItem } from "../../elements/dropdown-menu/react/dropdown-menu-item.js";
import { Progress } from "../../elements/progress/react/progress.js";
import { AutoCompleteModule } from "../../modules/auto-complete-module/react/auto-complete-module.js";
import { DateTimePickerModule } from "../../modules/date-time-picker-module/react/date-time-picker-module.js";
import { DialogModule } from "../../modules/dialog-module/react/dialog-module.js";
import { DrawerModule } from "../../modules/drawer-module/react/drawer-module.js";
import { DropdownMenuModule } from "../../modules/dropdown-menu-module/react/dropdown-menu-module.js";
import { HoverCardModule } from "../../modules/hover-card-module/react/hover-card-module.js";
import { InlineCitation } from "../../modules/inline-citation/react/inline-citation.js";
import { NavigationMenuModule } from "../../modules/navigation-menu-module/react/navigation-menu-module.js";
import { PopoverModule } from "../../modules/popover-module/react/popover-module.js";
import { SelectModule } from "../../modules/select-module/react/select-module.js";
import { SheetModule } from "../../modules/sheet-module/react/sheet-module.js";
import { TooltipModule } from "../../modules/tooltip-module/react/tooltip-module.js";
import { TourModule } from "../../modules/tour-module/react/tour-module.js";
import { mount } from "../mount.js";
import { stylePage } from "../style-page.js";

const words = "Many ordinary words that go on ".repeat(8);
const options = ["One", "Two"];

/** Where each layer is drawn: words with a look of their own. */
const around = "text-end text-2xl font-bold tracking-wider whitespace-nowrap uppercase italic";

/** The layers that open when their control gets the focus. */
const shownByFocus = new Set([
    "Tooltip",
    "HoverCard",
    "Progress",
    "InlineCitation",
]);

const layers: [string, ReactElement][] = [
    [
        "Tooltip",
        <TooltipModule key="a" label={words}>
            <button type="button">Field</button>
        </TooltipModule>,
    ],
    [
        "HoverCard",
        <HoverCardModule key="b" label="Field" href="/ada">
            {words}
        </HoverCardModule>,
    ],
    [
        "Popover",
        <PopoverModule key="c" title="Help" triggerLabel="Field">
            {words}
        </PopoverModule>,
    ],
    [
        "Dialog",
        <DialogModule key="d" title="Help" triggerLabel="Field">
            {words}
        </DialogModule>,
    ],
    [
        "Sheet",
        <SheetModule key="e" title="Help" triggerLabel="Field">
            {words}
        </SheetModule>,
    ],
    [
        "Drawer",
        <DrawerModule key="f" title="Help" triggerLabel="Field">
            {words}
        </DrawerModule>,
    ],
    [
        "DropdownMenu",
        <DropdownMenuModule key="g" label="Field">
            <DropdownMenuItem>Copy</DropdownMenuItem>
        </DropdownMenuModule>,
    ],
    ["Select", <SelectModule key="h" label="Field" options={options} />],
    [
        "AutoComplete",
        <AutoCompleteModule key="i" label="Field" options={options} />,
    ],
    ["DateTimePicker", <DateTimePickerModule key="j" label="Field" />],
    [
        "NavigationMenu",
        <NavigationMenuModule
            key="k"
            items={[
                {
                    label: "Field",
                    groups: [
                        { title: "Build", links: [{ label: "A", href: "/a" }] },
                    ],
                },
            ]}
        />,
    ],
    ["Tour", <TourModule key="l" titles={["Field"]} contents={[words]} />],
    [
        "InlineCitation",
        <InlineCitation
            key="m"
            label="Field"
            sources={[{ url: "https://react.dev", title: words }]}
        />,
    ],
    [
        "Progress",
        <Progress key="n" label="Field" value={1} details={["A: 1"]} />,
    ],
];

test.each(layers)(
    "the words of an open %s do not take the look of the words around it",
    async (name, field) => {
        mount(<div className={around}>{field}</div>);
        /** The open layer. The light of a Tour is open before its card. */
        const find = (): HTMLElement | undefined =>
            [
                ...document.querySelectorAll<HTMLElement>(":popover-open, dialog[open]"),
            ].at(-1);
        await stylePage();
        // Focus opens the ones about a control, and a press the others.
        await userEvent.tab();
        if (!shownByFocus.has(name)) {
            const isField = document.activeElement instanceof HTMLInputElement;
            await userEvent.keyboard(isField ? "{ArrowDown}" : "{Enter}");
        }
        await expect.poll(find).toBeDefined();
        await stylePage();

        const layer = find()!;
        for (const move of layer.getAnimations()) move.finish();
        const style = getComputedStyle(layer);
        expect({
            wraps: style.whiteSpace,
            size: style.fontSize,
            weight: style.fontWeight,
            align: style.textAlign,
            letters: style.textTransform,
            spacing: style.letterSpacing,
            slant: style.fontStyle,
        }).toEqual({
            wraps: "normal",
            size: "14px",
            weight: "400",
            align: name === "Tooltip" ? "center" : "start",
            letters: "none",
            spacing: "normal",
            slant: "normal",
        });

        // The layer and its arrow take their place again, now with their size.
        window.dispatchEvent(new Event("resize"));
        await expect.poll(() => layer.scrollWidth - layer.clientWidth).toBe(0);
    },
);
