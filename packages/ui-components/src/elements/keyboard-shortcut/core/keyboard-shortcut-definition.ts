/**
 * The styled KeyboardShortcut's Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** A value of the KeyboardShortcut's `variant` Prop. */
export type KeyboardShortcutVariantType = keyof typeof variantClasses;
/** A value of the KeyboardShortcut's `size` Prop. */
export type KeyboardShortcutSizeType = keyof typeof sizeClasses;

const variantClasses = {
    plain: "",
    // A box for each key, at least as wide as it is high.
    filled: "gap-1 *:min-w-[calc(1lh+0.25rem)] *:rounded-md *:bg-muted-light *:px-1 *:py-0.5 *:text-center",
} as const;

const sizeClasses = {
    sm: "text-xxs",
    md: "text-xs",
    lg: "text-sm",
} as const;

const keyboardShortcutClasses = {
    base: "inline-flex items-center font-medium whitespace-nowrap text-muted-foreground *:[font:inherit]",
    variants: { variant: variantClasses, size: sizeClasses },
};

/** The Props of the KeyboardShortcut: the source of their values and defaults. */
export const keyboardShortcutProps = {
    keys: { type: "text", format: "shortcut", required: true },
    allowInFields: { type: "boolean", default: false },
    variant: {
        type: "enum",
        values: Object.keys(variantClasses) as KeyboardShortcutVariantType[],
        default: "plain",
    },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as KeyboardShortcutSizeType[],
        default: "md",
    },
} as const;

/**
 * The KeyboardShortcut: shows the `keys` of a shortcut and runs it while it is
 * on the page.
 */
export const keyboardShortcutDefinition: ComponentDefinitionType<
    typeof keyboardShortcutProps
> = /* @__PURE__ */ defineComponent({
    name: "KeyboardShortcut",
    description: "Shows a shortcut, and runs it while it is on the page.",
    pattern: "static",
    parts: { root: { element: "span" }, key: { element: "kbd" } },
    children: [],
    props: keyboardShortcutProps,
    classes: keyboardShortcutClasses,
});

/**
 * Gives the classes of the keys, which are read as one label.
 *
 * @example
 * keyboardShortcutClassName({ variant: "filled", size: "md" });
 * @see {@link keyboardShortcutDefinition} The Definition of the
 * KeyboardShortcut.
 */
export function keyboardShortcutClassName(input: {
    /** The Variant to draw. */
    readonly variant: KeyboardShortcutVariantType;
    /** The size to draw. */
    readonly size: KeyboardShortcutSizeType;
}): string {
    return classNameOf(keyboardShortcutClasses, input);
}
