/**
 * The styled Empty's Definition. Its children are the next step, usually a
 * Button or a Link.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

// `max-w-full`: beside other content, wide content scrolls or wraps instead of
// widening it.
const baseClasses = "flex max-w-full flex-col items-center gap-3 text-center wrap-anywhere text-foreground";

const emptyClasses = { base: baseClasses };

/** The name of a Part inside an Empty. */
export type EmptyPartType = keyof typeof partClasses;

const partClasses = {
    icon: "[&_svg]:size-6",
    title: "text-lg leading-6 font-semibold",
    description: "text-sm text-muted-foreground [[data-slot=empty]>[data-slot=empty-title]+&]:-mt-3",
    actions: "flex flex-wrap items-center justify-center gap-2",
} as const;

const emptyProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
} as const;

/**
 * The Empty: says there is nothing here yet. Its children are the next step,
 * usually a Button or a Link.
 */
export const emptyDefinition: ComponentDefinitionType<typeof emptyProps> =
    /* @__PURE__ */ defineComponent({
        name: "Empty",
        description: "Says there is nothing here yet, and what to do next.",
        pattern: "static",
        parts: { root: { element: "div" } },
        children: "any",
        props: emptyProps,
        classes: emptyClasses,
    });

/**
 * Gives the classes of an Empty.
 *
 * @example
 * emptyClassName();
 * @see {@link emptyDefinition} The Definition of the Empty.
 */
export function emptyClassName(): string {
    return classNameOf(emptyClasses);
}

/**
 * Gives the classes of one Part inside an Empty.
 *
 * @example
 * emptyPartClassName("title");
 * @see {@link emptyDefinition} The Definition of the Empty.
 */
export function emptyPartClassName(part: EmptyPartType): string {
    return partClasses[part];
}
