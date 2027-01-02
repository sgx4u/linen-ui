import { expect, test } from "vitest";
import { defineComponent } from "../define-component.js";
import {
    badgeInput,
    defineWith,
    buttonInput,
    dialogInput,
} from "./definition-inputs.js";

test("a Definition holds its Parts and Props as lists, in order", () => {
    const defined = defineWith(badgeInput(), {
        parts: {
            root: { element: "span", role: "status", nameRequired: true },
            icon: { element: "span" },
        },
        props: {
            label: { type: "text", required: true },
            steps: { type: "number", min: 1, max: 10, whole: true, default: 5 },
        },
    });

    expect(defined.parts).toEqual([
        { name: "root", element: "span", role: "status", nameRequired: true },
        { name: "icon", element: "span" },
    ]);
    expect(defined.props).toEqual([
        { name: "label", type: "text", required: true },
        {
            name: "steps",
            type: "number",
            min: 1,
            max: 10,
            whole: true,
            required: false,
            default: 5,
        },
    ]);
});

test("the schema says what each type of Prop takes", () => {
    const { schema } = defineWith(badgeInput(), {
        props: {
            label: { type: "text", required: true },
            title: { type: "text", default: "Untitled" },
            href: { type: "text", format: "url", required: true },
            links: { type: "text-list", format: "url" },
            tags: { type: "text-list", default: ["a"] },
            on: { type: "boolean" },
            off: { type: "boolean", default: false },
            tone: { type: "enum", values: ["calm", "bold"] },
            size: { type: "enum", values: ["sm", "md"], default: "md" },
            value: { type: "number" },
            steps: { type: "number", min: 1, max: 10, whole: true, default: 5 },
            low: { type: "number", max: 0, whole: false },
        },
    });
    const url = { type: "string", format: "uri-reference" };

    expect(schema).toEqual({
        $schema: "https://json-schema.org/draft/2020-12/schema",
        type: "object",
        properties: {
            label: { type: "string" },
            title: { type: "string", default: "Untitled" },
            href: url,
            links: { type: "array", items: url },
            tags: { type: "array", items: { type: "string" }, default: ["a"] },
            on: { type: "boolean" },
            off: { type: "boolean", default: false },
            tone: { type: "string", enum: ["calm", "bold"] },
            size: { type: "string", enum: ["sm", "md"], default: "md" },
            value: { type: "number" },
            steps: { type: "integer", minimum: 1, maximum: 10, default: 5 },
            low: { type: "number", maximum: 0 },
        },
        required: ["label", "href"],
        additionalProperties: false,
    });
});

test("what a spec leaves out is empty or absent", () => {
    const defined = defineComponent(badgeInput());

    expect(defined.classes).toEqual({
        base: "",
        variants: {},
        conditionals: [],
        skipBaseClasses: [],
    });
    expect(defined.children).toEqual([]);
    for (const key of ["nameProp", "heading", "needsParent", "catalog"]) {
        expect(Object.hasOwn(defined, key)).toBe(false);
    }
    const stated = defineWith(badgeInput(), {
        catalog: true,
        needsParent: false,
    });
    expect(Object.hasOwn(stated, "catalog")).toBe(false);
    expect(Object.hasOwn(stated, "needsParent")).toBe(false);
});

test("what a spec states is kept", () => {
    const input = buttonInput();
    const classes = {
        ...input.classes,
        conditionals: [
            { when: { variant: ["outline", "ghost"] }, apply: "shadow-none" },
        ],
        skipBaseClasses: [{ size: "sm" }],
    };
    const defined = defineWith(input, {
        children: ["Icon"],
        catalog: false,
        needsParent: true,
        classes,
    });

    expect(defined.classes).toEqual(classes);
    expect(defined.children).toEqual(["Icon"]);
    expect(defined.catalog).toBe(false);
    expect(defined.needsParent).toBe(true);
    expect(defineWith(input, { children: "any" }).children).toBe("any");
});

test("the classes may leave an enum Prop out", () => {
    const defined = defineWith(buttonInput(), {
        classes: { variants: { size: { sm: "", md: "", lg: "" } } },
    });

    expect(Object.keys(defined.classes.variants)).toEqual(["size"]);
});

test("a name Prop is text that is required or has a default", () => {
    const props = {
        value: { type: "text", required: true },
        label: { type: "text", default: "Level" },
    } as const;

    for (const nameProp of ["value", "label"] as const) {
        const defined = defineWith(badgeInput(), { props, nameProp });
        expect(defined.nameProp).toBe(nameProp);
    }
});

test("a dialog Part may be an alertdialog, and a link Part any element", () => {
    const alert = { element: "div", role: "alertdialog", nameRequired: true };
    const link = { element: "span", role: "link", nameRequired: true };

    expect(() =>
        defineWith(dialogInput(), { parts: { root: alert } }),
    ).not.toThrow();
    expect(() =>
        defineWith(buttonInput(), { pattern: "link", parts: { root: link } }),
    ).not.toThrow();
});
