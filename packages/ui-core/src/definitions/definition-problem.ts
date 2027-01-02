/**
 * What is wrong with a Definition: what its types cannot say, such as a name
 * that is not well formed, and whether its Props, defaults and classes agree,
 * which the types see only when they know each name and value. A value of the
 * wrong type is not looked for.
 */

import type {
    ClassesType,
    ComponentDefinitionType,
    PartType,
    PropType,
} from "./definition.type.js";
import { partRules } from "./elements/part-rules.js";
import type { ElementPatternType } from "./elements/shared/element-pattern.type.js";
import {
    formatProblem,
    isBlankName,
    isNumberAllowed,
    describeNumberRule,
} from "./prop-rules.js";
import { isUnsafeUrl } from "./unsafe-url.js";

const componentNamePattern = /^[A-Z][A-Za-z0-9]*$/;
/** The name of a Part or a Prop. */
const partOrPropNamePattern = /^[a-z][A-Za-z0-9]*$/;
const partOrPropNameRule = "must have a name that starts with a lower-case letter and uses only letters and digits.";
/** A lower-case tag name; a custom element may have `-`, `.` and `_`. */
const tagNamePattern = /^[a-z][a-z0-9._-]*$/;
/** One lower-case ARIA role token, which may have hyphens (`doc-abstract`). */
const roleNamePattern = /^[a-z]+(-[a-z]+)*$/;
const enumValuePattern = /^[A-Za-z0-9_-]+$/;

/** The keys a Prop of each type may have, next to those every Prop may. */
const keysOfPropType: Readonly<Record<PropType["type"], readonly string[]>> = {
    text: ["format"],
    boolean: [],
    enum: ["values"],
    "text-list": ["format", "values"],
    number: ["min", "max", "whole"],
};

/** The first thing wrong with a Definition, or `undefined`. */
export function definitionProblem(
    definition: ComponentDefinitionType,
    pattern: ElementPatternType,
): string | undefined {
    const { name, description, parts, props, children } = definition;
    const partRule = partRules[definition.pattern];

    if (!componentNamePattern.test(name)) {
        return "name must start with a capital letter and use only letters and digits.";
    }
    if (description.trim() === "") return "description must not be empty.";
    if (
        children !== "any" &&
        (new Set(children).size !== children.length ||
            !children.every((child) => componentNamePattern.test(child)))
    ) {
        return 'children must be "any" or a list of Component names, each once.';
    }

    return (
        firstProblem(parts, partProblem) ??
        (parts.some((part) => partRule.matches(part))
            ? undefined
            : partRule.message) ??
        firstProblem(props, propProblem) ??
        namePropProblem(definition, pattern) ??
        classesProblem(props, definition.classes)
    );
}

/** The first problem `problemOf` finds in a list, or `undefined`. */
function firstProblem<Item>(
    items: readonly Item[],
    problemOf: (item: Item) => string | undefined,
): string | undefined {
    for (const item of items) {
        const problem = problemOf(item);
        if (problem !== undefined) return problem;
    }

    return undefined;
}

/** What is wrong with the name, tag or role of one Part, or `undefined`. */
function partProblem(part: PartType): string | undefined {
    if (!partOrPropNamePattern.test(part.name)) {
        return `Part "${part.name}" ${partOrPropNameRule}`;
    }
    if (!tagNamePattern.test(part.element)) {
        return `Part "${part.name}" element must be a lower-case tag name such as "h1" or "my-card".`;
    }
    if (part.role !== undefined && !roleNamePattern.test(part.role)) {
        return `Part "${part.name}" role must be one lower-case role such as "heading".`;
    }

    return undefined;
}

/** What is wrong with one Prop, or `undefined`. */
function propProblem(prop: PropType): string | undefined {
    const subject = `Prop "${prop.name}"`;
    if (!partOrPropNamePattern.test(prop.name)) {
        return `${subject} ${partOrPropNameRule}`;
    }

    const keys = [
        "name",
        "type",
        "required",
        "default",
        ...keysOfPropType[prop.type],
    ];
    const extra = Object.keys(prop).find((key) => !keys.includes(key));
    if (extra !== undefined) {
        return `${subject} has "${extra}", which a ${prop.type} Prop does not take.`;
    }

    if ("values" in prop) return valuesProblem(subject, prop);

    if (prop.type === "number") {
        // JSON has no infinity, so a page could not be checked against it.
        if (![prop.min ?? 0, prop.max ?? 0].every(Number.isFinite)) {
            return `${subject} has a min or max that is not finite: leave it out for no limit.`;
        }

        const { min = -Infinity, max = Infinity } = prop;
        if ((prop.whole === true ? Math.ceil(min) : min) > max) {
            return `${subject} takes no value: nothing is ${describeNumberRule(prop)}.`;
        }
        if (
            prop.default !== undefined &&
            !isNumberAllowed(prop.default, prop)
        ) {
            return `${subject} default must be ${describeNumberRule(prop)}.`;
        }
    }

    if ("format" in prop && prop.format !== undefined) {
        const preset = [prop.default ?? []].flat();
        if (prop.format === "url") {
            return preset.some(isUnsafeUrl)
                ? `${subject} default is a URL that can run script.`
                : undefined;
        }
        const rule = formatProblem(preset, prop.format);
        return rule && `${subject} default must be ${rule}.`;
    }

    return undefined;
}

