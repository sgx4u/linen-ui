import { expect, test } from "vitest";
import { DefinitionError } from "../definition-error.js";
import type { ComponentSpecType, PropsSpecType } from "../definition.type.js";
import {
    badgeInput,
    defineWith,
    buttonInput,
    dialogInput,
    linkInput,
    type SpecPatchType,
} from "./definition-inputs.js";

/** A change to a spec, and what `defineComponent` then says. */
type CaseType = readonly [patch: SpecPatchType, detail: string];

/** A Badge with these Props. */
const props = (given: PropsSpecType): SpecPatchType => ({
    props: given,
});

/** A Badge with one Prop, `value`. */
const value = (prop: PropsSpecType[string]): SpecPatchType =>
    props({ value: prop });

const tone = { type: "enum", values: ["calm", "loud"] } as const;

test.each<CaseType>([
    [{ name: "badge" }, "name must start with a capital letter"],
    [{ name: "" }, "name must start with a capital letter"],
    [{ name: "myCard" }, "name must start with a capital letter"],
    [{ description: "  " }, "description must not be empty."],
    [{ children: ["Card", "Card"] }, "a list of Component names, each once."],
    [{ children: ["card"] }, "a list of Component names, each once."],
    [{ parts: {} }, "the static pattern needs at least one Part."],
    [
        { parts: { Root: { element: "span" } } },
        'Part "Root" must have a name that starts with a lower-case letter and uses only letters and digits.',
    ],
    [
        { parts: { "close-button": { element: "span" } } },
        'Part "close-button" must have a name that starts with a lower-case letter and uses only letters and digits.',
    ],
    [
        props({ Label: { type: "text" } }),
        'Prop "Label" must have a name that starts with a lower-case letter and uses only letters and digits.',
    ],
    [
        props({ "aria-label": { type: "text" } }),
        'Prop "aria-label" must have a name that starts with a lower-case letter and uses only letters and digits.',
    ],
    [
        value({ type: "enum", values: [] }),
        'Prop "value" needs at least one value.',
    ],
    [
        value({ type: "enum", values: ["a", "b", "a"] }),
        'Prop "value" repeats the value "a".',
    ],
    [
        value({ type: "enum", values: ["a", "b c"] }),
        'Prop "value" has a value "b c" that the Agent card cannot show.',
    ],
    [
        value({ type: "enum", values: [""] }),
        'Prop "value" has a value "" that the Agent card cannot show.',
    ],
    [
        value({ type: "enum", values: ["a"], default: "b" }),
        'Prop "value" default must be one of its values.',
    ],
    [
        value({ type: "text-list", values: [] }),
        'Prop "value" needs at least one value.',
    ],
    [
        value({ type: "text-list", values: ["a"], default: ["a", "b"] }),
        'Prop "value" default must be one of its values.',
    ],
    [
        value({ type: "number", min: 5, max: 1 }),
        'Prop "value" takes no value: nothing is a number from 5 to 1.',
    ],
    [
        value({ type: "number", max: Number.POSITIVE_INFINITY }),
        'Prop "value" has a min or max that is not finite: leave it out for no limit.',
    ],
    [
        value({ type: "number", min: Number.NaN }),
        'Prop "value" has a min or max that is not finite: leave it out for no limit.',
    ],
    [
        value({ type: "number", whole: true, min: 0.5, max: 0.7 }),
        "nothing is a whole number from 0.5 to 0.7.",
    ],
    [
        value({ type: "number", default: Number.NaN }),
        'Prop "value" default must be a number.',
    ],
    [
        value({ type: "number", min: 0, max: 10, default: 11 }),
        'Prop "value" default must be a number from 0 to 10.',
    ],
    [
        value({ type: "number", min: 2, whole: true, default: 2.5 }),
        'Prop "value" default must be a whole number from 2.',
    ],
    [
        value({ type: "number", min: 2, default: 1 }),
        'Prop "value" default must be a number from 2.',
    ],
    [
        value({ type: "number", max: 3, default: 4 }),
        'Prop "value" default must be a number up to 3.',
    ],
    [
        value({ type: "text", format: "url", default: "javascript:x" }),
        'Prop "value" default is a URL that can run script.',
    ],
    [
        value({
            type: "text-list",
            format: "url",
            default: ["/a", "vbscript:x"],
        }),
        'Prop "value" default is a URL that can run script.',
    ],
    [
        value({ type: "text", format: "date-time", default: "2030-01-31" }),
        'Prop "value" default must be a date-time, such as "2030-01-31T09:00:00Z".',
    ],
    [
        value({ type: "text", format: "locale", default: "en_US" }),
        'Prop "value" default must be a locale, such as "en-US".',
    ],
    [
        { nameProp: "hint", props: { hint: { type: "text", default: " " } } },
        'nameProp "hint" must be a text Prop that is required or has a default that shows',
    ],
    [
        { nameProp: "hint", props: { hint: { type: "text" } } },
        'nameProp "hint" must be a text Prop that is required or has a default that shows',
    ],
    [{ nameProp: "none" }, 'nameProp "none" must be a text Prop'],
    [
        { classes: { variants: { label: { a: "" } } } },
        'classes has the variant "label", which is not an enum Prop.',
    ],
    [
        { classes: { variants: { none: { a: "" } } } },
        'classes has the variant "none", which is not an enum Prop.',
    ],
    [
        { props: { tone }, classes: { variants: { tone: { calm: "" } } } },
        'classes variant "tone" is missing the value "loud".',
    ],
    [
        {
            props: { tone },
            classes: { variants: { tone: { calm: "", loud: "", big: "" } } },
        },
        'classes variant "tone" has the value "big", which is not a Variant value.',
    ],
    [
        {
            classes: {
                conditionals: [{ when: { tone: "calm" }, apply: "" }],
            },
        },
        'classes has a rule for "tone", which is not one of its variants.',
    ],
    [
        {
            props: { tone },
            classes: {
                variants: { tone: { calm: "", loud: "" } },
                conditionals: [{ when: { tone: ["calm", "big"] }, apply: "" }],
            },
        },
        'classes has a rule for the value "big" of "tone", which is not a Variant value.',
    ],
    [
        {
            props: { tone },
            classes: {
                variants: { tone: { calm: "", loud: "" } },
                skipBaseClasses: [{ tone: "calm" }, { tone: "toString" }],
            },
        },
        'classes has a rule for the value "toString" of "tone", which is not a Variant value.',
    ],
])("a Badge with %j is rejected", (patch, detail) => {
    /** Defines the changed Badge. */
    const attempt = () => defineWith(badgeInput(), patch);

    expect(attempt).toThrow(DefinitionError);
    expect(attempt).toThrow(
        `Component "${patch.name ?? "Badge"}" ${detail.startsWith("the") ? detail : ""}`,
    );
    expect(attempt).toThrow(detail);
});

