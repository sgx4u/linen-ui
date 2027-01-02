/**
 * The styled Alert's Definition. The classes follow the theme tokens, so each
 * status changes with the Theme.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Alert's `status` Prop: what the message is about. */
export type AlertStatusType = keyof typeof statusClasses;

/** A value of the Alert's `variant` Prop. */
export type AlertVariantType = keyof typeof variantClasses;

/** The name of a Part inside an Alert. */
export type AlertPartType = keyof typeof partClasses;

// The colors of the status: of the icon and the bar, of the edge, and of the fill.
const statusClasses = {
    neutral: "[--alert-edge:var(--border)] [--alert-fill:var(--muted-accent)] [--alert:var(--muted-foreground)]",
    info: "[--alert-edge:var(--secondary-light)] [--alert-fill:var(--secondary-accent)] [--alert:var(--secondary-dark)]",
    success: "[--alert-edge:var(--success-light)] [--alert-fill:var(--success-accent)] [--alert:var(--success-dark)]",
    warn: "[--alert-edge:var(--warn-light)] [--alert-fill:var(--warn-accent)] [--alert:var(--warn-dark)]",
    danger: "[--alert-edge:var(--danger-light)] [--alert-fill:var(--danger-accent)] [--alert:var(--danger-dark)]",
} as const;

const variantClasses = {
    outline: "border bg-background",
    tinted: "border border-(--alert-edge) bg-(--alert-fill)",
    // The bar is a shadow, so it follows the round corners and moves no words.
    bar: "border bg-background shadow-[inset_3px_0_0_var(--alert)] rtl:shadow-[inset_-3px_0_0_var(--alert)]",
} as const;

const alertClasses = {
    base: "flex w-full items-start gap-2 rounded-xl p-3 text-sm wrap-anywhere text-foreground",
    variants: { status: statusClasses, variant: variantClasses },
};

const partClasses = {
    // As high as a line of the words, so the icon is beside the first one.
    icon: "flex h-lh shrink-0 items-center text-(--alert) [&_svg:not([class*='size-'])]:size-4.5",
    content: "flex min-w-0 flex-1 flex-col",
    title: "font-semibold",
    description: "text-muted-foreground",
    actions: "mt-3 flex flex-wrap items-center gap-2",
    close: "-me-1 -mt-1 shrink-0",
    // Beside `close`, for a button with no words.
    cross: "size-8 px-0",
} as const;

/** The Props of the Alert: the source of their values and defaults. */
export const alertProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    status: {
        type: "enum",
        values: Object.keys(statusClasses) as AlertStatusType[],
        default: "neutral",
    },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as AlertVariantType[],
        default: "outline",
    },
} as const;

/** The Alert: a message that stays on the page. Its children are the next step. */
export const alertDefinition: ComponentDefinitionType<typeof alertProps> =
    /* @__PURE__ */ defineComponent({
        name: "Alert",
        description: "A message that stays on the page: a tip, a success, a warning or an error.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "status" },
            close: { element: "button", nameRequired: true },
        },
        children: "any",
        props: alertProps,
        classes: alertClasses,
    });

/**
 * Gives the classes of an Alert for one status and Variant.
 *
 * @example
 * alertClassName({ status: "warn", variant: "tinted" });
 * @see {@link alertDefinition} The Definition of the Alert.
 */
export function alertClassName(input: {
    /** What the message is about. */
    readonly status: AlertStatusType;
    /** The Variant to draw. */
    readonly variant: AlertVariantType;
}): string {
    return classNameOf(alertClasses, input);
}

/**
 * Gives the classes of one Part inside an Alert.
 *
 * @example
 * alertPartClassName("title");
 * @see {@link alertDefinition} The Definition of the Alert.
 */
export function alertPartClassName(part: AlertPartType): string {
    return partClasses[part];
}
