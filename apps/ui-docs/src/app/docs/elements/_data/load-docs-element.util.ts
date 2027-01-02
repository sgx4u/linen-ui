import "server-only";

import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

import { findElement } from "../../_data/elements.data";

/** Loads what the page of an element shows, or nothing for another address. */
export async function loadDocsElement(
    slug: string,
): Promise<DocsElementType | undefined> {
    if (findElement(slug) === undefined) return undefined;

    const { default: element }: { default: DocsElementType } = await import(
        `./${slug}/${slug}.data`
    );

    return element;
}
