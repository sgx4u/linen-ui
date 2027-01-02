/**
 * The styled Toast's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Toast's `status` Prop. */
export type ToastStatusType = keyof typeof toastIconStatusClasses;

/** The edge of the window a `Toaster` shows its messages at. */
export type ToasterPositionType = keyof typeof toasterPositionClasses;

const toastClasses = {
    base: "pointer-events-auto flex w-full items-start gap-2 rounded-xl border bg-background p-3 text-sm text-foreground shadow-lg transition-[opacity,translate] duration-slow ease-appear data-leaving:translate-y-3 data-leaving:opacity-0 motion-reduce:transition-none starting:translate-y-3 starting:opacity-0",
};

const toastIconStatusClasses = {
    neutral: "text-muted-foreground",
    info: "text-primary",
    success: "text-success-dark",
    warn: "text-warn-dark",
    danger: "text-danger-dark",
    pending: "animate-spin text-muted-foreground motion-reduce:animate-none",
} as const;

const toastIconClasses = {
    base: "size-5 shrink-0",
    variants: { status: toastIconStatusClasses },
};

// A box that goes from the bottom up scrolls from its bottom, where the newest
// message is.
const toasterPositionClasses = {
    "top-start": "inset-auto inset-s-0 top-0 flex-col",
    "top-center": "inset-auto top-0 left-1/2 -translate-x-1/2 flex-col",
    "top-end": "inset-auto inset-e-0 top-0 flex-col",
    // It grows to both sides, so its height moves along with the messages.
    center: "inset-auto top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 flex-col-reverse transition-[height] duration-slow ease-appear motion-reduce:transition-none",
    "bottom-start": "inset-auto inset-s-0 bottom-0 flex-col-reverse",
    "bottom-center": "inset-auto bottom-0 left-1/2 -translate-x-1/2 flex-col-reverse",
    "bottom-end": "inset-auto inset-e-0 bottom-0 flex-col-reverse",
} as const;

const toasterClasses = {
    // 16px around the messages are a part of it, or the edge would cut off their
    // shadows once it scrolls. Open, the space between two messages is a part of it
    // too, so the pointer can go from one to the other. The messages have no place
    // in the flow, so the `before` gives the height to scroll.
    base: "pointer-events-none fixed m-0 h-[calc(var(--height)+2rem)] max-h-dvh w-104 max-w-full overflow-visible border-0 bg-transparent p-0 before:h-[calc(var(--height)+2rem)] before:shrink-0 open:flex data-open:pointer-events-auto data-open:scrollbar-none data-open:overflow-x-hidden data-open:overflow-y-auto data-open:overscroll-contain",
    variants: { position: toasterPositionClasses },
};

/** The side of the pile the newest message is at. */
const toasterItemEdgeClasses = {
    top: "top-4 origin-bottom transform-[translateY(var(--offset))_scale(var(--scale))]",
    bottom: "bottom-4 origin-top transform-[translateY(calc(var(--offset)*-1))_scale(var(--scale))]",
};

const toasterItemClasses = {
    // The place is a `transform`, because a finger and the fade move it with
    // `translate`.
    base: "absolute inset-x-4 h-(--height) w-auto overflow-hidden transition-[opacity,translate,transform,height] *:transition-[opacity,color,background-color] data-behind:*:opacity-0 data-hidden:opacity-0 motion-reduce:*:transition-none",
    variants: { edge: toasterItemEdgeClasses },
};

/** The Props of the Toast: the source of their values and defaults. */
export const toastProps = {
    title: { type: "text", required: true },
    description: { type: "text" },
    status: {
        type: "enum",
        values: Object.keys(toastIconStatusClasses) as ToastStatusType[],
        default: "neutral",
    },
} as const;

/**
 * The Toast: a short message that something happened, which goes away by
 * itself in a `Toaster`.
 */
export const toastDefinition: ComponentDefinitionType<typeof toastProps> =
    /* @__PURE__ */ defineComponent({
        name: "Toast",
        description: "Tells that something happened.",
        pattern: "static",
        parts: {
            root: { element: "div", role: "status" },
            close: { element: "button", nameRequired: true },
        },
        props: toastProps,
        classes: toastClasses,
    });

/**
 * Gives the classes of a Toast.
 *
 * @example
 * toastClassName();
 * @see {@link toastDefinition} The Definition of the Toast.
 */
export function toastClassName(): string {
    return classNameOf(toastClasses);
}

/**
 * Gives the classes of the picture that says what a Toast is about.
 *
 * @example
 * toastIconClassName("neutral");
 * @see {@link toastDefinition} The Definition of the Toast.
 */
export function toastIconClassName(status: ToastStatusType): string {
    return classNameOf(toastIconClasses, { status });
}

/**
 * Gives the classes of the place where the messages are shown.
 *
 * @example
 * toasterClassName("top-start");
 * @see {@link toastDefinition} The Definition of the Toast.
 */
export function toasterClassName(position: ToasterPositionType): string {
    return classNameOf(toasterClasses, { position });
}

/**
 * Gives the classes a Toast has on the pile of a Toaster, beside its own.
 *
 * @example
 * toasterItemClassName("top-start");
 * @see {@link toasterClassName}
 */
export function toasterItemClassName(position: ToasterPositionType): string {
    return classNameOf(toasterItemClasses, {
        edge: position.startsWith("top") ? "top" : "bottom",
    });
}

/** The name of a Part inside a Toast. */
export type ToastPartType = keyof typeof partClasses;

const partClasses = {
    content: "min-w-0 flex-1 wrap-break-word",
    title: "font-semibold",
    description: "text-muted-foreground",
    action: "mt-3",
    close: "-me-1 -mt-1 shrink-0",
    // Beside `close`, for a button with no words.
    cross: "size-8 px-0",
} as const;

/**
 * Gives the classes of one Part inside a Toast.
 *
 * @example
 * toastPartClassName("title");
 * @see {@link toastDefinition} The Definition of the Toast.
 */
export function toastPartClassName(part: ToastPartType): string {
    return partClasses[part];
}
