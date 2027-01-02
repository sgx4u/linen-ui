/**
 * The styled ButtonGroup's Definition. The classes join the
 * buttons inside and draw a line between them: direct children in JSX, and
 * buttons wrapped by a Page Node's host.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/**
 * A value of the ButtonGroup's `orientation` Prop: the line the buttons sit
 * on.
 */
export type ButtonGroupOrientationType = keyof typeof orientationClasses;

// `:not([popover])` leaves the items of an open menu alone, which is inside the
// group too.
// `z-1` puts the focused button above the others, and below a StickyBox.
const baseClasses = "inline-flex max-w-full flex-wrap items-stretch [&>:is(button,a),&>div:not([popover])>:is(button,a)]:relative [&>:is(button,a),&>div:not([popover])>:is(button,a)]:rounded-none [&>:is(button,a):focus-visible,&>div:not([popover])>:is(button,a):focus-visible]:z-1";

// `border-s-border` and `border-t-border`: each button after the first draws the
// line between it and the one before, because a `primary` or `ghost` Button has no
// border of its own. The other sides keep the color of the Button.
// The `hr` is the ButtonGroupSeparator, alone or in the host of its Node: the
// buttons on its sides are ends too. Between a button and the `hr` there may be the
// layer the button opens, or the words a ButtonModule tells a screen reader, and
// before those the `aria-live` words of a press that is pending.
const orientationClasses = {
    row: "flex-row [&>:is(button,a):is(:first-child,:is(hr,div:has(>hr))+*)]:rounded-s-md [&>:is(button,a):is(:not(:has(~:is(button,a))),:has(+hr),:has(+:is([popover],[role=status],[aria-live])+hr),:has(+[aria-live]+:is([popover],[role=status])+hr))]:rounded-e-md [&>:is(button,a):not(:first-child,:is(hr,div:has(>hr))+*)]:-ms-px [&>:is(button,a):not(:first-child,:is(hr,div:has(>hr))+*)]:border-s [&>:is(button,a):not(:first-child,:is(hr,div:has(>hr))+*)]:border-s-border [&>div:not([popover]):is(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:rounded-s-md [&>div:not([popover]):is(:last-child,:has(+hr,+div>hr))>:is(button,a)]:rounded-e-md [&>div:not([popover]):not(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:-ms-px [&>div:not([popover]):not(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:border-s [&>div:not([popover]):not(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:border-s-border",
    column: "flex-col [&>:is(button,a):is(:first-child,:is(hr,div:has(>hr))+*)]:rounded-t-md [&>:is(button,a):is(:not(:has(~:is(button,a))),:has(+hr),:has(+:is([popover],[role=status],[aria-live])+hr),:has(+[aria-live]+:is([popover],[role=status])+hr))]:rounded-b-md [&>:is(button,a):not(:first-child,:is(hr,div:has(>hr))+*)]:-mt-px [&>:is(button,a):not(:first-child,:is(hr,div:has(>hr))+*)]:border-t [&>:is(button,a):not(:first-child,:is(hr,div:has(>hr))+*)]:border-t-border [&>div:not([popover]):is(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:rounded-t-md [&>div:not([popover]):is(:last-child,:has(+hr,+div>hr))>:is(button,a)]:rounded-b-md [&>div:not([popover]):not(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:-mt-px [&>div:not([popover]):not(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:border-t [&>div:not([popover]):not(:first-child,:is(hr,div:has(>hr))+*)>:is(button,a)]:border-t-border",
} as const;

const buttonGroupClasses = {
    base: baseClasses,
    variants: { orientation: orientationClasses },
};

/** The Props of the ButtonGroup: the source of their values and defaults. */
export const buttonGroupProps = {
    label: { type: "text", required: true },
    orientation: {
        type: "enum",
        values: Object.keys(orientationClasses) as ButtonGroupOrientationType[],
        default: "row",
    },
} as const;

/**
 * The ButtonGroup: a named `group` whose buttons are joined, with a thin line
 * between them. It takes any child.
 *
 * @decision A `1px` line in the `border` color divides the buttons, whatever
 * their Variant.
 */
export const buttonGroupDefinition: ComponentDefinitionType<
    typeof buttonGroupProps
> = /* @__PURE__ */ defineComponent({
    name: "ButtonGroup",
    description: "Joins the buttons inside it, with a thin line between them.",
    pattern: "static",
    parts: {
        root: { element: "div", role: "group", nameRequired: true },
    },
    children: "any",
    props: buttonGroupProps,
    classes: buttonGroupClasses,
});

/**
 * Gives the classes of a ButtonGroup for one orientation.
 *
 * The classes style buttons that are direct children and buttons wrapped in a
 * `div`, as a Page Node's host is.
 *
 * @example
 * buttonGroupClassName("row");
 * @see {@link buttonGroupDefinition} The Definition of the ButtonGroup.
 */
export function buttonGroupClassName(
    orientation: ButtonGroupOrientationType,
): string {
    return classNameOf(buttonGroupClasses, { orientation });
}
