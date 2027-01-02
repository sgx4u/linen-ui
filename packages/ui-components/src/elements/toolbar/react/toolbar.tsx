/** The styled Toolbar and its Parts. */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Slot, usePointerFocus } from "linen-ui/react";
import {
    Separator,
    type SeparatorPropsType,
} from "../../separator/react/separator.js";
import {
    toolbarClassName,
    toolbarGroupClassName,
    toolbarProps,
    toolbarSeparatorClassName,
    type ToolbarOrientationType,
    type ToolbarSizeType,
    type ToolbarVariantType,
} from "../core/toolbar-definition.js";
import { keepOneStop, moveInToolbar } from "../core/toolbar-keys.js";

/** The Props of a `Toolbar`, and every other one of a `div`. */
export type ToolbarPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-label" | "aria-orientation"
> & {
    /** The accessible name of the toolbar. */
    readonly label: string;
    /**
     * A row or a column, which also says which arrow keys move.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: ToolbarOrientationType | undefined;
    /**
     * The look: `outline` has a border, `filled` a grey fill, `ghost` nothing
     * and `floating` a border and a shadow.
     * @defaultValue `"outline"`
     */
    readonly variant?: ToolbarVariantType | undefined;
    /**
     * The space inside and between the controls: `sm` or `md`.
     * @defaultValue `"md"`
     */
    readonly size?: ToolbarSizeType | undefined;
    /**
     * Whether controls that do not fit go on in another line. They scroll
     * otherwise, without a scrollbar.
     * @defaultValue `false`
     */
    readonly wrap?: boolean | undefined;
};

/** The Props of a `ToolbarGroup`, and every other one of a `div`. */
export type ToolbarGroupPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "aria-label"
> & {
    /** The accessible name of the group. */
    readonly label: string;
};

/** The Props of a `ToolbarSeparator`: those of a `Separator`. */
export type ToolbarSeparatorPropsType = Omit<SeparatorPropsType, "orientation">;

const ToolbarContext = createContext<ToolbarOrientationType>("horizontal");

/**
 * Renders a named `toolbar` of controls, such as Buttons, Toggles, a
 * ToggleGroup, a menu trigger or a field.
 *
 * The Tab key reaches one control of it: the one that had focus last, or the
 * first. The arrow keys, Home and End go to the others, mirrored in right to
 * left. A text field keeps its arrows until the caret is at an end of it, and
 * Home and End there stay in the field. A slider or a number field needs every
 * arrow, so the Tab key reaches it by itself. A control that is disabled is
 * passed by, but one that its own press disables with `focusableWhenDisabled`
 * keeps the focus, and the arrows go on from it. The keys that move are not passed on to
 * `onKeyDown`. Your `onKeyDownCapture` runs first, and its `preventDefault`
 * stops ours.
 *
 * @example
 * <Toolbar label="Text format">
 *     <Toggle aria-label="Bold"><Bold aria-hidden="true" /></Toggle>
 *     <ToolbarSeparator />
 *     <Button variant="ghost" size="sm">Link</Button>
 * </Toolbar>
 * @see {@link ToolbarGroup}
 */
export function Toolbar({
    label,
    orientation = toolbarProps.orientation.default,
    variant = toolbarProps.variant.default,
    size = toolbarProps.size.default,
    wrap = toolbarProps.wrap.default,
    className,
    onKeyDownCapture,
    ref,
    ...props
}: ToolbarPropsType): ReactElement {
    const [bar, setBar] = useState<HTMLElement | null>(null);
    usePointerFocus();

    useLayoutEffect(() => (bar === null ? undefined : keepOneStop(bar)), [bar]);

    return (
        <ToolbarContext value={orientation}>
            {/* Joins the ref of the caller with ours. */}
            <Slot ref={setBar}>
                <div
                    data-slot="toolbar"
                    {...props}
                    ref={ref}
                    role="toolbar"
                    aria-label={label}
                    aria-orientation={orientation}
                    className={cn(
                        toolbarClassName({ orientation, variant, size, wrap }),
                        className,
                    )}
                    // Before a ToggleGroup inside, which would keep the arrows.
                    onKeyDownCapture={(event) => {
                        onKeyDownCapture?.(event);
                        if (
                            !event.defaultPrevented &&
                            moveInToolbar(
                                event.currentTarget,
                                event.nativeEvent,
                                orientation,
                            )
                        ) {
                            event.stopPropagation();
                        }
                    }}
                />
            </Slot>
        </ToolbarContext>
    );
}

/**
 * Renders a named group of controls inside a Toolbar.
 *
 * @example
 * <ToolbarGroup label="History">
 *     <Button variant="ghost" size="icon-sm" aria-label="Undo">
 *         <Undo2 aria-hidden="true" />
 *     </Button>
 * </ToolbarGroup>
 * @see {@link Toolbar}
 */
export function ToolbarGroup({
    label,
    className,
    ...props
}: ToolbarGroupPropsType): ReactElement {
    const orientation = useContext(ToolbarContext);

    return (
        <div
            data-slot="toolbar-group"
            {...props}
            role="group"
            aria-label={label}
            className={cn(toolbarGroupClassName(orientation), className)}
        />
    );
}

/**
 * Renders a rule between controls of a Toolbar, across its direction.
 *
 * @example
 * <ToolbarSeparator />
 * @see {@link Toolbar}
 */
export function ToolbarSeparator({
    className,
    ...props
}: ToolbarSeparatorPropsType): ReactElement {
    const orientation = useContext(ToolbarContext);

    return (
        <Separator
            data-slot="toolbar-separator"
            {...props}
            orientation={
                orientation === "horizontal" ? "vertical" : "horizontal"
            }
            className={cn(toolbarSeparatorClassName(orientation), className)}
        />
    );
}
