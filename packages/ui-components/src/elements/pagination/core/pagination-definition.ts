/**
 * The styled Pagination's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { buttonProps } from "../../button/core/button-definition.js";

const paginationClasses = {
    base: "m-0 flex list-none flex-wrap items-center justify-center gap-1 ps-0",
};

const paginationPageClasses = {
    base: "size-9 min-h-9 px-0 tabular-nums",
};

const paginationGapClasses = {
    base: "flex size-9 items-center justify-center text-muted-foreground",
};

const paginationJumpClasses = {
    // As high as the page numbers beside it.
    base: "h-9 w-16 min-w-0 text-center tabular-nums",
};

/** The Props of the Pagination: the source of their values and defaults. */
export const paginationProps = {
    label: { type: "text", default: "Pagination" },
    count: { type: "number", required: true, min: 1, whole: true },
    href: { type: "text", format: "page-url" },
    defaultPage: { type: "number", default: 1, min: 1, whole: true },
    siblings: { type: "number", default: 1, min: 0, whole: true },
    variant: buttonProps.variant as typeof buttonProps.variant,
} as const;

/**
 * The Pagination: the page numbers of a long list, with the pages far from the
 * current one left out.
 */
export const paginationDefinition: ComponentDefinitionType<
    typeof paginationProps
> = /* @__PURE__ */ defineComponent({
    name: "Pagination",
    description: "Goes from page to page of a list.",
    pattern: "static",
    parts: { root: { element: "nav" } },
    children: [],
    props: paginationProps,
    classes: paginationClasses,
});

/**
 * Gives the classes of the list of page numbers.
 *
 * @example
 * paginationClassName();
 * @see {@link paginationDefinition} The Definition of the Pagination.
 */
export function paginationClassName(): string {
    return classNameOf(paginationClasses);
}

/**
 * Gives the classes a page number adds to those of a Button.
 *
 * @example
 * paginationPageClassName();
 * @see {@link paginationDefinition} The Definition of the Pagination.
 */
export function paginationPageClassName(): string {
    return classNameOf(paginationPageClasses);
}

/**
 * Gives the classes of the dots that stand for pages left out.
 *
 * @example
 * paginationGapClassName();
 * @see {@link paginationDefinition} The Definition of the Pagination.
 */
export function paginationGapClassName(): string {
    return classNameOf(paginationGapClasses);
}

/**
 * Gives the classes the page input adds to those of an Input.
 *
 * @example
 * paginationJumpClassName();
 * @see {@link paginationDefinition} The Definition of the Pagination.
 */
export function paginationJumpClassName(): string {
    return classNameOf(paginationJumpClasses);
}
