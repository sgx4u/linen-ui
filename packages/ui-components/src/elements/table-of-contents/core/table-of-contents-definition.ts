/** The TableOfContents' Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The name of a Part inside a TableOfContents. */
export type TableOfContentsPartType = keyof typeof partClasses;

const tableOfContentsClasses = { base: "w-full text-sm" };

const partClasses = {
    // The line at the start is the track of the mark.
    list: "relative m-0 flex list-none flex-col gap-0.5 border-s ps-[5px]",
    mark: "pointer-events-none absolute -inset-s-px top-0 w-0.5 rounded-full bg-primary transition-[translate,height] duration-normal ease-slide motion-reduce:transition-none forced-colors:bg-[Highlight]",
    link: "flex min-h-8 items-center rounded-md py-1 pe-2 wrap-anywhere text-muted-foreground no-underline transition-colors hover:bg-muted-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-primary aria-[current=location]:text-foreground motion-reduce:transition-none",
} as const;

/** The Props of the TableOfContents: the source of their values and defaults. */
export const tableOfContentsProps = {
    links: { type: "text-list" },
    hrefs: { type: "text-list", format: "url" },
    offset: { type: "number", min: 0, default: 0 },
} as const;

/**
 * The TableOfContents: links to the parts of a page. With no `links` it lists the
 * headings of the page that have an `id`.
 */
export const tableOfContentsDefinition: ComponentDefinitionType<
    typeof tableOfContentsProps
> = /* @__PURE__ */ defineComponent({
    name: "TableOfContents",
    description: "Links to the headings of a page that mark the part being read.",
    pattern: "static",
    parts: { root: { element: "nav" } },
    children: [],
    props: tableOfContentsProps,
    classes: tableOfContentsClasses,
});

/**
 * Gives the classes of the `nav`.
 *
 * @example
 * tableOfContentsClassName();
 * @see {@link tableOfContentsDefinition} The Definition of the TableOfContents.
 */
export function tableOfContentsClassName(): string {
    return classNameOf(tableOfContentsClasses);
}

/**
 * Gives the classes of one Part inside a TableOfContents.
 *
 * @example
 * tableOfContentsPartClassName("link");
 * @see {@link tableOfContentsDefinition} The Definition of the TableOfContents.
 */
export function tableOfContentsPartClassName(
    part: TableOfContentsPartType,
): string {
    return partClasses[part];
}