test("the error holds the name of the rejected Component", () => {
    expect(() => defineWith(badgeInput(), { description: "" })).toThrow(
        expect.objectContaining({
            name: "DefinitionError",
            componentName: "Badge",
        }),
    );
});

test("a Prop has only the keys of its type", () => {
    const limited = { type: "text", min: 0 } as const;
    const listed = { type: "boolean", values: ["a"] } as const;
    const textValues = { type: "text", values: ["a"] } as const;
    const url = { type: "number", format: "url" } as const;

    for (const [prop, detail] of [
        [limited, 'Prop "a" has "min", which a text Prop does not take.'],
        [listed, 'Prop "a" has "values", which a boolean Prop does not take.'],
        [textValues, 'Prop "a" has "values", which a text Prop does not take.'],
        [url, 'Prop "a" has "format", which a number Prop does not take.'],
    ] as const) {
        expect(() => defineWith(badgeInput(), { props: { a: prop } })).toThrow(
            detail,
        );
    }
});

test("a default that is a date and time is fine", () => {
    const moment = "2030-01-31T09:00:00Z";
    for (const prop of [
        { type: "text", format: "date-time" },
        { type: "text", format: "date-time", default: moment },
        { type: "text-list", format: "date-time", default: [moment, moment] },
    ] as const) {
        expect(() => defineWith(badgeInput(), value(prop))).not.toThrow();
    }
});

test("a whole number between the limits is enough", () => {
    for (const limits of [
        { min: 0.5, max: 1.5 },
        { min: 1, max: 1 },
        { min: 0.5 },
        { max: 0.7 },
    ]) {
        const prop = { type: "number", whole: true, ...limits } as const;

        expect(() => defineWith(badgeInput(), value(prop))).not.toThrow();
    }
});

test("a number default may be either limit", () => {
    for (const preset of [1, 5]) {
        const prop = { type: "number", min: 1, max: 5 } as const;

        expect(() =>
            defineWith(badgeInput(), value({ ...prop, default: preset })),
        ).not.toThrow();
    }
});

test("an enum value is letters, digits, hyphens and underscores", () => {
    const values = ["2xl", "space-between", "a_b", "XL"];

    expect(() =>
        defineWith(badgeInput(), value({ type: "enum", values })),
    ).not.toThrow();
});

