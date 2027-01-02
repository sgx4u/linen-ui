/**
 * The styled ToggleGroup: Toggles that share one value.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, focusByKey } from "linen-ui";
import {
    toggleGroupClassName,
    toggleGroupProps,
    type ToggleGroupOrientationType,
} from "../core/toggle-group-definition.js";
import {
    type ToggleSizeType,
    type ToggleVariantType,
} from "../../toggle/core/toggle-definition.js";
import { Slot, useFormValue } from "linen-ui/react";
import { Toggle, type TogglePropsType } from "../../toggle/react/toggle.js";

/** The Props of a ToggleGroup, and every other one of its `div`. */
export type ToggleGroupPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "defaultValue"
> & {
    /** The accessible name of the group. */
    readonly label: string;
    /** The values of the Toggles that are pressed. Giving it controls them. */
    readonly value?: readonly string[] | undefined;
    /**
     * The values of the Toggles that start pressed.
     * @defaultValue `[]`
     */
    readonly defaultValue?: readonly string[] | undefined;
    /** Runs with the values the user asks for. */
    readonly onValueChange?: ((value: readonly string[]) => void) | undefined;
    /**
     * Whether several Toggles can be pressed at once. One of them is let go of
     * when another is pressed otherwise.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /**
     * Whether the first Toggle that is pressed, or else the first that can be, has
     * focus as soon as it is drawn.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * Whether no Toggle can be pressed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the Toggles are side by side or below each other, which also says
     * which arrow keys move between them.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: ToggleGroupOrientationType | undefined;
    /**
     * The variant of the Toggles, unless one has its own.
     * @defaultValue `"outline"`
     */
    readonly variant?: ToggleVariantType | undefined;
    /**
     * The size of the Toggles, unless one has its own. Left out, a
     * `ToggleGroupItem` is `icon`, a square for an icon alone, and the default
     * is for the words of `options`.
     * @defaultValue `"md"`
     */
    readonly size?: ToggleSizeType | undefined;
    /**
     * How it stands: `none` or `danger`, which a `FieldControl` gives with an
     * error. It is in `data-status`, for a style of your own.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
    /**
     * The Toggles as words, each of which is also its value. One given twice
     * is one.
     */
    readonly options?: readonly string[] | undefined;
    /** More Toggles, each a `ToggleGroupItem`. */
    readonly children?: ReactNode;
};

/** The Props of a `ToggleGroupItem`: those of a Toggle, with a value. */
export type ToggleGroupItemPropsType = Omit<
    TogglePropsType,
    "pressed" | "defaultPressed" | "onPressedChange" | "value"
> & {
    /** The value this Toggle stands for. */
    readonly value: string;
};

/** What a ToggleGroup shares with its Toggles. */
type ToggleGroupSharedType = {
    /** The values that are pressed. */
    readonly value: readonly string[];
    /** Whether the whole group is disabled. */
    readonly disabled: boolean;
    /** What a Toggle looks like when it does not say so itself. */
    readonly style: Required<Pick<ToggleGroupPropsType, "variant" | "size">>;
    /** Presses a value, or lets go of it. */
    readonly toggle: (value: string) => void;
};

const ToggleGroupContext = createContext<ToggleGroupSharedType | null>(null);

/**
 * Renders Toggles that belong together.
 *
 * It is a `group` named by `label`. The Tab key goes through the Toggles, and
 * so do the arrow keys, Home and End.
 *
 * @example
 * <ToggleGroup label="Alignment" defaultValue={["left"]}>
 *     <ToggleGroupItem value="left" aria-label="Left">
 *         <AlignLeft aria-hidden="true" />
 *     </ToggleGroupItem>
 *     <ToggleGroupItem value="right" aria-label="Right">
 *         <AlignRight aria-hidden="true" />
 *     </ToggleGroupItem>
 * </ToggleGroup>
 * @example
 * <ToggleGroup label="Range" options={["Day", "Week"]} />
 */
export function ToggleGroup({
    label,
    value: valueProp,
    defaultValue = toggleGroupProps.defaultValue.default,
    onValueChange,
    multiple = toggleGroupProps.multiple.default,
    autoFocus = false,
    disabled = toggleGroupProps.disabled.default,
    orientation = toggleGroupProps.orientation.default,
    variant = toggleGroupProps.variant.default,
    size,
    state = "none",
    options = [],
    "aria-label": ariaLabel = label,
    className,
    onKeyDown,
    children,
    ...props
}: ToggleGroupPropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const box = useRef<HTMLElement>(null);
    // Only the group knows which of its Toggles is the first.
    const [startsFocused] = useState(autoFocus);
    useLayoutEffect(() => {
        if (!startsFocused) return;

        const group = box.current as HTMLElement;
        const first =
            group.querySelector<HTMLElement>("[aria-pressed=true]:enabled") ??
            group.querySelector<HTMLElement>("[aria-pressed]:enabled");
        first?.focus();
    }, [startsFocused]);

    return (
        <Slot ref={box}>
            <Slot ref={resets}>
                <div
                    data-slot="toggle-group"
                    data-status={state}
                    {...props}
                    role="group"
                    aria-label={ariaLabel}
                    // A Field gives it, and a group may not have it.
                    aria-required={undefined}
                    className={cn(toggleGroupClassName(orientation), className)}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        focusByKey(
                            event.nativeEvent,
                            event.currentTarget.querySelectorAll<HTMLElement>("[data-slot=toggle-group-item]"),
                            { orientation },
                        );
                    }}
                >
                    <ToggleGroupContext
                        value={{
                            value,
                            disabled,
                            style: { variant, size: size ?? "icon" },
                            toggle(item) {
                                const others = value.filter(
                                    (one) => one !== item,
                                );
                                if (others.length < value.length)
                                    setValue(others);
                                else
                                    setValue(
                                        multiple ? [...value, item] : [item],
                                    );
                            },
                        }}
                    >
                        {[...new Set(options)].map((option) => (
                            <ToggleGroupItem
                                key={option}
                                value={option}
                                size={size ?? toggleGroupProps.size.default}
                            >
                                {option}
                            </ToggleGroupItem>
                        ))}
                        {children}
                    </ToggleGroupContext>
                </div>
            </Slot>
        </Slot>
    );
}

/**
 * Renders one Toggle of a ToggleGroup. It has the look of the group unless its
 * own Props say otherwise. It is a square for an icon; words need a `size` such
 * as `md`.
 *
 * @throws {Error} When it is not inside a `ToggleGroup`.
 * @example
 * <ToggleGroupItem value="left" aria-label="Left">
 *     <AlignLeft aria-hidden="true" />
 * </ToggleGroupItem>
 * @see {@link ToggleGroup}
 */
export function ToggleGroupItem({
    value,
    disabled = false,
    variant,
    size,
    ...props
}: ToggleGroupItemPropsType): ReactElement {
    const group = useContext(ToggleGroupContext);
    if (group === null) {
        throw new Error("ToggleGroupItem must be inside a ToggleGroup.");
    }

    return (
        <Toggle
            {...props}
            variant={variant ?? group.style.variant}
            size={size ?? group.style.size}
            // Last, because the arrow keys find the items by it.
            data-slot="toggle-group-item"
            disabled={disabled || group.disabled}
            pressed={group.value.includes(value)}
            onPressedChange={() => {
                group.toggle(value);
            }}
        />
    );
}
