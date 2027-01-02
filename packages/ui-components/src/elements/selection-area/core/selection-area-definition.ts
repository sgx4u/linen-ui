/**
 * The styled SelectionArea's Definition. The Parts take the picked ids from the
 * app, and the module holds them.
 */

import { classNameOf, cn, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

const baseClasses = "relative flex min-h-24 flex-wrap content-start gap-2 rounded-xl border bg-background p-2 select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-disabled:opacity-50";
const itemClasses = "rounded-md border bg-background px-3 py-2 text-sm wrap-anywhere text-foreground aria-selected:border-primary aria-selected:bg-muted-accent in-focus:data-current:outline-2 in-focus:data-current:outline-offset-2 in-focus:data-current:outline-primary in-data-pointer-input:data-current:outline-none forced-colors:aria-selected:bg-[Highlight] forced-colors:aria-selected:text-[HighlightText]";
const boxClasses = "pointer-events-none absolute z-10 rounded-md border border-primary bg-ring forced-colors:border-[Highlight]";

const selectionAreaClasses = { base: baseClasses };

/** The Props of the SelectionArea: the source of their values and defaults. */
export const selectionAreaProps = {
    label: { type: "text", required: true },
    options: { type: "text-list", required: true },
    name: { type: "text" },
    defaultValue: { type: "text-list", default: [] as readonly string[] },
    disabled: { type: "boolean", default: false },
} as const;

/**
 * The SelectionArea: a `listbox` whose items are picked by a press, a range or
 * a dragged rectangle. In a Page document its items are words.
 */
export const selectionAreaDefinition: ComponentDefinitionType<
    typeof selectionAreaProps
> = /* @__PURE__ */ defineComponent({
    name: "SelectionArea",
    description: "A listbox whose items are picked by a press, a range or a dragged rectangle.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "listbox", nameRequired: true },
        item: { element: "div", role: "option" },
        box: { element: "div" },
    },
    children: [],
    props: selectionAreaProps,
    nameProp: "label",
    classes: selectionAreaClasses,
});

/**
 * Gives the classes of the listbox.
 *
 * @example
 * selectionAreaClassName();
 * @see {@link selectionAreaDefinition} The Definition of the SelectionArea.
 * @see {@link selectionAreaItemClassName} Gives the classes of one item.
 * @see {@link selectionAreaBoxClassName} Gives the classes of the dragged rectangle.
 */
export function selectionAreaClassName(): string {
    return classNameOf(selectionAreaClasses);
}

/**
 * Gives the classes of one item.
 *
 * The selected and current looks come from `aria-selected` and `data-current`.
 * The current one shows while the area has focus, and not after a press of the
 * mouse on a page that `usePointerFocus` watches.
 *
 * @example
 * selectionAreaItemClassName();
 * @see {@link selectionAreaDefinition} The Definition of the SelectionArea.
 * @see {@link selectionAreaClassName} Gives the classes of the listbox.
 */
export function selectionAreaItemClassName(): string {
    return cn(itemClasses);
}

/**
 * Gives the classes of the rectangle that shows what a drag selects.
 *
 * @example
 * selectionAreaBoxClassName();
 * @see {@link selectionAreaDefinition} The Definition of the SelectionArea.
 * @see {@link selectionAreaClassName} Gives the classes of the listbox.
 */
export function selectionAreaBoxClassName(): string {
    return cn(boxClasses);
}
