import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { missingPartComponents } from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../table.js";
import {
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
} from "../table.js";
import {
    tableClassName,
    tableDefinition,
    tablePartClassName,
} from "../../core/table-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

const comfortable = tableClassName("comfortable");

const compact = tableClassName("compact");

test("every Part of the Definition has a component", () => {
    expect(missingPartComponents(tableDefinition, Object.keys(entry))).toEqual(
        [],
    );
});

test("a Table renders real table elements, and each header cell has a scope", () => {
    const html = renderWithoutSlots(
        createElement(
            Table,
            { density: "compact" },
            createElement(TableCaption, { id: "team" }, "Team"),
            createElement(
                TableHeader,
                null,
                createElement(
                    TableRow,
                    null,
                    createElement(TableHead, null, "Name"),
                    createElement(TableHead, null, "Role"),
                ),
            ),
            createElement(
                TableBody,
                null,
                createElement(
                    TableRow,
                    null,
                    createElement(TableCell, null, "Ada"),
                    createElement(TableCell, null, "Owner"),
                ),
            ),
            createElement(
                TableFooter,
                null,
                createElement(
                    TableRow,
                    null,
                    createElement(TableCell, null, "2"),
                    createElement(TableCell, null, "people"),
                ),
            ),
        ),
    );

    expect(html).toBe(
        `<div class="${compact}"><table class="w-full border-collapse">` +
            `<caption id="team" class="${tablePartClassName("caption", "compact")}">Team</caption>` +
            `<thead class="${tablePartClassName("header", "compact")}">` +
            `<tr class="${tablePartClassName("row", "compact")}">` +
            `<th class="${tablePartClassName("head", "compact")}" scope="col">Name</th>` +
            `<th class="${tablePartClassName("head", "compact")}" scope="col">Role</th>` +
            `</tr></thead>` +
            `<tbody class="${tablePartClassName("body", "compact")}">` +
            `<tr class="${tablePartClassName("row", "compact")}">` +
            `<td class="${tablePartClassName("cell", "compact")}">Ada</td>` +
            `<td class="${tablePartClassName("cell", "compact")}">Owner</td>` +
            `</tr></tbody>` +
            `<tfoot class="${tablePartClassName("footer", "compact")}">` +
            `<tr class="${tablePartClassName("row", "compact")}">` +
            `<td class="${tablePartClassName("cell", "compact")}">2</td>` +
            `<td class="${tablePartClassName("cell", "compact")}">people</td>` +
            `</tr></tfoot></table></div>`,
    );

    expect(html.match(/scope="col"/g)).toHaveLength(2);
    expect(comfortable).toContain("text-sm");
    expect(compact).toContain("text-xs");

    expect(renderWithoutSlots(createElement(Table, null, "Plain"))).toBe(
        `<div class="${comfortable}"><table class="w-full border-collapse">Plain</table></div>`,
    );

    createElement(Table, {
        // @ts-expect-error "wide" is not a density a Table can use
        density: "wide",
    });
});

test("a cell and a heading go to the side they are given", () => {
    const html = renderWithoutSlots(
        createElement(
            Table,
            null,
            createElement(
                TableBody,
                null,
                createElement(
                    TableRow,
                    null,
                    createElement(TableHead, { align: "center" }, "Tea"),
                    createElement(TableCell, { align: "end" }, "2"),
                ),
            ),
        ),
    );

    expect(html).toMatch(/<th [^>]*text-center/);
    expect(html).toMatch(/<td [^>]*text-end/);
});

test("a Part takes a class and a native Prop, and the box takes the class of the root", () => {
    const html = renderWithoutSlots(
        createElement(
            Table,
            { id: "order", className: "border" },
            createElement(TableCaption, { id: "name" }, "Order"),
            createElement(
                TableHeader,
                { className: "a" },
                createElement(
                    TableRow,
                    { className: "b" },
                    createElement(TableHead, { colSpan: 2, className: "c" }),
                ),
            ),
            createElement(
                TableBody,
                { className: "d" },
                createElement(
                    TableRow,
                    null,
                    createElement(TableHead, { scope: "row" }, "Tea"),
                    createElement(TableCell, { colSpan: 3, className: "e" }),
                ),
            ),
            createElement(TableFooter, { className: "f" }),
        ),
    );

    expect(html).toMatch(/^<div class="[^"]* border"><table id="order"/);
    expect(html).toContain('<caption id="name"');
    expect(html).toContain('scope="row"');
    expect(html).toContain('colSpan="3"');
    for (const own of ["a", "b", "c", "d", "e", "f"])
        expect(html).toMatch(new RegExp(`class="[^"]* ${own}"`));
});