/**
 * What is wrong with the values or the default of a Prop that takes only
 * some, or `undefined`. The Agent card prints the values joined by `|`.
 */
function valuesProblem(
    subject: string,
    prop: Extract<PropType, { readonly values?: unknown }>,
): string | undefined {
    const { values = [] } = prop;
    if (values.length === 0) {
        return `${subject} needs at least one value.`;
    }

    for (const [at, value] of values.entries()) {
        if (values.indexOf(value) !== at) {
            return `${subject} repeats the value "${value}".`;
        }
        if (!enumValuePattern.test(value)) {
            return `${subject} has a value "${value}" that the Agent card cannot show.`;
        }
    }

    return [prop.default ?? []].flat().every((value) => values.includes(value))
        ? undefined
        : `${subject} default must be one of its values.`;
}

/**
 * What is wrong with the Prop that holds the accessible name, or `undefined`.
 * A pattern may fix which Prop that is. It is text and always has a value, so
 * a Page document can check the name.
 */
function namePropProblem(
    definition: ComponentDefinitionType,
    pattern: ElementPatternType,
): string | undefined {
    const given = definition.nameProp;
    const fixed = pattern.nameProp;
    if (fixed !== undefined && given !== undefined) {
        return `nameProp is not allowed: this pattern names its Node by "${fixed}".`;
    }

    const name = fixed ?? given;
    if (name === undefined) return unnamedPartProblem(definition);

    const prop = definition.props.find((item) => item.name === name);
    if (prop?.type === "text") {
        if (prop.required) return undefined;
        if (fixed === undefined && !isBlankName(prop.default ?? "")) {
            return undefined;
        }
    }

    return fixed === undefined
        ? `nameProp "${name}" must be a text Prop that is required or has a default that shows: it is the accessible name.`
        : `Prop "${name}" must be a required text Prop: it is the accessible name.`;
}

/**
 * The first Part that requires a name when no Prop always holds one, as a
 * problem, or `undefined`. Without a `nameProp`, a Page document reads the name
 * from the first required text Prop.
 */
function unnamedPartProblem({
    parts,
    props,
}: ComponentDefinitionType): string | undefined {
    const part = parts.find((item) => item.nameRequired === true);
    const isNamed = props.some((prop) => prop.type === "text" && prop.required);

    return part === undefined || isNamed
        ? undefined
        : `Part "${part.name}" requires a name, so a text Prop must be required or be the nameProp.`;
}

/**
 * What is wrong with the `classes`, or `undefined`. A Variant names an enum
 * Prop and has classes for exactly its values, and a rule names Variants and
 * their values.
 */
function classesProblem(
    props: readonly PropType[],
    classes: Required<ClassesType>,
): string | undefined {
    for (const [name, byValue] of Object.entries(classes.variants)) {
        const prop = props.find((item) => item.name === name);
        if (prop?.type !== "enum") {
            return `classes has the variant "${name}", which is not an enum Prop.`;
        }

        const given = Object.keys(byValue);
        const missing = prop.values.find((value) => !given.includes(value));
        if (missing !== undefined) {
            return `classes variant "${name}" is missing the value "${missing}".`;
        }

        const extra = given.find((value) => !prop.values.includes(value));
        if (extra !== undefined) {
            return `classes variant "${name}" has the value "${extra}", which is not a Variant value.`;
        }
    }

    const rules = [
        ...classes.conditionals.map(({ when }) => when),
        ...classes.skipBaseClasses,
    ].flatMap((when) => Object.entries(when));
    for (const [name, wanted] of rules) {
        const byValue = classes.variants[name];
        if (byValue === undefined) {
            return `classes has a rule for "${name}", which is not one of its variants.`;
        }

        const unknown = [wanted]
            .flat()
            .find((value) => !Object.hasOwn(byValue, value));
        if (unknown !== undefined) {
            return `classes has a rule for the value "${unknown}" of "${name}", which is not a Variant value.`;
        }
    }

    return undefined;
}
