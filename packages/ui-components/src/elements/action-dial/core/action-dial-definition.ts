/**
 * The styled ActionDial's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import type { ButtonVariantType } from "../../button/core/button-definition.js";
import type { FloatingActionButtonPositionType } from "../../floating-action-button/core/floating-action-button-definition.js";

/** A value of the ActionDial's `direction` Prop. */
export type ActionDialDirectionType = keyof typeof actionDialDirectionClasses;

const actionDialDirectionClasses = {
    up: "flex-col-reverse",
    down: "flex-col",
    left: "flex-row-reverse rtl:flex-row",
    right: "flex-row rtl:flex-row-reverse",
} as const;

const actionDialClasses = {
    base: "fixed inset-auto m-0 origin-(--origin) list-none items-center gap-2 overflow-visible border-0 bg-transparent p-1 transition-[opacity,scale,display,overlay] transition-discrete duration-normal ease-appear not-open:hidden not-open:scale-75 not-open:opacity-0 open:flex motion-reduce:transition-none starting:open:scale-75 starting:open:opacity-0",
    variants: { direction: actionDialDirectionClasses },
};

const itemClasses = "size-10 rounded-full px-0 shadow-md";
// The page is behind an action, so its outline look has a fill.
const itemOutlineClasses = "bg-background text-foreground";

const triggerClasses = "*:min-h-12 *:min-w-12 *:px-3";

/** The edges each position keeps the `offset` from. */
const positionClasses: Record<FloatingActionButtonPositionType, string> = {
    "bottom-end": "inset-e-(--action-dial-offset) bottom-(--action-dial-offset)",
    "bottom-start": "inset-s-(--action-dial-offset) bottom-(--action-dial-offset)",
    "bottom-center": "bottom-(--action-dial-offset)",
    "top-end": "inset-e-(--action-dial-offset) top-(--action-dial-offset)",
    "top-start": "inset-s-(--action-dial-offset) top-(--action-dial-offset)",
};

/** The Props of the ActionDial: the source of their values and defaults. */
export const actionDialProps = {
    label: { type: "text", required: true },
    links: { type: "text-list", required: true },
    hrefs: { type: "text-list", format: "url" },
    direction: {
        type: "enum",
        values: Object.keys(
            actionDialDirectionClasses,
        ) as ActionDialDirectionType[],
        default: "up",
    },
    position: {
        type: "enum",
        values: [
            "bottom-end",
            "bottom-start",
            "bottom-center",
            "top-end",
            "top-start",
        ],
        default: "bottom-end",
    },
    defaultOpen: { type: "boolean", default: false },
    offset: { type: "number", default: 24 },
    closeOnEscape: { type: "boolean", default: true },
    closeOnClickOutside: { type: "boolean", default: true },
    openOnHover: { type: "boolean", default: true },
} as const;

/**
 * The ActionDial: a round button at an edge of the window that opens a few
 * actions beside it. In a Page document each action is a link.
 */
export const actionDialDefinition: ComponentDefinitionType<
    typeof actionDialProps
> = /* @__PURE__ */ defineComponent({
    name: "ActionDial",
    description: "A round button that opens more round buttons.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        trigger: { element: "button", nameRequired: true },
        list: { element: "ul", nameRequired: true },
        item: { element: "button", nameRequired: true },
    },
    children: [],
    props: actionDialProps,
    classes: actionDialClasses,
});

/**
 * Gives the classes of the list of actions.
 *
 * @example
 * actionDialClassName("up");
 * @see {@link actionDialDefinition} The Definition of the ActionDial.
 */
export function actionDialClassName(
    direction: ActionDialDirectionType,
): string {
    return classNameOf(actionDialClasses, { direction });
}

/**
 * Gives the classes the element around the button adds to those of a
 * FloatingActionButton: the size of the button, and its space from the edges of
 * the window, which is the `--action-dial-offset` of the same element.
 *
 * @example
 * actionDialTriggerClassName("bottom-end");
 * @see {@link actionDialDefinition} The Definition of the ActionDial.
 */
export function actionDialTriggerClassName(
    position: FloatingActionButtonPositionType,
): string {
    return `${triggerClasses} ${positionClasses[position]}`;
}

/**
 * Gives the classes an action adds to those of a Button.
 *
 * @example
 * actionDialItemClassName("outline");
 * @see {@link actionDialDefinition} The Definition of the ActionDial.
 */
export function actionDialItemClassName(variant: ButtonVariantType): string {
    return variant === "outline"
        ? `${itemClasses} ${itemOutlineClasses}`
        : itemClasses;
}

/**
 * Gives the classes of the plus of an ActionDial, which turns as it opens.
 *
 * @example
 * actionDialPlusClassName(true);
 * @see {@link actionDialDefinition} The Definition of the ActionDial.
 */
export function actionDialPlusClassName(open: boolean): string {
    return open
        ? "size-5 rotate-45 transition-transform motion-reduce:transition-none"
        : "size-5 transition-transform motion-reduce:transition-none";
}
