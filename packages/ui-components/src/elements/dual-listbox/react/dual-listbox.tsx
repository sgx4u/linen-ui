/**
 * The Parts of the styled DualListbox: the root that holds what is chosen, the two
 * panels with their lists, and the buttons that move items between them.
 */

import {
    createContext,
    useContext,
    useLayoutEffect,
    useRef,
    useState,
    type AriaAttributes,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import {
    ChevronLeft,
    ChevronRight,
    ChevronsLeft,
    ChevronsRight,
    type LucideIcon,
} from "lucide-react";
import { cn } from "linen-ui";
import {
    dualListboxActionsClassName,
    dualListboxArrowClassName,
    dualListboxClassName,
    dualListboxListClassName,
    dualListboxPartClassName,
    dualListboxProps,
    type DualListboxOrientationType,
} from "../core/dual-listbox-definition.js";
import { isDrawn, optionsOf, Slot, useFormValue } from "linen-ui/react";
import { Button, type ButtonPropsType } from "../../button/react/button.js";
import type {
    OutlineButtonType,
    OwnFocusableButtonType,
    SmallButtonType,
} from "../../button/react/button-defaults.js";
import { nameFor } from "../../button/react/name-for.js";
import { RequiredValue } from "../../field/react/required-value.js";
import {
    SelectionArea,
    SelectionAreaItem,
} from "../../selection-area/react/selection-area.js";

/** One item of a DualListbox. */
export type DualListboxOptionType = {
    /** The value, different from every other. */
    readonly value: string;
    /** The words the item shows. */
    readonly label: string;
};

/** Which list a Part belongs to: what there is, or what is chosen. */
export type DualListboxSideType = "source" | "destination";

/** The Props of a `DualListbox`, and every other one of a `div`. */
export type DualListboxPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "defaultValue"
> & {
    /** The accessible name of the two lists together. */
    readonly label: string;
    /**
     * Every item, on either side, in the order they are shown. A string is an item
     * whose value is its words, and one given twice is one item.
     */
    readonly options: readonly (string | DualListboxOptionType)[];
    /**
     * The name each chosen value is sent under in a form, in the order the items
     * are shown. Without one, or while it is `disabled`, nothing is sent.
     */
    readonly name?: string | undefined;
    /** The values of the chosen items. Giving it controls the DualListbox. */
    readonly value?: readonly string[] | undefined;
    /**
     * The values of the items that start chosen.
     * @defaultValue `[]`
     */
    readonly defaultValue?: readonly string[] | undefined;
    /** Runs with the values that are to be chosen. */
    readonly onValueChange?: ((value: readonly string[]) => void) | undefined;
    /**
     * Whether the browser asks for a chosen item before it sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether the first list has focus as soon as it is drawn. It takes none while
     * the DualListbox is `disabled`.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * Whether nothing can be moved.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the lists are side by side, or below each other. On a narrow screen
     * they are always below each other.
     * @defaultValue `"horizontal"`
     */
    readonly orientation?: DualListboxOrientationType | undefined;
    /**
     * How it stands: `none` or `danger`, which a `FieldControl` gives with an
     * error. It is in `data-status`, for a style of your own.
     * @defaultValue `"none"`
     */
    readonly state?: "none" | "danger" | undefined;
};

/** The Props of a `DualListboxPanel`, and every other one of a `div`. */
export type DualListboxPanelPropsType = ComponentPropsWithRef<"div"> & {
    /** Whether it holds what there is, or what is chosen. */
    readonly side: DualListboxSideType;
};

/** The Props of a `DualListboxHeading`: those of a `p`. */
export type DualListboxHeadingPropsType = ComponentPropsWithRef<"p">;

/** The Props of a `DualListboxList`, and every other one of the `div` it scrolls in. */
export type DualListboxListPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * The accessible name of the list.
     * @defaultValue `"Available"` or `"Chosen"`, by the side
     */
    readonly label?: string | undefined;
};

/** The Props of `DualListboxActions`: those of a `div`. */
export type DualListboxActionsPropsType = ComponentPropsWithRef<"div">;

/**
 * The Props of a move button: those of a Button. Words in its children or its
 * `label` name it, and an icon alone keeps the name it has.
 */
export type DualListboxMovePropsType = Omit<
    ButtonPropsType,
    "variant" | "size" | "focusableWhenDisabled"
