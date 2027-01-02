/**
 * What a Node may hold: its Props, its accessible name and its style keys,
 * checked against the Catalog entry of its Component.
 */

import type { JsonSchemaType } from "../definitions/definition.type.js";
import { elementPatterns } from "../definitions/elements/element-patterns.js";
import {
    formatProblem,
    isBlankName,
    isNumberAllowed,
    describeNumberRule,
} from "../definitions/prop-rules.js";
import { isUnsafeUrl } from "../definitions/unsafe-url.js";
import { isStringList, ownValue, describeValue } from "./json-values.js";
import type { PageCatalogType, PageComponentType } from "./page-catalog.js";

/**
 * A shallow copy of `props` with the schema default of each Prop it does not
 * have. The values are shared, so a caller that keeps them copies them.
 */
export function withDefaults(input: {
    /** The Props schema of the Component. */
    readonly schema: JsonSchemaType;
    /** The Props the caller gave. */
    readonly props: Readonly<Record<string, unknown>>;
}): Record<string, unknown> {
    const { schema, props } = input;
    const next: Record<string, unknown> = { ...props };

    for (const [key, property] of Object.entries(schema.properties)) {
        if (Object.hasOwn(next, key) || property.default === undefined) {
            continue;
        }
        next[key] = property.default;
    }

    return next;
}

/**
 * Every reason `props` cannot be the Props of a Node of `component`: an
 * unknown Prop, a wrong value, a missing or blank accessible name, or a
 * missing required Prop. Empty when they can.
 */
export function propsProblems(input: {
    /** The Catalog entry of the Node. */
    readonly component: PageComponentType;
    /** All the Props the Node would hold. */
    readonly props: Readonly<Record<string, unknown>>;
}): string[] {
    const { component, props } = input;
    const problems: string[] = [];

    for (const [key, value] of Object.entries(props)) {
        const property = ownValue(component.schema.properties, key);
        if (property === undefined) {
            problems.push(`${component.name}.${key} is not a Prop`);
            continue;
        }

        const wrong = valueProblem(property, value);
        if (wrong !== undefined) {
            problems.push(`${component.name}.${key} ${wrong}`);
        }
    }

    const named = accessibleNameProp(component);
    if (named !== undefined) {
        // A Component draws the default of a Prop it is not given.
        const value =
            props[named] ?? component.schema.properties[named]?.default;
        if (typeof value !== "string" || isBlankName(value)) {
            const wanted =
                component.pattern === "dialog"
                    ? "a title"
                    : `an accessible name: write it in ${named}, even where no words show`;
            problems.push(`${component.name} needs ${wanted}`);
        }
    }

    for (const key of component.schema.required) {
        if (!Object.hasOwn(props, key)) {
            problems.push(`${component.name}.${key} is required`);
        }
    }

    return problems;
}

/**
 * The Prop that must hold a visible accessible name: the one the pattern
 * fixes, else the Definition's `nameProp`, else, when a Part requires a
 * name, the first required string Prop with no enum.
 */
function accessibleNameProp(component: PageComponentType): string | undefined {
    const fixed = elementPatterns[component.pattern].nameProp;
    if (fixed !== undefined) return fixed;
    if (component.nameProp !== undefined) return component.nameProp;

    const named = component.parts.some((part) => part.nameRequired === true);
    if (!named) return undefined;

    return component.schema.required.find((key) => {
        const property = ownValue(component.schema.properties, key);
        return (
            property !== undefined &&
            property.type === "string" &&
            property.enum === undefined
        );
    });
}

/**
 * The reason `value` does not fit the schema of one Prop, including a URL
 * that can run script and a text that does not have its format, or `undefined`.
 */
function valueProblem(
    property: JsonSchemaType["properties"][string],
    value: unknown,
): string | undefined {
    const wanted = expectedValue(property, value);
    if (wanted !== undefined) {
        return `expects ${wanted}, received ${describeValue(value)}`;
    }

    const format = property.format ?? property.items?.format;
    if (format === undefined) return undefined;

    const texts = [value].flat() as string[];
    if (format === "uri-reference") {
        return texts.some(isUnsafeUrl)
            ? "is a URL that can run script, which is not allowed"
            : undefined;
    }
    // An empty text turns off the shortcut a Prop has by default.
    if (format === "shortcut" && value === "" && property.default) {
        return undefined;
    }
    const rule = formatProblem(texts, format);

    return rule && `expects ${rule}, received ${describeValue(value)}`;
}

/** What one Prop takes, in words, when `value` is not that. */
function expectedValue(
    property: JsonSchemaType["properties"][string],
    value: unknown,
): string | undefined {
    const { type } = property;
    if (type === "array") {
        const texts = property.items?.enum;
        const isListed =
            isStringList(value) &&
            (texts === undefined ||
                value.every((text) => texts.includes(text)));

        return isListed ? undefined : `${texts?.join("|") ?? "string"}[]`;
    }
    if (type === "boolean") {
        return typeof value === "boolean" ? undefined : "boolean";
    }

    if (type === "number" || type === "integer") {
        const rule = {
            min: property.minimum,
            max: property.maximum,
            whole: type === "integer",
        };
        return isNumberAllowed(value, rule)
            ? undefined
            : describeNumberRule(rule);
    }

    if (typeof value !== "string") return "string";

    return property.enum === undefined || property.enum.includes(value)
        ? undefined
        : property.enum.join("|");
}

/**
 * A Token name in a group, such as `color.primary-dark`: what passes when the
 * catalog lists no Tokens. The group has no hyphen, so a class name such as
 * `gap-1.5` is not one.
 */
const groupedTokenPattern = /^[a-z][A-Za-z0-9]*(\.[A-Za-z0-9_-]+)+$/;

/**
 * Why a style key may not hold `value` on `component`, or `undefined`.
 * `null` removes a key, so it only needs an allowed key.
 */
export function styleProblem(input: {
    /** Holds the Token names, when it lists them. */
    readonly catalog: PageCatalogType;
    /** The catalog entry of the Node that is styled. */
    readonly component: PageComponentType;
    /** The style key. */
    readonly key: string;
    /** A Token name, or `null` to remove the key. */
    readonly value: unknown;
}): string | undefined {
    const { catalog, component, key, value } = input;
    if (!(component.styles ?? []).includes(key)) {
        return `${component.name}.${key} is not a style key`;
    }

    if (value === null) return undefined;

    if (typeof value === "string") {
        // A listed name counts whatever its shape, such as `radius`.
        if (catalog.tokens?.includes(value)) return undefined;
        if (groupedTokenPattern.test(value)) {
            return (
                catalog.tokens &&
                `${component.name}.${key} uses Token "${value}", which is not defined`
            );
        }
    }

    return `${component.name}.${key} expects a Token name or null, received ${describeValue(value)}`;
}
