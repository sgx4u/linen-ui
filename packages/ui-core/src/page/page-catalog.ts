/**
 * The Catalog: which Components a Page document may hold and what each may
 * contain. It is built from Definitions, so nobody writes one by hand.
 */

import type {
    ComponentDefinitionType,
    HeadingType,
    JsonSchemaType,
    PatternNameType,
} from "../definitions/definition.type.js";
import { ownValue } from "./json-values.js";
import { PageError } from "./page-document.js";

/**
 * The slice of a Definition the Page document checks: its name, its
 * pattern, whether a Part requires an accessible name, the generated
 * Props schema, and which Prop values make it a heading.
 */
export type PageComponentType = {
    /** The Component name, the same as the key the entry is stored under. */
    readonly name: string;
    /**
     * The element pattern, such as `"button"` or `"static"`, which sets the
     * rules for nesting and the accessible name.
     */
    readonly pattern: PatternNameType;
    /**
     * One entry for each Part, saying whether it requires an accessible name.
     */
    readonly parts: readonly { readonly nameRequired?: boolean }[];
    /** The JSON Schema of the Props. */
    readonly schema: JsonSchemaType;
    /** The Prop that holds the accessible name, from the Definition. */
    readonly nameProp?: string;
    /**
     * The style keys `setStyle` may write.
     * @defaultValue none
     */
    readonly styles?: readonly string[];
    /**
     * Which values of which Prop make the Node a heading, and of what level.
     * @defaultValue never a heading
     */
    readonly heading?: HeadingType;
};

/** The Components a Page document may hold and what each may contain. */
export type PageCatalogType = {
    /** The entry of each Component, by name. */
    readonly components: Readonly<Record<string, PageComponentType>>;
    /**
     * The Component names each Component may hold, by name. A name with no
     * list holds nothing.
     */
    readonly children: Readonly<Record<string, readonly string[]>>;
    /**
     * Every Token name a style may use. When it is given, `setStyle`
     * rejects a name that is not in it. When it is left out, only the
     * shape is checked: a name in a group, such as `space.4`.
     */
    readonly tokens?: readonly string[];
};

/**
 * Makes the Catalog entry of a Definition, so a caller does not copy its
 * fields by hand.
 *
 * The entry is a deep copy, so changing it changes neither the Definition
 * nor `styles`. `styles` is the allow-list of style keys, which a
 * Definition does not carry.
 *
 * @example
 * const entry = pageComponent(definition, ["gap", "color"])
 * const catalog = {
 *     components: { [entry.name]: entry },
 *     children: {},
 * }
 * @see {@link pageCatalog} Builds a whole Catalog from Definitions.
 */
export function pageComponent(
    definition: ComponentDefinitionType,
    styles?: readonly string[],
): PageComponentType {
    // Nothing in the entry is shared with the Definition or with `styles`.
    return structuredClone({
        name: definition.name,
        pattern: definition.pattern,
        parts: definition.parts.map((part) =>
            part.nameRequired === true ? { nameRequired: true } : {},
        ),
        schema: definition.schema,
        ...(definition.nameProp === undefined
            ? {}
            : { nameProp: definition.nameProp }),
        ...(styles === undefined ? {} : { styles }),
        ...(definition.heading === undefined
            ? {}
            : { heading: definition.heading }),
    });
}

/** What a Catalog holds that Definitions do not say. */
export type PageCatalogOptionsType = {
    /** The style keys each Component allows, by Component name. */
    readonly styles?: Readonly<Record<string, readonly string[]>>;
    /** Every Token name a style may use. */
    readonly tokens?: readonly string[];
};

/**
 * Builds a Catalog from Definitions.
 *
 * A Definition with `catalog: false` is left out. A Component may hold the
 * names its Definition lists that are in the Catalog, and a Definition that
 * lists none holds nothing. `"any"` is every name in the Catalog except the
 * Components that only a Definition that names them holds: those drawn as an
 * `li`, which HTML allows only in a list, and those with `needsParent`, which
 * cannot be drawn outside the one made for them. The Catalog owns copies:
 * changing it changes no Definition and no list that was passed in.
 *
 * @throws {PageError} When two Definitions in the Catalog have one name.
 * @example
 * const catalog = pageCatalog(definitions, {
 *     styles: { Stack: ["gap"] },
 *     tokens: ["space.4"],
 * })
 * @see {@link pageComponent} Makes the entry of one Definition.
 * @see {@link createPageDocument} Creates a document of the Catalog.
 */
export function pageCatalog(
    definitions: readonly ComponentDefinitionType[],
    options: PageCatalogOptionsType = {},
): PageCatalogType {
    const listed = definitions.filter(
        (definition) => definition.catalog !== false,
    );
    const names = listed.map((definition) => definition.name);
    const heldByAny = listed
        .filter(
            ({ parts, needsParent }) =>
                !needsParent && parts[0]?.element !== "li",
        )
        .map((definition) => definition.name);
    const components: [string, PageComponentType][] = [];
    const children: [string, readonly string[]][] = [];

    for (const definition of listed) {
        const { name } = definition;
        if (names.indexOf(name) !== names.lastIndexOf(name)) {
            throw new PageError(`Component "${name}" is defined twice`);
        }

        components.push([
            name,
            pageComponent(definition, ownValue(options.styles ?? {}, name)),
        ]);
        children.push([
            name,
            definition.children === "any"
                ? [...heldByAny]
                : (definition.children ?? []).filter((child) =>
                      names.includes(child),
                  ),
        ]);
    }

    return {
        components: Object.fromEntries(components),
        children: Object.fromEntries(children),
        ...(options.tokens === undefined
            ? {}
            : { tokens: [...options.tokens] }),
    };
}
