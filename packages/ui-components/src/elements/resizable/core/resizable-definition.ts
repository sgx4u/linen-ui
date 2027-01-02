/**
 * The styled Resizable's Definition. The first child is one panel and the
 * second is the other; a Resizable inside a panel splits it again. Sizes
 * are the first panel's, in percent.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the Resizable's `direction` Prop: `row` puts the panels side by
 * side and `column` one above the other.
 */
export type ResizableDirectionType = keyof typeof directionClasses;

const baseClasses = "flex size-full min-h-0 min-w-0";
const directionClasses = { row: "flex-row", column: "flex-col" } as const;
// The line is thin, and `after` makes the place to press on it wide enough.
const handleClasses = {
    row: "w-px cursor-col-resize after:-inset-x-2 after:inset-y-0",
    column: "h-px cursor-row-resize after:inset-x-0 after:-inset-y-2",
};

const resizableClasses = {
    base: baseClasses,
    variants: { direction: directionClasses },
};

/** The Props of the Resizable: the source of their values and defaults. */
export const resizableProps = {
    label: { type: "text", required: true },
    direction: {
        type: "enum",
        values: Object.keys(directionClasses) as ResizableDirectionType[],
        default: "row",
    },
    size: { type: "number", min: 0, max: 100, default: 50 },
    min: { type: "number", min: 0, max: 100, default: 0 },
    max: { type: "number", min: 0, max: 100, default: 100 },
} as const;

/**
 * The Resizable: two panels with a handle between them, where `size`, `min`
 * and `max` are the first panel's share in percent.
 */
export const resizableDefinition: ComponentDefinitionType<
    typeof resizableProps
> = /* @__PURE__ */ defineComponent({
    name: "Resizable",
    description: "Two panels with a handle between them.",
    pattern: "static",
    parts: {
        root: { element: "div" },
        panel: { element: "div" },
        handle: { element: "div", role: "separator", nameRequired: true },
    },
    children: "any",
    props: resizableProps,
    classes: resizableClasses,
});

/**
 * Gives the classes of a Resizable for one direction.
 *
 * @example
 * resizableClassName("row");
 * @see {@link resizableDefinition} The Definition of the Resizable.
 * @see {@link resizableHandleClassName} Gives the classes of the handle for
 * one direction.
 */
export function resizableClassName(direction: ResizableDirectionType): string {
    return classNameOf(resizableClasses, { direction });
}

/**
 * Gives the classes of the handle for one direction.
 *
 * @example
 * resizableHandleClassName("row");
 * @see {@link resizableDefinition} The Definition of the Resizable.
 * @see {@link resizableClassName} Gives the classes of a Resizable for
 * one direction.
 */
export function resizableHandleClassName(
    direction: ResizableDirectionType,
): string {
    return `peer relative z-1 shrink-0 touch-none bg-border transition-colors after:absolute hover:bg-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:bg-muted-foreground has-[span:active]:cursor-grabbing forced-colors:bg-[ButtonText] ${handleClasses[direction]}`;
}

/**
 * Gives the classes of a panel. The sized one has its own width or height, and
 * the other takes what is left.
 *
 * @example
 * resizablePanelClassName(true);
 * @see {@link resizableDefinition} The Definition of the Resizable.
 */
export function resizablePanelClassName(sized: boolean): string {
    return `relative min-h-0 min-w-0 overflow-auto${sized ? "" : " flex-1"}`;
}

const gripClasses = {
    row: "h-5 w-3.5",
    column: "h-3.5 w-5",
};

/**
 * Gives the classes of the small grip in the middle of the handle. It is above
 * the place to press of the line, so it shows its own cursor, a hand.
 *
 * @example
 * resizableGripClassName("row");
 * @see {@link resizableHandleClassName} Gives the classes of the handle.
 */
export function resizableGripClassName(
    direction: ResizableDirectionType,
): string {
    return `absolute top-1/2 left-1/2 z-1 flex -translate-1/2 cursor-grab items-center justify-center rounded-md border bg-background text-muted-foreground active:cursor-grabbing [&_svg]:size-3 [&_svg]:shrink-0 ${gripClasses[direction]}`;
}

const stepsClasses = { row: "flex-row", column: "flex-col" };

/**
 * Gives the classes of the box with the two buttons beside the handle. It takes no
 * space, and shows while the handle has the focus.
 *
 * @example
 * resizableStepsClassName("row");
 * @see {@link resizableHandleClassName} Gives the classes of the handle.
 */
export function resizableStepsClassName(
    direction: ResizableDirectionType,
): string {
    return `z-2 hidden size-0 items-center justify-center gap-6 self-center peer-focus:flex focus-within:flex ${stepsClasses[direction]}`;
}

/**
 * Gives the classes of one of those buttons.
 *
 * @example
 * resizableStepClassName();
 * @see {@link resizableStepsClassName} Gives the classes of their box.
 */
export function resizableStepClassName(): string {
    return "flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full border bg-background text-foreground shadow-sm hover:bg-muted-accent disabled:invisible [&_svg]:size-4 rtl:[&_svg]:-scale-x-100";
}
