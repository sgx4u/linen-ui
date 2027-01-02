import { expect, expectTypeOf, test } from "vitest";
import { defineComponent } from "../define-component.js";
import type {
    ComponentDefinitionType,
    PropsOfType,
} from "../definition.type.js";
import type {
    JsonSchemaPropertyType,
    PartType,
    ClassesType,
    PropType,
} from "../index.js";

const buttonDefinition = defineComponent({
    name: "Button",
    description: "Starts an action.",
    pattern: "button",
    parts: { root: { element: "button", role: "button", nameRequired: true } },
    props: {
        label: { type: "text", required: true },
        disabled: { type: "boolean", default: false },
        variant: {
            type: "enum",
            values: ["primary", "outline", "ghost"],
            default: "primary",
        },
        size: { type: "enum", values: ["sm", "md", "lg"], default: "md" },
        tags: { type: "text-list" },
    },
    classes: {
        base: "inline-flex",
        variants: {
            variant: {
                primary: "bg-primary",
                outline: "border",
                ghost: "bg-transparent",
            },
            size: { sm: "h-8", md: "h-10", lg: "h-12" },
        },
    },
});

test("PropsOfType makes a required Prop a required key and types each Prop", () => {
    type ButtonPropsType = PropsOfType<typeof buttonDefinition>;

    expectTypeOf<ButtonPropsType>().toEqualTypeOf<{
        readonly label: string;
        readonly disabled?: boolean;
        readonly variant?: "primary" | "outline" | "ghost";
        readonly size?: "sm" | "md" | "lg";
        readonly tags?: readonly string[];
    }>();
});

test("PropsOfType types a number, and a list that takes only some texts", () => {
    const chart = defineComponent({
        name: "Chart",
        description: "Draws numbers.",
        pattern: "static",
        parts: { root: { element: "div" } },
        props: {
            height: { type: "number", required: true },
            sides: { type: "text-list", values: ["left", "right"] },
        },
        classes: {},
    });

    expectTypeOf<PropsOfType<typeof chart>>().toEqualTypeOf<{
        readonly height: number;
        readonly sides?: readonly ("left" | "right")[];
    }>();
});

test("a Definition is a ComponentDefinitionType, and its output keeps its shape", () => {
    expectTypeOf(buttonDefinition).toExtend<ComponentDefinitionType>();
    expect(buttonDefinition.props.map((prop) => prop.name)).toEqual([
        "label",
        "disabled",
        "variant",
        "size",
        "tags",
    ]);
});

/** Takes a call that only the types check: it is never made. */
const typed = (_call: () => unknown): void => undefined;

const base = {
    name: "Chip",
    description: "A chip.",
    pattern: "static",
    parts: { root: { element: "span" } },
} as const;

test("a classes variant must be an enum Prop", () => {
    typed(() =>
        defineComponent({
            ...base,
            props: { label: { type: "text" } },
            classes: {
                variants: {
                    // @ts-expect-error label is a text Prop, not an enum Prop
                    label: { a: "" },
                },
            },
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props: { tone: { type: "enum", values: ["a"] } },
            classes: {
                variants: {
                    // @ts-expect-error there is no Prop named weight
                    weight: { a: "" },
                },
            },
        }),
    );
});

test("a classes variant has exactly the values of its Prop", () => {
    const props = { tone: { type: "enum", values: ["a", "b"] } } as const;

    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {
                variants: {
                    // @ts-expect-error the value b has no classes
                    tone: { a: "" },
                },
            },
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {
                variants: {
                    tone: {
                        a: "",
                        b: "",
                        // @ts-expect-error c is not a value of tone
                        c: "",
                    },
                },
            },
        }),
    );
});

test("a rule of the classes names enum Props and their values", () => {
    const props = {
        label: { type: "text" },
        tone: { type: "enum", values: ["a", "b"] },
    } as const;
    const variants = { tone: { a: "", b: "" } };

    const defined = defineComponent({
        ...base,
        props,
        classes: {
            variants,
            conditionals: [{ when: { tone: ["a", "b"] }, apply: "p-1" }],
            skipBaseClasses: [{ tone: "a" }],
        },
    });
    expect(defined.classes.skipBaseClasses).toEqual([{ tone: "a" }]);

    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {
                variants,
                // @ts-expect-error c is not a value of tone
                conditionals: [{ when: { tone: "c" }, apply: "" }],
            },
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {
                variants,
                // @ts-expect-error label is a text Prop, not an enum Prop
                skipBaseClasses: [{ label: "a" }],
            },
        }),
    );
});

