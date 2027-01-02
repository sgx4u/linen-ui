/**
 * The AutoScroller's Definition: a region that stays at its end while content
 * arrives, and a button that goes back there.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { scrollAreaProps } from "../../scroll-area/core/scroll-area-definition.js";

const autoScrollerClasses = {
    base: "relative size-full min-h-0 min-w-0",
};

const buttonClasses = {
    base: "absolute inset-x-0 bottom-3 z-10 mx-auto rounded-full bg-background shadow-md transition-[opacity,translate,visibility] duration-normal ease-appear motion-reduce:transition-none",
    variants: {
        state: {
            // The wait keeps it away while the region catches up with new content.
            shown: "delay-150",
            hidden: "invisible translate-y-2 opacity-0",
        },
    },
};

/** The Props of the AutoScroller: the source of their values and defaults. */
export const autoScrollerProps = {
    label: { type: "text", required: true },
    follow: { type: "boolean", default: true },
    height: { type: "number", min: 1 },
    buttonLabel: { type: "text", default: "Scroll to the end" },
    scrollbarGap: {
        type: "enum",
        values: scrollAreaProps.scrollbarGap
            .values as typeof scrollAreaProps.scrollbarGap.values,
        default: "md",
    },
} as const;

/**
 * The AutoScroller: a region that stays at its end while content arrives.
 */
export const autoScrollerDefinition: ComponentDefinitionType<
    typeof autoScrollerProps
> = /* @__PURE__ */ defineComponent({
    name: "AutoScroller",
    description: "A region that stays at its end while content arrives.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        region: { element: "div", role: "region", nameRequired: true },
        button: { element: "button", role: "button", nameRequired: true },
    },
    children: "any",
    props: autoScrollerProps,
    nameProp: "label",
    classes: autoScrollerClasses,
});

/**
 * Gives the classes of the box around the region and its button.
 *
 * @example
 * autoScrollerClassName();
 * @see {@link autoScrollerButtonClassName} Gives those of the button.
 */
export function autoScrollerClassName(): string {
    return classNameOf(autoScrollerClasses);
}

/**
 * Gives the classes of the button over the end of the region, over those of an
 * outline Button. It is hidden while the end is in view.
 *
 * @example
 * autoScrollerButtonClassName(true);
 * @see {@link autoScrollerClassName} Gives those of the box around it.
 */
export function autoScrollerButtonClassName(isShown: boolean): string {
    return classNameOf(buttonClasses, { state: isShown ? "shown" : "hidden" });
}
