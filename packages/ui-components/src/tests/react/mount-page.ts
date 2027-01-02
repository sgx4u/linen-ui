/** Draws the Nodes of a Page document with every Component of the package. */

import { expect } from "vitest";
import type { PageDocumentType } from "linen-ui";
import { renderPage, type PageRegistryType } from "linen-ui/react";
import { mount } from "../mount.js";
import { nodeComponents } from "./node-components.js";

/** Every Component of the package, by its name. */
const registry = nodeComponents(
    import.meta.glob("../../{elements,modules}/*/react/*.tsx", {
        eager: true,
    }),
) as PageRegistryType;

/** A Node of a test page: its type, its Props and the Nodes inside it. */
export type TreeType = [string, Record<string, unknown>, ...TreeType[]];

/**
 * Draws Nodes as a Page document, below each other, and gives the element they
 * are in.
 *
 * @example
 * mountPage(["Button", { label: "Save" }]);
 */
export function mountPage(...tree: readonly TreeType[]): HTMLElement {
    const nodes: Record<string, unknown> = {};
    /** Adds a Node and gives its id. */
    const add = ([type, props, ...children]: TreeType): string => {
        const id = `n${String(Object.keys(nodes).length)}`;
        nodes[id] = null;
        nodes[id] = { id, type, props, children: children.map(add) };

        return id;
    };
    const rootId = add(["Stack", {}, ...tree]);
    const { element, unknown } = renderPage({
        document: { root: rootId, nodes } as unknown as PageDocumentType,
        registry,
    });
    expect(unknown).toEqual([]);

    return mount(element).host;
}
