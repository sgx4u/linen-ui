/**
 * What a model reads of a page: the Outline of a Page document, and one
 * card per listed Component. Defaults stay off the Outline. A card names
 * children and Props.
 */

import type { ComponentDefinitionType } from "../definitions/definition.type.js";
import { isSameValue, ownValue } from "../page/json-values.js";
import type { PageDocumentType, PageNodeType } from "../page/page-document.js";
import { subtreeIds } from "../page/tree.js";

/** The Definitions of a page, keyed by name. */
export type DefinitionsByNameType = ReadonlyMap<
    string,
    ComponentDefinitionType
>;

/** The Nodes of one child in page order, with the Props to write. */
type SubtreeRowType = readonly {
    readonly node: PageNodeType;
    readonly shown: ReadonlyMap<string, string>;
}[];

/**
 * The Definitions of `components`, keyed by name.
 */
export function definitionsByName(
    components: readonly ComponentDefinitionType[],
): DefinitionsByNameType {
    return new Map(
        components.map((definition) => [definition.name, definition]),
    );
}

/**
 * The Outline of the page: a title, then one line per Node.
 * Four or more children of one shape, each of four or more Nodes, are
 * one line with the shape and one row a child.
 */
export function pageOutline(
    document: PageDocumentType,
    byName: DefinitionsByNameType,
): string {
    const lines = ["Page (id Type props; defaults are not shown):"];
    /** Pushes the line of `id`, then its children's, indented by depth. */
    const writeSubtree = (id: string, depth: number): void => {
        const node = nodeAt(document, id);
        const indent = " ".repeat(depth);
        lines.push(indent + outlineLine(node, byName));
        if (haveOneShape(document, node.children)) {
            for (const row of shapeAndRows(document, node.children, byName)) {
                lines.push(`${indent} ${row}`);
            }
        } else
            for (const child of node.children) writeSubtree(child, depth + 1);
    };
    writeSubtree(document.root, 0);

    return lines.join("\n");
}

/**
 * One Outline line: id, type, and the Props that are not defaults.
 */
export function outlineLine(
    node: PageNodeType,
    byName: DefinitionsByNameType,
): string {
    return [
        node.id,
        node.type,
        ...[...writtenProps(node, byName)].map(
            ([key, value]) => `${key}=${value}`,
        ),
    ].join(" ");
}

/**
 * The Props of `node` that are not defaults, as they are written.
 */
function writtenProps(
    node: PageNodeType,
    byName: DefinitionsByNameType,
): Map<string, string> {
    const props = byName.get(node.type)?.props;

    return new Map(
        Object.entries(node.props)
            .filter(
                ([key, value]) =>
                    !isSameValue(
                        props?.find((prop) => prop.name === key)?.default,
                        value,
                    ),
            )
            .map(([key, value]) => [key, writtenValue(value)]),
    );
}

/**
 * Whether `ids` are four or more children of one shape, each of four or
 * more Nodes. Smaller ones are as short as lines, which read better.
 */
function haveOneShape(
    document: PageDocumentType,
    ids: readonly string[],
): boolean {
    return (
        ids.length >= 4 &&
        subtreeIds({ document, id: ids[0] as string }).length >= 4 &&
        new Set(ids.map((id) => shapeOf(document, id))).size === 1
    );
}

/**
 * The types of the subtree at `id`, with their nesting.
 */
function shapeOf(document: PageDocumentType, id: string): string {
    const { type, children } = nodeAt(document, id);

    return `${type}(${children.map((child) => shapeOf(document, child)).join()})`;
}

/**
 * The shape of `ids`, which are alike, then one row for each. A Prop
 * with one value in every row is written in the shape. A row holds the
 * ids of its Nodes, each with its values of the other Props.
 */
