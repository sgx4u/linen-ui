/**
 * The styled Icon's Definition. A Node names one of
 * its drawings; a caller in JSX can pass any SVG shapes as children.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType, PropsOfType } from "linen-ui";

/** A value of the Icon's `size` Prop. */
export type IconSizeType = keyof typeof sizeClasses;

/**
 * A value of the Icon's `name` Prop: a chevron, an arrow, an eye or a tick, drawn as the
 * Lucide icon of the same name. Any other icon is passed as children.
 */
export type IconNameType = PropsOfType<typeof iconDefinition>["name"];

// Tailwind's preflight makes an `svg` a block, which leaves the line of its words.
const baseClasses = "inline-block shrink-0 align-middle";

const sizeClasses = {
    xs: "size-3",
    sm: "size-4",
    md: "size-5",
    lg: "size-6",
    xl: "size-8",
} as const;

const iconClasses = { base: baseClasses, variants: { size: sizeClasses } };

/** The Props of the Icon: the source of their values and defaults. */
export const iconProps = {
    name: {
        type: "enum",
        values: [
            "chevron-up",
            "chevron-down",
            "chevron-left",
            "chevron-right",
            "arrow-up",
            "arrow-down",
            "arrow-left",
            "arrow-right",
            "arrow-up-left",
            "arrow-up-right",
            "arrow-down-left",
            "arrow-down-right",
            "chevrons-up",
            "chevrons-down",
            "chevrons-left",
            "chevrons-right",
            "arrow-big-up",
            "arrow-big-down",
            "arrow-big-left",
            "arrow-big-right",
            "move-up",
            "move-down",
            "move-left",
            "move-right",
            "move-up-left",
            "move-up-right",
            "move-down-left",
            "move-down-right",
            "eye",
            "eye-off",
            "check",
        ],
        required: true,
    },
    label: { type: "text" },
    size: {
        type: "enum",
        values: Object.keys(sizeClasses) as IconSizeType[],
        default: "md",
    },
} as const;

/**
 * The Icon: a small drawing in the text color. A Node names one in
 * its `name` Prop.
 */
export const iconDefinition: ComponentDefinitionType<typeof iconProps> =
    /* @__PURE__ */ defineComponent({
        name: "Icon",
        description: "A small drawing that follows the text color.",
        pattern: "static",
        parts: {
            root: { element: "svg" },
        },
        children: [],
        props: iconProps,
        classes: iconClasses,
    });

/**
 * Gives the classes of an Icon for one size.
 *
 * @example
 * iconClassName("sm");
 * @see {@link iconDefinition} The Definition of the Icon.
 */
export function iconClassName(size: IconSizeType): string {
    return classNameOf(iconClasses, { size });
}
