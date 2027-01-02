/**
 * The styled Typeset. Markup and classes only.
 */

import type { ComponentPropsWithRef, ReactElement } from "react";
import { cn } from "linen-ui";
import {
    typesetClassName,
    typesetProps,
    type TypesetFlowType,
    type TypesetLeadingType,
    type TypesetSizeType,
} from "../core/typeset-definition.js";

/** The Props of a Typeset: its own, and every other one of a `div`. */
export type TypesetPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * How large the words are, from `xs` to `xl`. The headings, the space and
     * everything else grow with it.
     * @defaultValue `"md"`
     */
    readonly size?: TypesetSizeType | undefined;
    /**
     * How far apart the lines are: `tight`, `normal` or `loose`.
     * @defaultValue `"normal"`
     */
    readonly leading?: TypesetLeadingType | undefined;
    /**
     * The space between two blocks, from `xs` to `xl`. A heading has more over
     * it and less under it.
     * @defaultValue `"md"`
     */
    readonly flow?: TypesetFlowType | undefined;
};

/**
 * Gives plain HTML the look of the Theme: headings, lists, links, tables, quotes
 * and code, such as those of a Markdown file or of the reply of an AI.
 *
 * A Component inside it keeps its own look. A block only has space over it, so a
 * reply can grow while it is written and nothing above it moves. It takes any
 * HTML as it is, so clean what other people wrote before you show it.
 *
 * @example
 * <Typeset className="max-w-prose">
 *     <h2>Themes</h2>
 *     <p>Change a color in one place.</p>
 * </Typeset>
 * @example
 * <Typeset size="sm" flow="sm" dangerouslySetInnerHTML={{ __html: reply }} />
 * @see Text, for one heading or paragraph.
 */
export function Typeset({
    size = typesetProps.size.default,
    leading = typesetProps.leading.default,
    flow = typesetProps.flow.default,
    className,
    ...props
}: TypesetPropsType): ReactElement {
    return (
        <div
            data-slot="typeset"
            {...props}
            className={cn(typesetClassName({ size, leading, flow }), className)}
        />
    );
}
