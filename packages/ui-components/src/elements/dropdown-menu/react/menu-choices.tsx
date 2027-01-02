/**
 * The items of a menu that keep a choice: a checkbox item, and the radio items
 * of which one is chosen.
 */

import {
    createContext,
    useContext,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import {
    menuIndicatorClassName,
    menuItemClassName,
} from "../core/dropdown-menu-item-definition.js";
import { Icon } from "../../icon/react/icon.js";
import { useMenu } from "./menu-layer.js";
import {
    DropdownMenuGroup,
    type DropdownMenuGroupPropsType,
} from "./menu-items.js";

/** The Props every item that keeps a choice has. */
type MenuChoicePropsType = Omit<
    ComponentPropsWithRef<"button">,
    "type" | "role" | "tabIndex" | "aria-checked"
> & {
    /**
     * Whether the menu stays open after the item is chosen.
     * @defaultValue `true`
     */
    readonly keepOpen?: boolean | undefined;
};

/**
 * The Props of a `DropdownMenuCheckboxItem`, and every other one of a `button`,
 * such as `disabled`.
 */
export type DropdownMenuCheckboxItemPropsType = MenuChoicePropsType & {
    /**
     * Whether the item is checked. The app keeps it, because the menu is gone
     * while it is closed.
     * @defaultValue `false`
     */
    readonly checked?: boolean | undefined;
    /** Runs with the state the user asks for. */
    readonly onCheckedChange?: ((checked: boolean) => void) | undefined;
};

/**
 * The Props of a `DropdownMenuRadioGroup`, and every other one of a
 * `DropdownMenuGroup`.
 */
export type DropdownMenuRadioGroupPropsType = Omit<
    DropdownMenuGroupPropsType,
    "defaultValue" | "aria-label"
> & {
    /**
     * The value of the item that is chosen. The app keeps it, because the menu is
     * gone while it is closed.
     */
    readonly value?: string | undefined;
    /** Runs with the value the user chooses. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /**
     * The accessible name of the group. Without it, a `DropdownMenuLabel` in the
     * group names it.
     */
    readonly label?: string | undefined;
};

/**
 * The Props of a `DropdownMenuRadioItem`, and every other one of a `button`,
 * such as `disabled`.
 */
export type DropdownMenuRadioItemPropsType = Omit<
    MenuChoicePropsType,
    "value"
> & {
    /** The value this item stands for. */
    readonly value: string;
};

/** What a radio group shares with its items. */
type RadioGroupSharedType = {
    /** The value of the chosen item. */
    readonly value: string | undefined;
    /** Chooses a value. */
    readonly choose: ((value: string) => void) | undefined;
};

const RadioGroupContext = createContext<RadioGroupSharedType | null>(null);

/** Renders the button of an item that keeps a choice, with a check mark at its
 * end while it is chosen. */
function MenuChoice({
    keepOpen = true,
    onChoose,
    onClick,
    className,
    children,
    checked,
    itemRole,
    slot,
    ...attributes
}: MenuChoicePropsType & {
    /** Whether the item is chosen. */
    readonly checked: boolean;
    /** Keeps the choice. */
    readonly onChoose: () => void;
    /** The role of the item. */
    readonly itemRole: "menuitemcheckbox" | "menuitemradio";
    /** The kebab-case name of the Part. */
    readonly slot: string;
}): ReactElement {
    const { close } = useMenu("A checkbox or radio item");

    return (
        <button
            {...attributes}
            // Last, because the menu finds its items by it.
            data-slot={slot}
            data-state={checked ? "checked" : "unchecked"}
            type="button"
            role={itemRole}
            aria-checked={checked}
            tabIndex={-1}
            className={cn(
                menuItemClassName({ tone: "plain", size: "md" }),
                className,
            )}
            onClick={(event) => {
                onClick?.(event);
                if (event.defaultPrevented) return;

                if (!keepOpen) close();
                onChoose();
            }}
        >
            {children}
            <span className={menuIndicatorClassName()} aria-hidden="true">
                {checked && <Icon name="check" size="sm" />}
            </span>
        </button>
    );
}

/**
 * Renders an item of a menu that is on or off, with a check mark while it is on.
 * The menu stays open after it is chosen. Your `onClick` runs first, and its
 * `preventDefault` stops the change.
 *
 * @throws {Error} When it is not inside a menu.
 * @example
 * <DropdownMenuCheckboxItem checked={ruler} onCheckedChange={setRuler}>
 *     Ruler
 * </DropdownMenuCheckboxItem>
 * @see {@link DropdownMenuRadioItem} One of several.
 */
export function DropdownMenuCheckboxItem({
    checked = false,
    onCheckedChange,
    ...props
}: DropdownMenuCheckboxItemPropsType): ReactElement {
    return (
        <MenuChoice
            {...props}
            itemRole="menuitemcheckbox"
            slot="dropdown-menu-checkbox-item"
            checked={checked}
            onChoose={() => {
                onCheckedChange?.(!checked);
            }}
        />
    );
}

/**
 * Holds `DropdownMenuRadioItem`s, of which one is chosen.
 *
 * @example
 * <DropdownMenuRadioGroup label="Theme" value={theme} onValueChange={setTheme}>
 *     <DropdownMenuRadioItem value="light">Light</DropdownMenuRadioItem>
 *     <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
 * </DropdownMenuRadioGroup>
 */
export function DropdownMenuRadioGroup({
    value,
    onValueChange,
    label,
    ...props
}: DropdownMenuRadioGroupPropsType): ReactElement {
    return (
        <RadioGroupContext value={{ value, choose: onValueChange }}>
            <DropdownMenuGroup
                data-slot="dropdown-menu-radio-group"
                aria-label={label}
                {...props}
            />
        </RadioGroupContext>
    );
}

/**
 * Renders one choice of a `DropdownMenuRadioGroup`, with a check mark
 * while it is the chosen one. The menu stays open after it is chosen. Your `onClick` runs first,
 * and its `preventDefault` stops the choice.
 *
 * @throws {Error} When it is not inside a `DropdownMenuRadioGroup` in a menu.
 * @example
 * <DropdownMenuRadioItem value="dark">Dark</DropdownMenuRadioItem>
 * @see {@link DropdownMenuRadioGroup}
 */
export function DropdownMenuRadioItem({
    value,
    ...props
}: DropdownMenuRadioItemPropsType): ReactElement {
    const group = useContext(RadioGroupContext);
    if (group === null) {
        throw new Error("DropdownMenuRadioItem must be inside a DropdownMenuRadioGroup.");
    }

    return (
        <MenuChoice
            {...props}
            itemRole="menuitemradio"
            slot="dropdown-menu-radio-item"
            checked={group.value === value}
            onChoose={() => {
                group.choose?.(value);
            }}
        />
    );
}
