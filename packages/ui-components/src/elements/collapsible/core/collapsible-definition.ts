/**
 * The styled Collapsible's Definition.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import {
    buttonProps,
    buttonVariantClasses,
} from "../../button/core/button-definition.js";
import type { ButtonVariantType } from "../../button/core/button-definition.js";

const collapsibleClasses = {
    base: "w-full",
};

const collapsibleTriggerClasses = {
    base: "flex min-h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-md px-3 py-2 text-start text-sm font-semibold transition-[background-color,border-radius,color,filter] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
};

const collapsibleBoxClasses = {
    // Cuts off what is placed absolutely in it too.
    base: "relative h-0 overflow-clip transition-[height,content-visibility] transition-discrete duration-fast ease-slide [interpolate-size:allow-keywords] data-open:h-auto motion-reduce:transition-none",
};

const collapsibleContentClasses = { base: "px-3 py-4" };

const collapsibleArrowClasses = {
    base: "size-4 shrink-0 transition-transform motion-reduce:transition-none [[aria-expanded=true]>&]:rotate-180",
};

/** The Props of the Collapsible: the source of their values and defaults. */
export const collapsibleProps = {
    title: { type: "text", required: true },
    defaultOpen: { type: "boolean", default: false },
    disabled: { type: "boolean", default: false },
    triggerVariant: {
        type: "enum",
        values: buttonProps.variant.values as typeof buttonProps.variant.values,
        default: "ghost",
    },
} as const;

/**
 * The Collapsible: a button that opens and closes what is under it.
 */
export const collapsibleDefinition: ComponentDefinitionType<
    typeof collapsibleProps
> = /* @__PURE__ */ defineComponent({
    name: "Collapsible",
    description: "Shows and hides its content.",
    pattern: "static",
    parts: { root: { element: "div" }, trigger: { element: "button" } },
    children: "any",
    props: collapsibleProps,
    classes: collapsibleClasses,
});

/**
 * Gives the classes of the element around a Collapsible.
 *
 * @example
 * collapsibleClassName();
 * @see {@link collapsibleDefinition} The Definition of the Collapsible.
 */
export function collapsibleClassName(): string {
    return classNameOf(collapsibleClasses);
}

/**
 * Gives the classes of the button of a Collapsible, with the colors of a
 * Button.
 *
 * @example
 * collapsibleTriggerClassName("ghost");
 * @see {@link collapsibleDefinition} The Definition of the Collapsible.
 */
export function collapsibleTriggerClassName(
    variant: ButtonVariantType,
): string {
    return cn(
        buttonVariantClasses[variant],
        classNameOf(collapsibleTriggerClasses),
    );
}

/**
 * Gives the classes of the arrow in the button, which turns when the
 * Collapsible is open.
 *
 * @example
 * collapsibleArrowClassName();
 * @see {@link collapsibleDefinition} The Definition of the Collapsible.
 */
export function collapsibleArrowClassName(): string {
    return classNameOf(collapsibleArrowClasses);
}

/**
 * Gives the classes of the box around the content. It slides open where the browser
 * can animate to the height of the content, and appears at once elsewhere.
 *
 * @example
 * collapsibleBoxClassName();
 * @see {@link collapsibleContentClassName} Gives the classes of what is in it.
 */
export function collapsibleBoxClassName(): string {
    return classNameOf(collapsibleBoxClasses);
}

/**
 * Gives the classes of what a Collapsible shows while it is open.
 *
 * @example
 * collapsibleContentClassName();
 * @see {@link collapsibleDefinition} The Definition of the Collapsible.
 */
export function collapsibleContentClassName(): string {
    return classNameOf(collapsibleContentClasses);
}
