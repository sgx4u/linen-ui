/**
 * The styled FloatingActionButton's Definition. It is a place on the page
 * for a Button, which brings Press, the focus ring and the disabled look.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the FloatingActionButton's `position` Prop: the edge of the
 * window it stays at. `start` and `end` follow the text direction.
 */
export type FloatingActionButtonPositionType = keyof typeof positionClasses;

const baseClasses = "fixed z-40 *:min-h-14 *:min-w-14 *:rounded-full *:shadow-md";
const positionClasses = {
    "bottom-end": "inset-e-6 bottom-6",
    "bottom-start": "inset-s-6 bottom-6",
    "bottom-center": "bottom-6 left-1/2 w-max max-w-[calc(100%-3rem)] -translate-x-1/2",
    "top-end": "inset-e-6 top-6",
    "top-start": "inset-s-6 top-6",
} as const;

const floatingActionButtonClasses = {
    base: baseClasses,
    variants: { position: positionClasses },
};

/** The Props of the FloatingActionButton: the source of their values and defaults. */
export const floatingActionButtonProps = {
    label: { type: "text", required: true },
    position: {
        type: "enum",
        values: Object.keys(
            positionClasses,
        ) as FloatingActionButtonPositionType[],
        default: "bottom-end",
    },
} as const;

/**
 * The FloatingActionButton: a fixed place at an edge of the window for a round
 * Button. A Node of it holds no children.
 */
export const floatingActionButtonDefinition: ComponentDefinitionType<
    typeof floatingActionButtonProps
> = /* @__PURE__ */ defineComponent({
    name: "FloatingActionButton",
    description: "A round Button that stays at an edge of the window.",
    pattern: "static",
    parts: { root: { element: "div" } },
    children: [],
    nameProp: "label",
    props: floatingActionButtonProps,
    classes: floatingActionButtonClasses,
});

/**
 * Gives the classes of a FloatingActionButton for one position.
 *
 * They place the element and round the child inside it.
 *
 * @example
 * floatingActionButtonClassName("bottom-end");
 * @see {@link floatingActionButtonDefinition} The Definition of the
 * FloatingActionButton.
 */
export function floatingActionButtonClassName(
    position: FloatingActionButtonPositionType,
): string {
    return classNameOf(floatingActionButtonClasses, { position });
}