test("a default must suit the type of its Prop", () => {
    typed(() =>
        defineComponent({
            ...base,
            props: {
                // @ts-expect-error c is not one of the values
                tone: { type: "enum", values: ["a", "b"], default: "c" },
            },
            classes: {},
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props: {
                // @ts-expect-error a boolean default is true or false
                on: { type: "boolean", default: "yes" },
            },
            classes: {},
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props: {
                // @ts-expect-error a text default is a string
                title: { type: "text", default: 1 },
            },
            classes: {},
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props: {
                // @ts-expect-error a text list default is a list of strings
                tags: { type: "text-list", default: "a" },
            },
            classes: {},
        }),
    );

    const ok = defineComponent({
        ...base,
        props: { tags: { type: "text-list", default: ["a"] } },
        classes: {},
    });

    expect(ok.props).toHaveLength(1);
});

test("a heading may be a text Prop with one level", () => {
    const props = {
        title: { type: "text" },
        tone: { type: "enum", values: ["calm"] },
    } as const;
    const defined = defineComponent({
        ...base,
        props,
        classes: {},
        heading: { prop: "title", level: 3 },
    });

    expect(defined.heading).toEqual({ prop: "title", level: 3 });

    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {},
            // @ts-expect-error an enum Prop has levels, not one level
            heading: { prop: "tone", level: 3 },
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {},
            // @ts-expect-error 7 is not a heading level
            heading: { prop: "title", level: 7 },
        }),
    );
});

test("a heading names an enum Prop and keys its levels by that Prop's values", () => {
    const props = {
        as: { type: "enum", values: ["h1", "h2", "p"] },
        text: { type: "text" },
    } as const;

    const defined = defineComponent({
        ...base,
        props,
        classes: {},
        heading: { prop: "as", levels: { h1: 1, h2: 2 } },
    });

    expect(defined.heading).toEqual({ prop: "as", levels: { h1: 1, h2: 2 } });

    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {},
            // @ts-expect-error text is not an enum Prop
            heading: { prop: "text", levels: {} },
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {},
            // @ts-expect-error h3 is not a value of as
            heading: { prop: "as", levels: { h3: 3 } },
        }),
    );
});

test("the pattern is a checked name", () => {
    typed(() =>
        defineComponent({
            ...base,
            // @ts-expect-error menu is not an Accessibility pattern
            pattern: "menu",
            props: {},
            classes: {},
        }),
    );
});

test("a required Prop has no default, and a spec has no name of its own", () => {
    typed(() =>
        defineComponent({
            ...base,
            props: {
                // @ts-expect-error a required Prop cannot have a default
                label: { type: "text", required: true, default: "x" },
            },
            classes: {},
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            props: {
                // @ts-expect-error the key is the name
                label: { type: "text", name: "other" },
            },
            classes: {},
        }),
    );
    typed(() =>
        defineComponent({
            ...base,
            parts: {
                // @ts-expect-error the key is the name
                root: { element: "span", name: "other" },
            },
            classes: {},
            props: {},
        }),
    );
});

test("a heading level is from 1 to 6 at compile time", () => {
    const props = { as: { type: "enum", values: ["a", "b"] } } as const;

    typed(() =>
        defineComponent({
            ...base,
            props,
            classes: {},
            heading: {
                prop: "as",
                levels: {
                    a: 1,
                    // @ts-expect-error 7 is not a heading level
                    b: 7,
                },
            },
        }),
    );
});

test("the types a Definition mentions can be named from the entry", () => {
    expectTypeOf<
        ComponentDefinitionType["props"][number]
    >().toEqualTypeOf<PropType>();
    expectTypeOf<
        ComponentDefinitionType["schema"]["properties"][string]
    >().toEqualTypeOf<JsonSchemaPropertyType>();
    expectTypeOf<PartType>().toBeObject();
    expectTypeOf<ClassesType>().toBeObject();
});
