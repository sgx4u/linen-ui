/**
 * The styled Tooltip's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Tooltip's `variant` Prop. */
export type TooltipVariantType = keyof typeof tooltipVariantClasses;

/** A value of the Tooltip's `size` Prop. */
export type TooltipSizeType = keyof typeof tooltipSizeClasses;

const tooltipVariantClasses = {
    plain: "bg-background text-foreground",
    primary: "border-primary bg-primary text-primary-foreground",
    success: "border-success bg-success text-success-foreground",
    warn: "border-warn bg-warn text-warn-foreground",
    danger: "border-danger bg-danger text-danger-foreground",
    dark: "bg-dark text-light",
    light: "bg-light text-dark",
} as const;

const tooltipSizeClasses = {
    sm: "px-2.5 py-1 text-xs",
    md: "px-3 py-1.5 text-sm",
    lg: "px-4 py-2 text-base",
} as const;

const tooltipArrowClasses = {
    base: "overflow-visible before:absolute before:size-2 before:rotate-45 before:border-inherit before:bg-inherit data-[side=bottom]:before:-top-1.25 data-[side=bottom]:before:left-[calc(var(--arrow)-4px)] data-[side=bottom]:before:border-t data-[side=bottom]:before:border-l data-[side=left]:before:top-[calc(var(--arrow)-4px)] data-[side=left]:before:-right-1.25 data-[side=left]:before:border-t data-[side=left]:before:border-r data-[side=right]:before:top-[calc(var(--arrow)-4px)] data-[side=right]:before:-left-1.25 data-[side=right]:before:border-b data-[side=right]:before:border-l data-[side=top]:before:-bottom-1.25 data-[side=top]:before:left-[calc(var(--arrow)-4px)] data-[side=top]:before:border-r data-[side=top]:before:border-b",
};

const tooltipClasses = {
    // `font-normal` to `not-italic`: a title or a cell of a table around the
    // words gives them its own look otherwise.
    base: "fixed inset-auto m-0 w-max max-w-64 origin-(--origin) rounded-md border text-center font-normal tracking-normal wrap-break-word whitespace-normal normal-case not-italic shadow-md transition-[opacity,scale,display,overlay] transition-discrete duration-normal ease-appear not-open:hidden not-open:scale-75 not-open:opacity-0 motion-reduce:transition-none starting:open:scale-75 starting:open:opacity-0",
    variants: { variant: tooltipVariantClasses, size: tooltipSizeClasses },
};

/** The Props of the Tooltip: the source of their values and defaults. */
export const tooltipProps = {
    label: { type: "text", required: true },
    variant: {
        type: "enum",
        values: Object.keys(tooltipVariantClasses) as TooltipVariantType[],
        default: "plain",
    },
    size: {
        type: "enum",
        values: Object.keys(tooltipSizeClasses) as TooltipSizeType[],
        default: "md",
    },
    side: {
        type: "enum",
        values: ["top", "right", "bottom", "left", "start", "end"],
        default: "top",
    },
} as const;

/**
 * The Tooltip: a few words about a control, shown while the pointer or focus
 * is on it.
 */
export const tooltipDefinition: ComponentDefinitionType<typeof tooltipProps> =
    /* @__PURE__ */ defineComponent({
        name: "Tooltip",
        description: "A few words about a control.",
        pattern: "static",
        parts: {
            root: { element: "span" },
            tip: { element: "span", role: "tooltip" },
        },
        children: "any",
        props: tooltipProps,
        classes: tooltipClasses,
    });

/**
 * Gives the classes of the words of a Tooltip. The arrow points at the control
 * from the side the words are on.
 *
 * @example
 * tooltipClassName({ variant: "plain", size: "sm" });
 * @see {@link tooltipDefinition} The Definition of the Tooltip.
 */
export function tooltipClassName(input: {
    /** The variant to draw. */
    readonly variant: TooltipVariantType;
    /** The size to draw. */
    readonly size: TooltipSizeType;
}): string {
    return `${classNameOf(tooltipClasses, input)} ${tooltipArrowClassName()}`;
}

/**
 * Gives the classes of the arrow of a Tooltip and a HoverCard, for the layer it
 * is on. It has the background and the border of the layer, and stands at the
 * middle of the anchor.
 *
 * @example
 * tooltipArrowClassName();
 * @see {@link tooltipDefinition} The Definition of the Tooltip.
 */
export function tooltipArrowClassName(): string {
    return classNameOf(tooltipArrowClasses);
}

/**
 * Gives the classes of the box around the control of a Tooltip. It takes no
 * room of its own.
 *
 * @example
 * tooltipRootClassName();
 * @see {@link tooltipDefinition} The Definition of the Tooltip.
 */
export function tooltipRootClassName(): string {
    return "contents";
}
