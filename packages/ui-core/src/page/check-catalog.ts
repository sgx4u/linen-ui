/**
 * Checks the shape of a catalog before the Page document reads it. A
 * catalog is code the caller wrote, but it may be built from stored or
 * received data, so a part that is checked here and is wrong is a reason, not
 * a throw.
 */

import { elementPatterns } from "../definitions/elements/element-patterns.js";
import { isJsonValue } from "@sgx4u/json";
import { isStringList, isPlainObject } from "./json-values.js";

const invalid = "the catalog is not valid";

/**
 * The reason `catalog` does not have the shape of a `PageCatalogType`, or
 * `undefined` when it does. Each `components` entry is stored under its own
 * name.
 */
export function catalogProblem(catalog: unknown): string | undefined {
    if (!isPlainObject(catalog)) return invalid;

    const { components, children, tokens } = catalog;
    if (!isPlainObject(components) || !isPlainObject(children)) return invalid;
    if (tokens !== undefined && !isStringList(tokens)) return invalid;
    if (!Object.values(children).every(isStringList)) return invalid;

    return Object.entries(components).every(([key, entry]) =>
        isComponentEntry(key, entry),
    )
        ? undefined
        : invalid;
}

/**
 * Whether `entry` is a catalog entry whose name is `key`, the name it is
 * stored under.
 */
function isComponentEntry(key: string, entry: unknown): boolean {
    if (!isPlainObject(entry)) return false;
    if (entry["name"] !== key) return false;

    const { pattern, parts, styles, heading, nameProp, schema } = entry;
    if (typeof pattern !== "string") return false;
    if (!Object.hasOwn(elementPatterns, pattern)) return false;
    if (!Array.isArray(parts) || !parts.every(isPlainObject)) return false;
    if (styles !== undefined && !isStringList(styles)) return false;
    if (heading !== undefined && !isHeading(heading)) return false;
    if (!isPropsSchema(schema)) return false;

    return nameProp === undefined || isNameProp(nameProp, schema);
}

/** A name Prop is one of the schema's own string properties. */
function isNameProp(nameProp: unknown, schema: unknown): boolean {
    const properties = (schema as Record<string, unknown>)[
        "properties"
    ] as Record<string, unknown>;

    return (
        typeof nameProp === "string" &&
        Object.hasOwn(properties, nameProp) &&
        (properties[nameProp] as Record<string, unknown>)["type"] === "string"
    );
}

/** Whether `heading` has a Prop name and a map of levels or one level. */
function isHeading(heading: unknown): boolean {
    return (
        isPlainObject(heading) &&
        typeof heading["prop"] === "string" &&
        (isPlainObject(heading["levels"]) ||
            typeof heading["level"] === "number")
    );
}

/**
 * Whether `schema` has a map of usable properties and a list of required
 * keys.
 */
function isPropsSchema(schema: unknown): boolean {
    if (!isPlainObject(schema)) return false;

    const { properties, required } = schema;
    if (!isPlainObject(properties) || !isStringList(required)) return false;

    return Object.values(properties).every(isPropSchema);
}

/**
 * Whether one property of a schema has a usable enum, default and number
 * limits. The `items` of a list are not checked.
 */
function isPropSchema(property: unknown): boolean {
    if (!isPlainObject(property)) return false;

    const { enum: values, default: fallback, minimum, maximum } = property;
    if (values !== undefined && !isStringList(values)) return false;
    // A limit of a number Prop is a finite number.
    for (const limit of [minimum, maximum]) {
        if (limit !== undefined && !Number.isFinite(limit)) return false;
    }

    return fallback === undefined || isJsonValue(fallback);
}
