/**
 * The styled Breadcrumb's Definition. Each crumb is a Link of its own, so
 * one can change without the others, and the Link of the current page is
 * `active`.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const baseClasses = "m-0 flex list-none flex-wrap items-center gap-2 ps-0 text-sm text-foreground";

const breadcrumbClasses = { base: baseClasses };

/** The name of a Part inside a Breadcrumb. */
export type BreadcrumbPartType = keyof typeof partClasses;

const partClasses = {
    item: "flex gap-2",
    // Quiet until the pointer is on it. That of the current page is as `current`.
    link: "text-muted-foreground no-underline hover:text-foreground aria-[current=page]:text-foreground aria-[current=page]:no-underline",
    // As the Link of the current page is.
    current: "font-semibold",
    // The button that stands for the steps that do not fit, and the list it opens.
    more: "h-auto px-0",
    menu: "rounded-xl p-1",
    // Only its room: the look is that of every Link in a Breadcrumb.
    menuLink: "flex min-h-8 items-center rounded-[calc(var(--radius-xl)-5px)] px-2 py-1",
    list: "m-0 flex list-none flex-col ps-0 text-sm",
} as const;

const breadcrumbProps = {} as const;

/**
 * The Breadcrumb: a `nav` of Links back to the start, and no other children.
 * It has no Props; the Link of the current page is the one marked `active`.
 */
export const breadcrumbDefinition: ComponentDefinitionType<
    typeof breadcrumbProps
> = /* @__PURE__ */ defineComponent({
    name: "Breadcrumb",
    description: "A trail of Links back to the start.",
    pattern: "static",
    parts: { root: { element: "nav" } },
    children: ["Link"],
    props: breadcrumbProps,
    classes: breadcrumbClasses,
});

/**
 * Gives the classes of the ordered list inside the Breadcrumb's `nav`.
 *
 * @example
 * breadcrumbClassName();
 * @see {@link breadcrumbDefinition} The Definition of the Breadcrumb.
 */
export function breadcrumbClassName(): string {
    return classNameOf(breadcrumbClasses);
}

/**
 * Gives the classes of one Part inside the Breadcrumb.
 *
 * @example
 * breadcrumbPartClassName("item");
 * @see {@link breadcrumbDefinition} The Definition of the Breadcrumb.
 */
export function breadcrumbPartClassName(part: BreadcrumbPartType): string {
    return partClasses[part];
}

/**
 * Gives how many of the middle steps have to leave a Breadcrumb for it to fit on
 * one line, from the first of them on. The button that stands for them takes room
 * of its own.
 *
 * @example
 * breadcrumbHiddenCount({
 *     total: 400,
 *     middle: [80, 100],
 *     gap: 8,
 *     more: 30,
 *     room: 360,
 * }); // 1
 * @see {@link breadcrumbDefinition} The Definition of the Breadcrumb.
 */
export function breadcrumbHiddenCount(input: {
    /** The width of the whole trail, in pixels. */
    readonly total: number;
    /** The width of each step that may leave, in order. */
    readonly middle: readonly number[];
    /** The space between two steps. */
    readonly gap: number;
    /** The width of the button that stands for the steps that left. */
    readonly more: number;
    /** The width there is. */
    readonly room: number;
}): number {
    const { total, middle, gap, more, room } = input;
    if (total <= room) return 0;

    let left = total + more + gap;
    let count = 0;
    for (const width of middle) {
        left -= width + gap;
        count += 1;
        if (left <= room) break;
    }

    return count;
}