function shapeAndRows(
    document: PageDocumentType,
    ids: readonly string[],
    byName: DefinitionsByNameType,
): string[] {
    const rows = ids.map((id) =>
        subtreeIds({ document, id }).map((inner) => {
            const node = nodeAt(document, inner);
            return { node, shown: writtenProps(node, byName) };
        }),
    );
    // The Nodes at one place of the shape, one from each row.
    const places = (rows[0] as SubtreeRowType).map((_, place) => {
        const cells = rows.map(
            (row) => (row[place] as SubtreeRowType[number]).shown,
        );
        const names = [...new Set(cells.flatMap((shown) => [...shown.keys()]))];

        return {
            names,
            // The Props whose value is not the same in every row.
            varying: names.filter(
                (name) =>
                    new Set(cells.map((shown) => shown.get(name))).size > 1,
            ),
            first: cells[0] as SubtreeRowType[number]["shown"],
        };
    });
    let at = 0;
    /**
     * The shape of the subtree at `id`, a Node of the first row. Each call
     * takes the next entry of `places`, so it runs once, in page order.
     */
    const writtenShape = (id: string): string => {
        const { type, children } = nodeAt(document, id);
        const { names, varying, first } = places[
            at++
        ] as (typeof places)[number];
        const props = names.map((name) =>
            varying.includes(name) ? ` ${name}` : ` ${name}=${first.get(name)}`,
        );
        const inner = children.map(writtenShape).join(", ");

        return `${type}${props.join("")}${inner === "" ? "" : ` (${inner})`}`;
    };

    return [
        `each child: ${writtenShape(ids[0] as string)}   (- is the default)`,
        ...rows.map((row) =>
            row
                .map(({ node, shown }, place) => {
                    const { varying } = places[
                        place
                    ] as (typeof places)[number];
                    return [
                        node.id,
                        ...varying.map((name) => rowValue(shown.get(name))),
                    ].join(" ");
                })
                .join(" / "),
        ),
    ];
}

/**
 * A value in a row, where a dash alone stands for the default and a slash
 * alone parts two Nodes.
 */
function rowValue(value: string | undefined): string {
    if (value === undefined) return "-";
    return value === "-" || value === "/" ? `"${value}"` : value;
}

/**
 * The Node `id`, which the document holds.
 */
export function nodeAt(document: PageDocumentType, id: string): PageNodeType {
    return ownValue(document.nodes, id) as PageNodeType;
}

/**
 * A title, then the card of every Definition a catalog lists.
 */
export function agentCards(byName: DefinitionsByNameType): string {
    return [
        "Components (! required, =default, no type means text):",
        ...[...byName.values()]
            .filter((definition) => definition.catalog !== false)
            .map((definition) => agentCard(definition, byName)),
    ].join("\n");
}

/**
 * One card: name, children, and Props.
 */
export function agentCard(
    definition: ComponentDefinitionType,
    byName: DefinitionsByNameType,
): string {
    const children =
        definition.children === "any"
            ? "any"
            : definition.children
                  // One a catalog does not list is not a Node either.
                  .filter(
                      (name) =>
                          byName.has(name) &&
                          byName.get(name)?.catalog !== false,
                  )
                  .join("|") || "none";
    const props = definition.props.map((prop) => {
        const list = prop.type === "text-list" ? "[]" : "";
        const taken =
            "values" in prop
                ? prop.values.join("|")
                : "format" in prop && /date|^time$/.test(prop.format as string)
                  ? prop.format
                  : prop.type.replace("-list", "");
        // Text is what a Prop takes when its card says nothing.
        const kind =
            prop.type === "text" && taken === "text" ? "" : `:${taken}${list}`;
        const initial = prop.default === undefined ? "" : `=${prop.default}`;

        return `${prop.name}${prop.required === true ? "!" : ""}${kind}${initial}`;
    });

    return `${definition.name} (children ${children}): ${props.join(", ") || "no props"}`;
}

/**
 * A Prop value as it is written on an Outline line.
 */
function writtenValue(value: unknown): string {
    return typeof value === "string" && /^(?!null$)[\w./%+-]+$/.test(value)
        ? value
        : JSON.stringify(value);
}
