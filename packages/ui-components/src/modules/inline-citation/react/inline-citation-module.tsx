/**
 * An InlineCitation from text alone. An InlineCitation Node in a Page document renders
 * through it.
 */

import type { ReactElement } from "react";
import {
    InlineCitation,
    type InlineCitationPropsType,
} from "./inline-citation.js";

/** The Props of an `InlineCitationModule`: those of an `InlineCitation`, with its sources as text. */
export type InlineCitationModulePropsType = Omit<
    InlineCitationPropsType,
    "sources" | "children"
> & {
    /** The words the sources support. */
    readonly text?: string | undefined;
    /** The addresses of the sources, one or more. */
    readonly sources: readonly string[];
    /**
     * The names of the pages, in the order of the `sources`. In place of an empty
     * one the card shows the site.
     */
    readonly titles?: readonly string[] | undefined;
};

/**
 * Renders words and the pill of their sources, from lists of text.
 *
 * @example
 * <InlineCitationModule
 *     text="React draws the interface."
 *     sources={["https://react.dev/learn"]}
 *     titles={["Quick start"]}
 * />
 * @see {@link InlineCitation} Takes a quote and a description for each source.
 */
export function InlineCitationModule({
    text,
    sources,
    titles = [],
    ...props
}: InlineCitationModulePropsType): ReactElement {
    return (
        <InlineCitation
            {...props}
            sources={sources.map((url, place) => ({
                url,
                title: titles[place],
            }))}
        >
            {text}
        </InlineCitation>
    );
}