> &
    OutlineButtonType &
    SmallButtonType &
    OwnFocusableButtonType;

/** What a DualListbox shares with its Parts. */
type DualListboxSharedType = {
    /** The items of each side. */
    readonly items: Record<
        DualListboxSideType,
        readonly DualListboxOptionType[]
    >;
    /** The values of the picked items of both sides. */
    readonly picked: readonly string[];
    /** Picks items. */
    readonly setPicked: (picked: readonly string[]) => void;
    /** Moves items to a side. */
    readonly move: (
        side: DualListboxSideType,
        items: readonly DualListboxOptionType[],
    ) => void;
    /** Whether nothing can be moved. */
    readonly disabled: boolean;
    /** Whether an item has to be chosen, for a screen reader. */
    readonly required: AriaAttributes["aria-required"];
    /** Where the lists are beside each other. */
    readonly orientation: DualListboxOrientationType;
};

const DualListboxContext = createContext<DualListboxSharedType | null>(null);

const PanelContext = createContext<DualListboxSideType | null>(null);

/**
 * Gives what the DualListbox around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `DualListbox`.
 */
function useDualListbox(part: string): DualListboxSharedType {
    const listbox = useContext(DualListboxContext);
    if (listbox === null) {
        throw new Error(`${part} must be inside a DualListbox.`);
    }

    return listbox;
}

/**
 * Gives the side of the panel around a Part.
 *
 * @throws {Error} When `part` is not inside a `DualListboxPanel`.
 */
function useSide(part: string): DualListboxSideType {
    const side = useContext(PanelContext);
    if (side === null) {
        throw new Error(`${part} must be inside a DualListboxPanel.`);
    }

    return side;
}

/**
 * Holds what is chosen and what is picked. It is a `group` named by `label`.
 *
 * @example
 * <DualListbox label="Columns" options={["Name", "Age"]}>
 *     <DualListboxPanel side="source">
 *         <DualListboxHeading>Available</DualListboxHeading>
 *         <DualListboxList />
 *     </DualListboxPanel>
 *     <DualListboxActions>
 *         <DualListboxMoveAllToDestination />
 *         <DualListboxMoveToDestination />
 *         <DualListboxMoveToSource />
 *         <DualListboxMoveAllToSource />
 *     </DualListboxActions>
 *     <DualListboxPanel side="destination">
 *         <DualListboxHeading>Chosen</DualListboxHeading>
 *         <DualListboxList />
 *     </DualListboxPanel>
 * </DualListbox>
 * @see DualListboxModule, the whole of it from a few Props.
 */
export function DualListbox({
    label,
    options: optionsProp,
    name,
    value: valueProp,
    defaultValue = dualListboxProps.defaultValue.default,
    onValueChange,
    required = dualListboxProps.required.default,
    autoFocus = false,
    disabled = dualListboxProps.disabled.default,
    orientation = dualListboxProps.orientation.default,
    state = "none",
    "aria-label": ariaLabel = label,
    "aria-required": ariaRequired = required || undefined,
    className,
    children,
    ...props
}: DualListboxPropsType): ReactElement {
    const options = optionsOf([...new Set(optionsProp)]);
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
        onReset() {
            setPicked([]);
        },
    });
    const [picked, setPicked] = useState<readonly string[]>([]);
    const box = useRef<HTMLElement>(null);
    /** Gives focus to the first list. */
    const focusList = (): void => {
        box.current?.querySelector<HTMLElement>("[role=listbox]")?.focus();
    };
    // A list is no field, so React does not focus it.
    const [startsFocused] = useState(autoFocus && !disabled);
    useLayoutEffect(() => {
        if (startsFocused) focusList();
    }, [startsFocused]);
    const items = {
        source: options.filter((option) => !value.includes(option.value)),
        destination: options.filter((option) => value.includes(option.value)),
    };

    return (
        <DualListboxContext
            value={{
                items,
                picked,
                setPicked,
                disabled,
                required: ariaRequired,
                orientation,
                move(side, moving) {
                    const moved = moving.map((item) => item.value);
                    setPicked([]);
                    setValue(
                        side === "destination"
                            ? [...value, ...moved]
                            : value.filter((id) => !moved.includes(id)),
                    );
                },
            }}
        >
            <Slot ref={resets}>
                <Slot ref={box}>
                    <div
                        data-slot="dual-listbox"
                        data-status={state}
                        {...props}
                        role="group"
                        aria-label={ariaLabel}
                        className={cn(
                            dualListboxClassName(orientation),
                            className,
                        )}
                    >
                        {children}
                        {required && (
                            <RequiredValue
                                value={items.destination
                                    .map((item) => item.value)
                                    .join(",")}
                                disabled={disabled}
                                onFocus={focusList}
                            />
                        )}
                        {name !== undefined &&
                            !disabled &&
                            items.destination.map((item) => (
                                <input
                                    key={item.value}
                                    type="hidden"
                                    name={name}
                                    value={item.value}
                                />
                            ))}
                    </div>
                </Slot>
            </Slot>
        </DualListboxContext>
    );
}

