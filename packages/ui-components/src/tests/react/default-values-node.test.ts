import { expect, test } from "vitest";
import * as components from "../../core.js";
import type { ComponentDefinitionType } from "linen-ui";

/** A `@defaultValue` in backticks, and the name of the Prop it is on. */
const documented =
    /@defaultValue `([^`]+)`(?:(?!\*\/)[\s\S])*\*\/\s*readonly "?([\w-]+)"?\?:/g;

/** The source of every element, by its path. */
const sources = Object.entries(
    import.meta.glob("../../{elements,modules}/*/react/*.tsx", {
        query: "?raw",
        import: "default",
        eager: true,
    }),
);

/** Files with Props that share the name of one in the Definition and not its default. */
const otherDefaults = [
    "/color-picker-gradient.tsx",
    "/date-picker.tsx",
    "/gradient-picker.tsx",
    "/gradient-picker-module.tsx",
    "/picker-field.tsx",
    "/sparkline.tsx",
];

/** The folder whose Props a Component takes over, when it declares none itself. */
const inherited: Readonly<Record<string, string>> = {
    "auto-complete": "input",
    "calendar-heatmap": "chart",
    "button-module": "button",
    "color-picker": "input",
    "date-time-picker": "input",
    drawer: "dialog",
    heatmap: "chart",
    "input-group": "input",
    kanban: "sortable",
    "liquid-heart": "toggle",
    "mask-input": "input",
    mention: "textarea",
    "navigation-menu-item": "navigation-menu",
    "number-input": "input",
    "password-input": "input",
    "phone-input": "input",
    "questionnaire-item": "questionnaire",
    select: "input",
    sheet: "dialog",
    "tags-input": "input",
    "time-picker": "input",
    "trace-item": "trace",
    "tree-select": "input",
};

/** Every Prop that has a default in its Definition. */
const defaults = Object.values(components)
    .filter(
        (value): value is ComponentDefinitionType =>
            typeof value === "object" && "schema" in value,
    )
    .flatMap(({ name, props }) =>
        props
            .filter((prop) => prop.default !== undefined)
            .map((prop) => ({
                component: name,
                name: prop.name,
                default: prop.default,
            })),
    );

test.each(defaults)(
    "$component documents the default of $name",
    ({ component, name, default: expected }) => {
        // Such as `button-group`, the folder of ButtonGroup.
        const folder = component.replace(/(?<=.)[A-Z]/g, "-$&").toLowerCase();
        const sourceOf = (of: string): string =>
            sources
                .filter(
                    ([path]) =>
                        // An item such as TabPanel is a file beside its element.
                        [
                            `/${of}/`,
                            `/${of}-module/`,
                            `/${of}.tsx`,
                            `/${of}-module.tsx`,
                        ].some((part) => path.includes(part)) &&
                        // Its `variant` is a job, and not that of a Button.
                        !(
                            of === "button" && path.includes("/button-module/")
                        ) &&
                        !otherDefaults.some(
                            (file) =>
                                file !== `/${of}.tsx` && path.endsWith(file),
                        ),
                )
                .map(([, source]) => source)
                .join("\n")
                // A choice that follows its group, or a label of a group, has no
                // default of its own.
                .replace(
                    /(?:Left out, it is the one of the group|The words over the group, which name it)\. \*\/\s*readonly \w+/g,
                    "",
                );
        const own = sourceOf(folder);
        const text =
            new RegExp(`readonly "?${name}"?\\?:`).test(own) ||
            inherited[folder] === undefined
                ? own
                : sourceOf(inherited[folder]);
        // More than one when a Part has the Prop too.
        const declared = [
            ...text.matchAll(/readonly "?([\w-]+)"?\?:(?! undefined)/g),
        ].filter(([, prop]) => prop === name);
        const values = [...text.matchAll(documented)]
            .filter(([, , prop]) => prop === name)
            .map(([, value = ""]): unknown => JSON.parse(value));

        expect(declared).not.toEqual([]);
        expect(values).toEqual(declared.map(() => expected));
    },
);

/** The source of every file of a Part, with those that only hold types. */
const reactSource = Object.values(
    import.meta.glob("../../{elements,modules}/*/react/*.{ts,tsx}", {
        query: "?raw",
        import: "default",
        eager: true,
    }),
).join("\n");

/**
 * What the type of a Part says is the default of a Prop. It follows the types it
 * names, but not one that an `Omit` takes the Prop out of.
 */
function defaultOf(type: string, prop: string): string | undefined {
    const own = new RegExp(
        `@defaultValue (.+)(?:(?!\\*/)[^])*\\*/\\s*readonly ${prop}\\?:`,
    ).exec(type);
    if (own !== null) return own[1];

    const kept = type.replace(/Omit<(?:[^<>]|<[^<>]*>)*>/g, (left) =>
        left.includes(`"${prop}"`) ? "" : left,
    );
    for (const [name] of kept.matchAll(/\b[A-Z]\w*Type\b/g)) {
        const named = new RegExp(
            `^(?:export )?type ${name}(?:<[^=]*>)? =([^]*?;)\\n(?=\\n|$)`,
            "m",
        ).exec(reactSource)?.[1];
        const found = named === undefined ? undefined : defaultOf(named, prop);
        if (found !== undefined) return found;
    }

    return undefined;
}

/** Every look and size that a Part gives the Component it draws. */
const given = [
    ...reactSource.matchAll(
        /^export function ([A-Z]\w*)(?:<\w+>)?\(([^]*?)\): React(?:Element|Node)[^]*?^\}/gm,
    ),
].flatMap(([code, part = "", props = ""]) =>
    // What stands before the Props of the caller is a default.
    [...code.matchAll(/<[A-Z]\w*([^<>]*?)\{\.\.\.props\}/g)].flatMap(
        ([, attributes = ""]) =>
            [...attributes.matchAll(/\b(variant|size)=("[\w-]+")/g)].map(
                ([, name = "", value = ""]) => ({
                    part,
                    name,
                    value,
                    props,
                }),
            ),
    ),
);

test.each(given)(
    "$part documents $value as its $name",
    ({ name, value, props }) => {
        expect(defaultOf(props, name)).toContain(`\`${value}\``);
    },
);

test("the Parts with a look or a size of their own are found", () => {
    const names = given.map(({ part }) => part);

    expect(names).toContain("ToastClose");
    expect(names).toContain("DataTableColumns");
});
