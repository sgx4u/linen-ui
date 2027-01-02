/** The ShowMore's Definition. */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** The name of a Part inside a ShowMore. */
export type ShowMorePartType = keyof typeof partClasses;

const showMoreClasses = { base: "flex w-full flex-col items-start gap-2" };

const partClasses = {
    // Where scripts do not run there is no button, so nothing is cut.
    // A `data-clamped` content is closed.
    lines: "data-clamped:[@media(scripting:enabled)]:line-clamp-(--show-more-lines)",
    height: "data-clamped:[@media(scripting:enabled)]:max-h-(--show-more-height) data-clamped:[@media(scripting:enabled)]:overflow-hidden",
    content: "w-full min-w-0",
    // Over content that is cut by its height.
    fade: "data-clamped:[mask-image:linear-gradient(to_bottom,black_calc(100%-3rem),transparent)]",
    button: "-ms-3 text-primary",
} as const;

/** The Props of the ShowMore: the source of their values and defaults. */
export const showMoreProps = {
    lines: { type: "number", min: 1, whole: true, default: 3 },
    height: { type: "number", min: 1 },
    defaultOpen: { type: "boolean", default: false },
} as const;

/** The ShowMore: long content cut short, with a button that shows the rest. */
export const showMoreDefinition: ComponentDefinitionType<typeof showMoreProps> =
    /* @__PURE__ */ defineComponent({
        name: "ShowMore",
        description: "Cuts long content short, with a button that shows the rest.",
        pattern: "static",
        parts: { root: { element: "div" }, button: { element: "button" } },
        children: "any",
        props: showMoreProps,
        classes: showMoreClasses,
    });

/**
 * Gives the classes of the element around a ShowMore.
 *
 * @example
 * showMoreClassName();
 * @see {@link showMoreDefinition} The Definition of the ShowMore.
 */
export function showMoreClassName(): string {
    return classNameOf(showMoreClasses);
}

/**
 * Gives the classes of one Part inside a ShowMore.
 *
 * @example
 * showMorePartClassName("content");
 * @see {@link showMoreDefinition} The Definition of the ShowMore.
 */
export function showMorePartClassName(part: ShowMorePartType): string {
    return partClasses[part];
}