/**
 * Holds one of the two lists and its heading.
 *
 * @example
 * <DualListboxPanel side="source">
 *     <DualListboxList />
 * </DualListboxPanel>
 * @see {@link DualListbox}
 */
export function DualListboxPanel({
    side,
    className,
    ...props
}: DualListboxPanelPropsType): ReactElement {
    return (
        <PanelContext value={side}>
            <div
                data-slot="dual-listbox-panel"
                {...props}
                className={cn(dualListboxPartClassName("panel"), className)}
            />
        </PanelContext>
    );
}

/**
 * Renders the words over a list, with the number of its items after them.
 *
 * @throws {Error} When it is not inside a `DualListbox` and a
 * `DualListboxPanel`.
 * @example
 * <DualListboxHeading>Available</DualListboxHeading>
 * @see {@link DualListboxPanel}
 */
export function DualListboxHeading({
    className,
    children,
    ...props
}: DualListboxHeadingPropsType): ReactElement {
    const { items } = useDualListbox("DualListboxHeading");
    const side = useSide("DualListboxHeading");

    return (
        <p
            data-slot="dual-listbox-heading"
            // Its number tells a screen reader what a move did.
            aria-live="polite"
            aria-atomic="true"
            {...props}
            className={cn(dualListboxPartClassName("heading"), className)}
        >
            {children} ({items[side].length})
        </p>
    );
}

/**
 * Renders the list of one side, which picks items as a SelectionArea does.
 *
 * @throws {Error} When it is not inside a `DualListbox` and a
 * `DualListboxPanel`.
 * @example
 * <DualListboxList label="Hidden columns" />
 * @see {@link DualListboxPanel}
 */
export function DualListboxList({
    label: labelProp,
    className,
    ...props
}: DualListboxListPropsType): ReactElement {
    const { items, picked, setPicked, disabled, required } =
        useDualListbox("DualListboxList");
    const side = useSide("DualListboxList");
    const label = labelProp ?? (side === "source" ? "Available" : "Chosen");
    const here = items[side];
    const isHere = (id: string): boolean =>
        here.some((item) => item.value === id);

    return (
        <div
            data-slot="dual-listbox-list"
            {...props}
            className={cn(dualListboxListClassName(), className)}
        >
            <SelectionArea
                label={label}
                // Here, because the group around the lists may not have it.
                aria-required={side === "destination" ? required : undefined}
                disabled={disabled}
                picked={picked.filter(isHere)}
                onPickedChange={(next) => {
                    // The picked items of the other list stay.
                    setPicked([...picked.filter((id) => !isHere(id)), ...next]);
                }}
            >
                {here.map((item) => (
                    <SelectionAreaItem key={item.value} id={item.value}>
                        {item.label}
                    </SelectionAreaItem>
                ))}
            </SelectionArea>
        </div>
    );
}

/**
 * Renders the box with the move buttons. With no children it holds all four.
 *
 * @throws {Error} When it is not inside a `DualListbox`.
 * @example
 * <DualListboxActions>
 *     <DualListboxMoveToDestination />
 *     <DualListboxMoveToSource />
 * </DualListboxActions>
 * @see {@link DualListbox}
 */
export function DualListboxActions({
    className,
    children,
    ...props
}: DualListboxActionsPropsType): ReactElement {
    const { orientation } = useDualListbox("DualListboxActions");

    return (
        <div
            data-slot="dual-listbox-actions"
            {...props}
            className={cn(dualListboxActionsClassName(orientation), className)}
        >
            {children ?? (
                <>
                    <DualListboxMoveAllToDestination />
                    <DualListboxMoveToDestination />
                    <DualListboxMoveToSource />
                    <DualListboxMoveAllToSource />
                </>
            )}
        </div>
    );
}

