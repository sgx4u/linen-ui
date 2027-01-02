import { createElement } from "react";
import { renderWithoutSlots } from "../../../../tests/render-without-slots.js";
import { missingPartComponents } from "linen-ui";
import { expect, test } from "vitest";
import * as entry0 from "../list-item.js";
import { ListItem } from "../list-item.js";
import {
    listItemClassName,
    listItemDefinition,
} from "../../core/list-item-definition.js";

/** What the Component's folder exports, as a copied folder does. */
const entry = { ...entry0 };

test("every Part of the Definition has a component", () => {
    expect(
        missingPartComponents(listItemDefinition, Object.keys(entry)),
    ).toEqual([]);
});

test("a ListItem renders its text, then its children", () => {
    /** The expected markup of a ListItem that holds `words`. */
    const li = (words: string) =>
        `<li class="${listItemClassName("default")}">${words}</li>`;

    expect(renderWithoutSlots(createElement(ListItem, null, "One"))).toBe(
        li("One"),
    );
    expect(renderWithoutSlots(createElement(ListItem, { text: "Two" }))).toBe(
        li("Two"),
    );
    expect(
        renderWithoutSlots(createElement(ListItem, { text: "Two" }, "more")),
    ).toBe(li("Two more"));
});

test("a ListItem takes a class and every Prop of an li", () => {
    expect(
        renderWithoutSlots(
            createElement(ListItem, { value: 10, className: "italic" }, "Ten"),
        ),
    ).toMatch(/^<li value="10" class="[^"]* italic">Ten<\/li>$/);
});
