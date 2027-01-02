/**
 * The accessibility warnings of a whole document: a skipped heading
 * level. They are warnings, so they never reject a Batch.
 */

import { isBlankName } from "../definitions/prop-rules.js";
import { ownValue } from "./json-values.js";
import type { PageCatalogType, PageComponentType } from "./page-catalog.js";
import type { MutableDocumentType } from "./page-document.js";

/**
 * One warning for each heading whose level is more than one above the
 * heading before it in reading order, counting from 0 before the first. Only
 * a Component whose Definition has a `heading` counts. A dialog is read apart
 * from the page around it, because it may be closed: its title starts the
 * headings inside it, and the page goes on after it as if it were not there.
 */
export function headingWarnings(input: {
    /** The document to read. */
    readonly document: MutableDocumentType;
    /** Says which Nodes can be headings. */
    readonly catalog: PageCatalogType;
}): string[] {
    const { document, catalog } = input;
    const warnings: string[] = [];
    let previous = 0;
    // The ids to read, next one last. A number is the level to go back to at the
    // end of a dialog. A loop, because a received page may be very deep.
    const waiting: (string | number)[] = [document.root];

    for (let at = waiting.pop(); at !== undefined; at = waiting.pop()) {
        if (typeof at === "number") {
            previous = at;
            continue;
        }

        const node = document.nodes[at] as MutableDocumentType["nodes"][string];
        const component = ownValue(catalog.components, node.type);
        const level = headingLevel(component, node.props);

        if (component?.pattern === "dialog") {
            waiting.push(previous);
            // The level of a title its Definition does not state is not known,
            // so any heading may come first inside.
            previous = 6;
        } else if (level !== undefined && level > previous + 1) {
            warnings.push(
                previous === 0
                    ? `the first heading is level ${level}`
                    : `heading level skips from ${previous} to ${level}`,
            );
        }

        previous = level ?? previous;
        for (const child of [...node.children].reverse()) waiting.push(child);
    }

    return warnings;
}

/**
 * The level of a Node whose Component says it can be a heading, or
 * `undefined` when the value of its heading Prop is not a heading. A Prop the
 * Node does not hold has its default. A text Prop with nothing to see is none.
 */
function headingLevel(
    component: PageComponentType | undefined,
    props: Readonly<Record<string, unknown>>,
): number | undefined {
    if (component?.heading === undefined) return undefined;

    const { heading, schema } = component;
    const value =
        ownValue(props, heading.prop) ??
        schema.properties[heading.prop]?.default;
    if (typeof value !== "string") return undefined;
    if (heading.levels !== undefined) return ownValue(heading.levels, value);

    return isBlankName(value) ? undefined : heading.level;
}
