/**
 * The Action Bar's Definition: a floating Toolbar at an edge of the window, for
 * what can be done with a selection.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the Action Bar's `side` Prop. */
export type ActionBarSideType = keyof typeof sideClasses;

// The bar keeps out of the safe area of a phone, and lets presses beside it
// through.
const sideClasses = {
    bottom: "bottom-[max(1rem,env(safe-area-inset-bottom))] data-[state=closed]:translate-y-3 starting:translate-y-3",
    top: "top-[max(1rem,env(safe-area-inset-top))] data-[state=closed]:-translate-y-3 starting:-translate-y-3",
} as const;

const actionBarClasses = {
    base: "pointer-events-none fixed inset-x-0 z-40 flex justify-center px-2 transition-[opacity,translate,display] transition-discrete duration-normal ease-appear *:pointer-events-auto data-[state=closed]:hidden data-[state=closed]:opacity-0 motion-reduce:transition-none starting:opacity-0",
    variants: { side: sideClasses },
};

const partClasses = {
    count: "px-2 text-sm font-medium whitespace-nowrap tabular-nums",
} as const;

/** The Props of the Action Bar: the source of their values and defaults. */
export const actionBarProps = {
    label: { type: "text", required: true },
    side: {
        type: "enum",
        values: Object.keys(sideClasses) as ActionBarSideType[],
        default: "bottom",
    },
} as const;

/** The Action Bar: actions for a selection, that floats over the page. */
export const actionBarDefinition: ComponentDefinitionType<
    typeof actionBarProps
> = /* @__PURE__ */ defineComponent({
    name: "ActionBar",
    description: "Actions for what is selected.",
    pattern: "static",
    parts: { root: { element: "div", role: "toolbar", nameRequired: true } },
    children: "any",
    props: actionBarProps,
    nameProp: "label",
    classes: actionBarClasses,
});

/**
 * Gives the classes of the box that places an Action Bar.
 *
 * @example
 * actionBarClassName("bottom");
 * @see {@link actionBarDefinition} The Definition of the Action Bar.
 */
export function actionBarClassName(side: ActionBarSideType): string {
    return classNameOf(actionBarClasses, { side });
}

/** The name of a Part of an Action Bar that has classes of its own. */
export type ActionBarPartType = keyof typeof partClasses;

/**
 * Gives the classes of one Part of an Action Bar.
 *
 * @example
 * actionBarPartClassName("count");
 * @see {@link actionBarDefinition} The Definition of the Action Bar.
 */
export function actionBarPartClassName(part: ActionBarPartType): string {
    return partClasses[part];
}
