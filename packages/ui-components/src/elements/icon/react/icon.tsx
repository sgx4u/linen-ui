/**
 * The styled Icon. Markup and classes only. An icon with a name is a
 * Lucide icon; any other icon is passed as children.
 */

import type { ComponentPropsWithRef, ReactElement, ReactNode } from "react";
import {
    ArrowBigDown,
    ArrowBigLeft,
    ArrowBigRight,
    ArrowBigUp,
    ArrowDown,
    ArrowDownLeft,
    ArrowDownRight,
    ArrowLeft,
    ArrowRight,
    ArrowUp,
    ArrowUpLeft,
    ArrowUpRight,
    Check,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    ChevronUp,
    ChevronsDown,
    ChevronsLeft,
    ChevronsRight,
    ChevronsUp,
    Eye,
    EyeOff,
    MoveDown,
    MoveDownLeft,
    MoveDownRight,
    MoveLeft,
    MoveRight,
    MoveUp,
    MoveUpLeft,
    MoveUpRight,
} from "lucide-react";
import { cn } from "linen-ui";
import {
    iconClassName,
    type IconSizeType,
    type IconNameType,
    iconProps,
} from "../core/icon-definition.js";

const namedIcons = {
    "chevron-up": ChevronUp,
    "chevron-down": ChevronDown,
    "chevron-left": ChevronLeft,
    "chevron-right": ChevronRight,
    "arrow-up": ArrowUp,
    "arrow-down": ArrowDown,
    "arrow-left": ArrowLeft,
    "arrow-right": ArrowRight,
    "arrow-up-left": ArrowUpLeft,
    "arrow-up-right": ArrowUpRight,
    "arrow-down-left": ArrowDownLeft,
    "arrow-down-right": ArrowDownRight,
    "chevrons-up": ChevronsUp,
    "chevrons-down": ChevronsDown,
    "chevrons-left": ChevronsLeft,
    "chevrons-right": ChevronsRight,
    "arrow-big-up": ArrowBigUp,
    "arrow-big-down": ArrowBigDown,
    "arrow-big-left": ArrowBigLeft,
    "arrow-big-right": ArrowBigRight,
    "move-up": MoveUp,
    "move-down": MoveDown,
    "move-left": MoveLeft,
    "move-right": MoveRight,
    "move-up-left": MoveUpLeft,
    "move-up-right": MoveUpRight,
    "move-down-left": MoveDownLeft,
    "move-down-right": MoveDownRight,
    eye: Eye,
    "eye-off": EyeOff,
    check: Check,
} satisfies Record<IconNameType, unknown>;

const mirroredNames: ReadonlySet<IconNameType> = new Set([
    "chevron-left",
    "chevron-right",
    "arrow-left",
    "arrow-right",
    "arrow-up-left",
    "arrow-up-right",
    "arrow-down-left",
    "arrow-down-right",
    "chevrons-left",
    "chevrons-right",
    "arrow-big-left",
    "arrow-big-right",
    "move-left",
    "move-right",
    "move-up-left",
    "move-up-right",
    "move-down-left",
    "move-down-right",
]);

/** The Props of an Icon: its own, and every one of an `svg`. */
export type IconPropsType = Omit<ComponentPropsWithRef<"svg">, "name"> & {
    /**
     * The name of the icon, such as `"arrow-up-right"`. It is drawn when there are
     * no children.
     */
    readonly name?: IconNameType;
    /**
     * The accessible name of the icon. With none, or an empty one, the icon is
     * hidden from a screen reader.
     */
    readonly label?: string;
    /**
     * The width and height: `xs`, `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: IconSizeType;
    /** SVG shapes in a 24 by 24 box, drawn with the text color. */
    readonly children?: ReactNode;
};

/**
 * Renders an `svg` in a 24 by 24 box, stroked with the current text color.
 *
 * Children are the shapes; with none, the Lucide icon named by `name` is
 * drawn, and with neither the `svg` is empty. One that points left or
 * right turns over under `dir="rtl"`. Without `label` it is hidden from a
 * screen reader, because it only decorates; with `label` it is an image with
 * that name.
 *
 * @example
 * <Icon name="chevron-right" size="sm" label="Next" />
 */
export function Icon({
    name,
    label,
    size = iconProps.size.default,
    children,
    className,
    role,
    "aria-label": ariaLabel,
    "aria-hidden": ariaHidden,
    ...props
}: IconPropsType): ReactElement {
    const text = label || ariaLabel;
    const labelled = Boolean(text || props["aria-labelledby"]);

    const naming = {
        role: role ?? (labelled ? "img" : undefined),
        "aria-label": text || undefined,
        "aria-hidden": labelled ? ariaHidden : (ariaHidden ?? true),
    } as const;

    if (!children && name !== undefined) {
        const NamedIcon = namedIcons[name];

        return (
            <NamedIcon
                data-slot="icon"
                {...props}
                {...naming}
                className={cn(
                    iconClassName(size),
                    mirroredNames.has(name) && "rtl:-scale-x-100",
                    className,
                )}
            />
        );
    }

    return (
        <svg
            data-slot="icon"
            className={cn(iconClassName(size), className)}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            {...props}
            {...naming}
        >
            {children}
        </svg>
    );
}
