/**
 * The module of the TableOfContents: its links, from two lists. A
 * TableOfContents Node in a Page document renders through it.
 */

import type { ReactElement } from "react";
import {
    TableOfContents,
    type TableOfContentsPropsType,
} from "../../../elements/table-of-contents/react/table-of-contents.js";

/** The Props of a `TableOfContentsModule`: those of a `TableOfContents`, with its parts as lists. */
export type TableOfContentsModulePropsType = Omit<
    TableOfContentsPropsType,
    "items"
> & {
    /** The words of the links. Left out, it lists the headings that have an `id`. */
    readonly links?: readonly string[] | undefined;
    /** The part of the page each link goes to, such as `#prices`. */
    readonly hrefs?: readonly string[] | undefined;
};

/**
 * Renders links to parts of the page and marks the one being read.
 *
 * @example
 * <TableOfContentsModule
 *     links={["Features", "Prices"]}
 *     hrefs={["#features", "#prices"]}
 * />
 * @see {@link TableOfContents} Takes the parts as objects, with their levels.
 */
export function TableOfContentsModule({
    links,
    hrefs = [],
    ...props
}: TableOfContentsModulePropsType): ReactElement {
    return (
        <TableOfContents
            {...props}
            items={links?.map((label, place) => ({
                label,
                id: (hrefs[place] ?? "").replace(/^#/u, ""),
            }))}
        />
    );
}