test("a Part has a lower-case tag name and one lower-case role", () => {
    /** Defines a Badge whose only Part has this element and role. */
    const make = (element: string, role?: string) => () =>
        defineWith(badgeInput(), {
            parts: { root: { element, ...(role ? { role } : {}) } },
        });

    for (const element of ["h1", "x-y.z", "x_y", "my-el.v2"]) {
        expect(make(element)).not.toThrow();
    }
    for (const role of ["heading", "doc-abstract", "a-b-c"]) {
        expect(make("div", role)).not.toThrow();
    }
    for (const element of [
        "",
        "H1",
        "myCard",
        " h1 ",
        "h 1",
        "1h",
        "-a",
        "my!",
    ]) {
        expect(make(element)).toThrow('Part "root" element must be a lower-case tag name such as "h1" or "my-card".');
    }
    for (const role of [" ", "Heading", "a b", "h1", "a--b", "a-", "-a"]) {
        expect(make("div", role)).toThrow('Part "root" role must be one lower-case role such as "heading".');
    }
});

const buttonPart = 'the button pattern needs a Part with element "button", role "button", and a required accessible name.';
const linkPart = 'the link pattern needs a Part with element "a" or role "link", and a required accessible name.';
const dialogPart = 'the dialog pattern needs a Part with role "dialog" or "alertdialog" and a required title.';

test.each<[ComponentSpecType, SpecPatchType, string]>([
    [
        buttonInput(),
        { parts: { root: { element: "button", role: "button" } } },
        buttonPart,
    ],
    [
        buttonInput(),
        { parts: { root: { element: "button", nameRequired: true } } },
        buttonPart,
    ],
    [
        buttonInput(),
        {
            parts: {
                root: { element: "div", role: "button", nameRequired: true },
            },
        },
        buttonPart,
    ],
    [
        linkInput(),
        { parts: { root: { element: "a", role: "link" } } },
        linkPart,
    ],
    [
        linkInput(),
        { parts: { root: { element: "div", nameRequired: true } } },
        linkPart,
    ],
    [
        dialogInput(),
        { parts: { root: { element: "div", role: "dialog" } } },
        dialogPart,
    ],
    [
        dialogInput(),
        {
            parts: {
                root: { element: "div", role: "button", nameRequired: true },
            },
        },
        dialogPart,
    ],
])("$pattern: %j is rejected", (input, patch, detail) => {
    expect(() => defineWith(input, patch)).toThrow(
        `Component "${input.name}" ${detail}`,
    );
});

test("a static Part that requires a name needs a Prop that always holds one", () => {
    const parts = {
        root: { element: "div" },
        picture: { element: "svg", role: "img", nameRequired: true },
    };
    /** Defines a Badge with that Part and these Props. */
    const make = (given: PropsSpecType, nameProp?: string) => () =>
        defineWith(badgeInput(), {
            parts,
            props: given,
            ...(nameProp === undefined ? {} : { nameProp }),
        });

    for (const given of [
        {},
        { label: { type: "text" } },
        { label: { type: "text", default: "Chart" } },
        { tags: { type: "text-list", required: true } },
        { tone: { ...tone, required: true } },
    ] as PropsSpecType[]) {
        expect(make(given)).toThrow('Component "Badge" Part "picture" requires a name, so a text Prop must be required or be the nameProp.');
    }
    expect(make({ label: { type: "text", required: true } })).not.toThrow();
    expect(
        make({ label: { type: "text", default: "Chart" } }, "label"),
    ).not.toThrow();
});

test("a pattern that names its Node needs that Prop as required text", () => {
    for (const [input, name] of [
        [buttonInput(), "label"],
        [linkInput(), "label"],
        [dialogInput(), "title"],
    ] as const) {
        /** Defines the spec with only these Props. */
        const make = (given: PropsSpecType) => () =>
            defineWith(input, { props: given, classes: {} });

        expect(
            make({ [name]: { type: "text", required: true } }),
        ).not.toThrow();
        for (const given of [
            {},
            { other: { type: "text", required: true } },
            { [name]: { type: "text" } },
            { [name]: { type: "text", default: "Go" } },
            { [name]: { type: "text-list", required: true } },
        ] as PropsSpecType[]) {
            expect(make(given)).toThrow(
                `Prop "${name}" must be a required text Prop: it is the accessible name.`,
            );
        }
        expect(() => defineWith(input, { nameProp: name })).toThrow(
            `nameProp is not allowed: this pattern names its Node by "${name}".`,
        );
    }
});
