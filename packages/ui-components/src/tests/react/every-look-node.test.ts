import { createElement, type FunctionComponent } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { ComponentDefinitionType } from "linen-ui";
import * as core from "../../core.js";
import { expect, test } from "vitest";
import { AccordionItemModule } from "../../modules/accordion-module/react/accordion-item-module.js";
import { TimelineItemModule } from "../../modules/timeline-module/react/timeline-item-module.js";
import { nodeComponents } from "./node-components.js";

/** Every Component of the package, by its name. */
const elements = nodeComponents(
    import.meta.glob("../../{elements,modules}/*/react/*.tsx", {
        eager: true,
    }),
) as Record<string, FunctionComponent<Record<string, unknown>>>;

const section = createElement(AccordionItemModule, { title: "Tea" }, "Hot");
const step = createElement(TimelineItemModule, { status: "completed" });

/** The Props a Component needs before it draws anything of the Prop. */
const needed: Readonly<Record<string, Record<string, unknown>>> = {
    Accordion: { children: section },
    Sortable: { label: "Teas", options: ["Tea", "Mint"] },
    ActionBar: { label: "Teas", open: true, inline: true },
    AutoComplete: { options: ["Tea"] },
    Avatar: { name: "Ada" },
    Chart: {
        label: "Sales",
        columns: ["Month", "Sales"],
        rows: ["May", "1", "June", "3", "July", "2"],
    },
    CodeBlock: { code: "let a;" },
    DualListbox: { label: "Teas", options: ["Tea"] },
    EventCalendar: {
        defaultDate: "2026-05-12",
        titles: ["Tea"],
        starts: ["2026-05-12T09:00:00Z"],
    },
    FileTree: { label: "Files", files: ["src/a.ts"] },
    Gallery: { label: "Trip", pictures: ["/a.png", "/b.png"] },
    DescriptionList: { terms: ["Tea"], details: ["Black"] },
    Highlight: { text: "A tea", query: "tea" },
    KeyboardShortcut: { keys: "k" },
    "Link.markSide": { mark: "dot" },
    "ButtonModule.loaderPosition": { label: "Tea", loading: true },
    "Link.size": { button: "primary" },
    ImageCropper: { src: "/a.png", alt: "Tea" },
    MaskInput: { label: "Date", mask: "##/##" },
    OverflowList: { children: "Tea" },
    Pagination: { count: 3 },
    QrCode: { text: "Tea" },
    RadioGroup: { label: "Tea", options: ["Black"] },
    Select: { label: "Tea", options: ["Black"] },
    Sparkline: { label: "Tea", values: ["1", "3", "2"] },
    SignaturePad: { label: "Signature" },
    Table: { columns: ["Tea"], rows: ["Black"] },
    Tabs: { label: "Teas", tabs: ["Tea"] },
    Timeline: { children: step },
    TreeSelect: { label: "Teas", paths: ["Tea"] },
    ToggleGroup: { label: "Tea", options: ["Black"] },
};

/** Values that draw the same as another one. */
const alike: Readonly<Record<string, readonly string[]>> = {
    // It is the direction of the wheel, which draws nothing.
    "SmoothScroll.orientation": ["horizontal", "both"],
    // `auto` is `muted` at the start of the row.
    "Message.variant": ["muted"],
    // Both are in the layer, which opens in a browser alone.
    "TimePicker.view": ["stepper"],
};

/** Components that draw the Prop in a browser alone, such as once they are open. */
const later = [
    "ActionDial",
    "ColorPicker",
    "DropdownMenuItem",
    // The hands, once an emoji of one is in view.
    "EmojiPicker",
    // Once the picture has loaded.
    "ImageCropper",
    // Drawn inside a NavigationMenu alone, as the width of a closed panel.
    "NavigationMenuItem",
    "Popover",
    // Written by the clock of the visitor.
    "RelativeTime",
    // Moved by the browser once it is in view.
    "Reveal",
    "TextAnimate",
    "Tooltip",
    // Props of a Part, and not of the element.
    "Questionnaire",
    // Drawn inside a SidebarProvider alone.
    "Sidebar",
];

/** Every enum Prop with more than one value. */
const looks = Object.values(core)
    .filter(
        (value): value is ComponentDefinitionType =>
            typeof value === "object" &&
            "schema" in value &&
            !later.includes((value as ComponentDefinitionType).name),
    )
    .flatMap(({ name, props }) =>
        props.flatMap((prop) =>
            prop.type === "enum"
                ? [{ component: name, prop: prop.name, values: prop.values }]
                : [],
        ),
    );

test.each(looks)(
    "each $prop of $component draws something else",
    ({ component, prop, values }) => {
        const drawn = values.map((value) =>
            renderToStaticMarkup(
                createElement(
                    elements[component] as FunctionComponent<
                        Record<string, unknown>
                    >,
                    {
                        ...needed[component],
                        ...needed[`${component}.${prop}`],
                        [prop]: value,
                    },
                ),
            ),
        );
        const same = values.filter(
            (_, index) => drawn.indexOf(drawn[index] ?? "") !== index,
        );

        expect(same).toEqual(alike[`${component}.${prop}`] ?? []);
    },
);
