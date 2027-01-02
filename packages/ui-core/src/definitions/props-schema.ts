/**
 * Props become a JSON Schema. A Prop that is not in the Definition is
 * rejected by `additionalProperties: false`.
 */

import type {
    JsonSchemaPropertyType,
    JsonSchemaType,
    PropType,
} from "./definition.type.js";

/**
 * Builds the JSON Schema of the Props, with the required ones listed in Prop
 * order.
 */
export function propsSchema(props: readonly PropType[]): JsonSchemaType {
    return {
        $schema: "https://json-schema.org/draft/2020-12/schema",
        type: "object",
        properties: Object.fromEntries(
            props.map((prop) => [prop.name, propSchema(prop)]),
        ),
        required: props.filter((prop) => prop.required).map(({ name }) => name),
        additionalProperties: false,
    };
}

/** Builds the schema of one Prop. */
function propSchema(prop: PropType): JsonSchemaPropertyType {
    const preset = prop.default === undefined ? {} : { default: prop.default };

    if (prop.type === "boolean") return { type: "boolean", ...preset };
    if (prop.type === "enum") {
        return { type: "string", enum: prop.values, ...preset };
    }
    if (prop.type === "number") {
        return {
            type: prop.whole === true ? "integer" : "number",
            ...(prop.min === undefined ? {} : { minimum: prop.min }),
            ...(prop.max === undefined ? {} : { maximum: prop.max }),
            ...preset,
        };
    }

    // The schema names the format, where a reader expects it.
    const text: NonNullable<JsonSchemaPropertyType["items"]> = {
        type: "string",
        ...(prop.format === undefined
            ? {}
            : {
                  format: prop.format === "url" ? "uri-reference" : prop.format,
              }),
        ...("values" in prop ? { enum: prop.values } : {}),
    };

    return prop.type === "text"
        ? { ...text, ...preset }
        : { type: "array", items: text, ...preset };
}