/** Renders a button that moves items to the other list. */
function MoveButton({
    part,
    to,
    all,
    words,
    Arrow,
    disabled,
    className,
    label,
    children,
    onClick,
    ...props
}: DualListboxMovePropsType & {
    /** The name of the Part, for the error. */
    readonly part: string;
    /** The side the items go to. */
    readonly to: DualListboxSideType;
    /** Whether every item moves, and not only the picked ones. */
    readonly all: boolean;
    /** The accessible name without words of its own. */
    readonly words: string;
    /** The icon with no children. */
    readonly Arrow: LucideIcon;
}): ReactElement {
    const listbox = useDualListbox(part);
    const content = isDrawn(children) ? children : label;
    const hasContent = isDrawn(content);
    const from = to === "destination" ? "source" : "destination";
    const items = all
        ? listbox.items[from]
        : listbox.items[from].filter((item) =>
              listbox.picked.includes(item.value),
          );

    return (
        <Button
            size="sm"
            variant="outline"
            // A move can leave nothing more to move, and must not lose the focus.
            focusableWhenDisabled={!disabled && !listbox.disabled}
            {...props}
            aria-label={props["aria-label"] ?? nameFor(content, words, label)}
            className={cn(dualListboxPartClassName("button"), className)}
            disabled={disabled || listbox.disabled || items.length === 0}
            onClick={(event) => {
                const result = onClick?.(event);
                listbox.move(to, items);

                return result;
            }}
        >
            {hasContent ? (
                content
            ) : (
                <Arrow
                    className={dualListboxArrowClassName(listbox.orientation)}
                    aria-hidden="true"
                />
            )}
        </Button>
    );
}

/**
 * Renders the button that chooses every item, named `Choose all`.
 *
 * @throws {Error} When it is not inside a `DualListbox`.
 * @example
 * <DualListboxMoveAllToDestination />
 * @see {@link DualListboxActions}
 */
export function DualListboxMoveAllToDestination(
    props: DualListboxMovePropsType,
): ReactElement {
    return (
        <MoveButton
            data-slot="dual-listbox-move-all-to-destination"
            {...props}
            part="DualListboxMoveAllToDestination"
            to="destination"
            all
            words="Choose all"
            Arrow={ChevronsRight}
        />
    );
}

/**
 * Renders the button that chooses the picked items, named `Choose`.
 *
 * @throws {Error} When it is not inside a `DualListbox`.
 * @example
 * <DualListboxMoveToDestination />
 * @see {@link DualListboxActions}
 */
export function DualListboxMoveToDestination(
    props: DualListboxMovePropsType,
): ReactElement {
    return (
        <MoveButton
            data-slot="dual-listbox-move-to-destination"
            {...props}
            part="DualListboxMoveToDestination"
            to="destination"
            all={false}
            words="Choose"
            Arrow={ChevronRight}
        />
    );
}

/**
 * Renders the button that removes the picked items from the chosen ones, named
 * `Remove`.
 *
 * @throws {Error} When it is not inside a `DualListbox`.
 * @example
 * <DualListboxMoveToSource />
 * @see {@link DualListboxActions}
 */
export function DualListboxMoveToSource(
    props: DualListboxMovePropsType,
): ReactElement {
    return (
        <MoveButton
            data-slot="dual-listbox-move-to-source"
            {...props}
            part="DualListboxMoveToSource"
            to="source"
            all={false}
            words="Remove"
            Arrow={ChevronLeft}
        />
    );
}

/**
 * Renders the button that removes every chosen item, named `Remove all`.
 *
 * @throws {Error} When it is not inside a `DualListbox`.
 * @example
 * <DualListboxMoveAllToSource />
 * @see {@link DualListboxActions}
 */
export function DualListboxMoveAllToSource(
    props: DualListboxMovePropsType,
): ReactElement {
    return (
        <MoveButton
            data-slot="dual-listbox-move-all-to-source"
            {...props}
            part="DualListboxMoveAllToSource"
            to="source"
            all
            words="Remove all"
            Arrow={ChevronsLeft}
        />
    );
}
