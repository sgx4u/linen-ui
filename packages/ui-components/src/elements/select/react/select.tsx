/**
 * The Parts of the styled Select and MultiSelect: a button with what is chosen
 * and the list it opens.
 */

import {
    createContext,
    useContext,
    useId,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type RefCallback,
} from "react";
import { ChevronDown } from "lucide-react";
import { cn, createTypeahead } from "linen-ui";
import {
    type EffectsByNameType,
    scrollInside,
    Slot,
    useEffects,
    useFormValue,
    usePointerFocus,
    usePopup,
} from "linen-ui/react";
import { stagger } from "linen-ui/effects/stagger";
import {
    inputClassName,
    inputProps,
} from "../../input/core/input-definition.js";
import {
    optionLayerClassName,
    selectClassName,
    selectPartClassName,
    selectProps,
    type SelectEffectType,
} from "../core/select-definition.js";
import { phoneSheetClassName } from "../../dropdown-menu/core/dropdown-menu-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { useNameOf } from "../../field/react/label-words.js";
import { RequiredValue } from "../../field/react/required-value.js";
import type { InputLookType } from "../../input/react/input.js";
import {
    itemsOf,
    OptionBox,
    OptionEmpty,
    OptionGroup,
    OptionGroupLabel,
    OptionItem,
    type OptionItemPropsType,
    type OptionListSharedType,
    type OptionPartPropsType,
} from "./option-list-parts.js";
import { longList } from "./option-window.js";
import { useOptions, type ActiveOptionType } from "./option-list.js";

/** The effects of a Select. An app adds one of its own here. */
const selectEffects: EffectsByNameType<SelectEffectType> = { stagger };

/** The Props every `Select` has. */
type SelectCommonPropsType = {
    /** The name of the field in a form. */
    readonly name?: string | undefined;
    /**
     * Whether nothing can be chosen. The form leaves the field out then.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the browser asks for a value before it sends the form.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * What shows while nothing is chosen.
     * @defaultValue `"Choose"`
     */
    readonly placeholder?: string | undefined;
    /** A `SelectTrigger` and a `SelectContent`. */
    readonly children?: ReactNode;
};

/** What is chosen: one value, or with `multiple` several. */
export type SelectChoiceType =
    | {
          /**
           * Whether several options can be chosen.
           * @defaultValue `false`
           */
          readonly multiple?: false | undefined;
          /** The chosen value, or an empty string. Giving it controls it. */
          readonly value?: string | undefined;
          /** The value to start with, or none when it is left out. */
          readonly defaultValue?: string | undefined;
          /** Runs with the value the user chooses. */
          readonly onValueChange?: ((value: string) => void) | undefined;
      }
    | {
          readonly multiple: true;
          /** The chosen values. Giving it controls it. */
          readonly value?: readonly string[] | undefined;
          /**
           * The values to start with.
           * @defaultValue `[]`
           */
          readonly defaultValue?: readonly string[] | undefined;
          /** Runs with the values the user chooses. */
          readonly onValueChange?:
              ((value: readonly string[]) => void) | undefined;
      };

/** The Props of a `Select`. */
export type SelectPropsType = SelectCommonPropsType & SelectChoiceType;

/** The Props of a `SelectTrigger`, and every other one of a `button`. */
export type SelectTriggerPropsType = Omit<
    ComponentPropsWithRef<"button">,
    "disabled" | "type"
> &
    InputLookType & {
        /**
         * Whether the arrow is left out, such as for an icon of your own.
         * @defaultValue `false`
         */
        readonly hideArrow?: boolean | undefined;
    };

/** The Props of a `SelectValue`: those of a `span`. */
export type SelectValuePropsType = ComponentPropsWithRef<"span">;

/**
 * The Props of a `SelectContent`: those of a `div`. Its `aria-label` names the
 * list.
 */
export type SelectContentPropsType = ComponentPropsWithRef<"div"> & {
    /**
     * What the list does on top of growing out of the press. `stagger` lets
     * the options come in one after another.
     */
    readonly effects?: readonly SelectEffectType[] | undefined;
};

/** What a Select shares with its Parts. */
type SelectSharedType = OptionListSharedType &
    Pick<ActiveOptionType, "setActive" | "move"> & {
        /** The values that are chosen. */
        readonly chosen: readonly string[];
        /** Whether several can be chosen. */
        readonly multiple: boolean;
        /** Whether the list is shown. */
        readonly open: boolean;
        /** Shows or hides the list. */
        readonly setOpen: (open: boolean) => void;
        /** The button, or `null` before it is drawn. */
        readonly button: HTMLElement | null;
        /** Keeps the button. */
        readonly setButton: (node: HTMLElement | null) => void;
        /** Hears the reset of the form the button is in. */
        readonly resets: RefCallback<HTMLElement>;
        /** The name of the field in a form. */
        readonly name: string | undefined;
        /** Whether nothing can be chosen. */
        readonly disabled: boolean;
        /** Whether the browser asks for a value. */
        readonly required: boolean;
        /** What shows while nothing is chosen. */
        readonly placeholder: string;
    };

const SelectContext = createContext<SelectSharedType | null>(null);

/** No value, one list for every render. */
const none: readonly string[] = [];

/**
 * Gives what the Select around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Select`.
 */
function useSelect(part: string): SelectSharedType {
    const select = useContext(SelectContext);
    if (select === null) {
        throw new Error(`${part} must be inside a Select.`);
    }

    return select;
}

/**
 * Holds what is chosen and whether the list is open. It draws no element of its
 * own.
 *
 * It finds the `SelectItem`s written among its children, so a Component of your
 * own cannot draw them.
 *
 * @example
 * <Select name="country" onValueChange={setCountry}>
 *     <SelectTrigger aria-label="Country">
 *         <SelectValue />
 *     </SelectTrigger>
 *     <SelectContent aria-label="Country">
 *         <SelectEmpty>No countries</SelectEmpty>
 *         <SelectGroup>
 *             <SelectGroupLabel>Asia</SelectGroupLabel>
 *             <SelectItem value="in">India</SelectItem>
 *             <SelectItem value="jp">Japan</SelectItem>
 *         </SelectGroup>
 *         <SelectItem value="fr">France</SelectItem>
 *     </SelectContent>
 * </Select>
 * @see SelectModule, the whole of it from a few Props.
 * @see MultiSelectModule, the same for several options.
 */
export function Select(props: SelectPropsType): ReactElement {
    const {
        name,
        disabled = selectProps.disabled.default,
        required = selectProps.required.default,
        placeholder = selectProps.placeholder.default,
        multiple = false,
        children,
    } = props;
    const [value, setValue, resets] = useFormValue<string | readonly string[]>({
        value: props.value,
        defaultValue: props.defaultValue ?? (multiple ? none : ""),
        onChange: props.onValueChange as
            ((value: string | readonly string[]) => void) | undefined,
    });
    const chosen =
        typeof value !== "string" ? value : value === "" ? none : [value];
    const id = useId();
    const [open, setOpen] = useState(false);
    const [button, setButton] = useState<HTMLElement | null>(null);
    // Nothing can be chosen in a list that was open already either.
    if (disabled && open) setOpen(false);
    const options = itemsOf(children, SelectItem);
    const { active, setActive, move } = useOptions(options);

    return (
        <SelectContext
            value={{
                id,
                options,
                chosen,
                multiple,
                active,
                setActive,
                move,
                onActiveChange: setActive,
                onChoose(option) {
                    if (option.disabled === true) return;
                    // A `fieldset` around it can disable it too.
                    if (button?.matches(":disabled")) return;

                    const item = option.value;
                    if (!multiple) {
                        setValue(item);
                        setOpen(false);
                    } else {
                        setValue(
                            chosen.includes(item)
                                ? chosen.filter((one) => one !== item)
                                : [...chosen, item],
                        );
                    }
                },
                open,
                setOpen,
                button,
                setButton,
                resets,
                name,
                disabled,
                required,
                placeholder,
            }}
        >
            {children}
        </SelectContext>
    );
}

/**
 * Renders the button that opens the list, and the hidden fields a form reads.
 * With no children it shows a `SelectValue`, and it has an arrow.
 *
 * Focus stays on the button. The arrows, Enter and the space bar open the list;
 * in it the arrows, Home, End and typed letters move, Enter and the space bar
 * choose, and Escape and the Tab key close. Your `onClick` and `onKeyDown` run
 * first, and their `preventDefault` stops all of that.
 *
 * @throws {Error} When it is not inside a `Select`.
 * @example
 * <SelectTrigger variant="filled" aria-label="Country" />
 * @see {@link SelectContent}
 */
export function SelectTrigger({
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    hideArrow = false,
    "aria-invalid": invalid = state === "danger" || undefined,
    "aria-required": ariaRequired,
    className,
    children,
    onClick,
    onKeyDown,
    ref,
    ...props
}: SelectTriggerPropsType): ReactElement {
    usePointerFocus();
    const select = useSelect("SelectTrigger");
    const { id, open, options, chosen, active, disabled, name, required } =
        select;
    const { setButton, resets } = select;
    const [indexOfTyping] = useState(createTypeahead);

    /** Opens the list on the chosen option, or else on the first one. */
    const show = (): void => {
        const first = options.findIndex(({ value }) => chosen.includes(value));
        select.setActive(
            first === -1
                ? options.findIndex((option) => option.disabled !== true)
                : first,
        );
        select.setOpen(true);
    };

    return (
        <>
            <Slot ref={resets}>
                <Slot ref={setButton}>
                    <button
                        data-slot="select-trigger"
                        data-status={state}
                        aria-invalid={invalid}
                        aria-required={ariaRequired ?? (required || undefined)}
                        {...props}
                        ref={ref}
                        type="button"
                        role="combobox"
                        disabled={disabled}
                        aria-haspopup="listbox"
                        aria-expanded={open}
                        aria-controls={open ? id : undefined}
                        aria-activedescendant={
                            open && active !== -1
                                ? `${id}-${String(active)}`
                                : undefined
                        }
                        className={cn(
                            inputClassName({ variant, size, state }),
                            selectClassName(),
                            className,
                        )}
                        onClick={(event) => {
                            onClick?.(event);
                            if (event.defaultPrevented) return;

                            // Safari gives a button no focus for a press, and the
                            // keys of the list are those of the button.
                            event.currentTarget.focus({ preventScroll: true });
                            if (open) select.setOpen(false);
                            else show();
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (event.defaultPrevented) return;

                            const { key } = event;
                            if (
                                !open &&
                                !(event.ctrlKey || event.metaKey) &&
                                (key === "ArrowDown" || key === "ArrowUp")
                            ) {
                                event.preventDefault();
                                show();
                                return;
                            }
                            const typed = indexOfTyping({
                                event,
                                // No letter goes to a disabled option.
                                labels: options.map((option) =>
                                    option.disabled === true
                                        ? ""
                                        : option.label,
                                ),
                                current: active,
                            });
                            if (typed !== undefined) {
                                event.preventDefault();
                                select.setOpen(true);
                                select.setActive(typed);
                            } else if (
                                open &&
                                !select.move(event) &&
                                (key === "Enter" || key === " ")
                            ) {
                                // The click that follows would close the list.
                                event.preventDefault();
                                const option = options[active];
                                if (option !== undefined)
                                    select.onChoose(option);
                            }
                        }}
                    >
                        {children ?? <SelectValue />}
                        {!hideArrow && (
                            <ChevronDown
                                data-slot="select-arrow"
                                className={selectPartClassName("arrow")}
                                aria-hidden="true"
                            />
                        )}
                    </button>
                </Slot>
            </Slot>
            {required && (
                <RequiredValue
                    value={chosen.join(",")}
                    form={props.form}
                    disabled={disabled}
                    onFocus={() => {
                        select.button?.focus();
                    }}
                />
            )}
            {name !== undefined &&
                chosen.map((value) => (
                    <input
                        key={value}
                        type="hidden"
                        name={name}
                        form={props.form}
                        value={value}
                        disabled={disabled}
                    />
                ))}
        </>
    );
}

/**
 * Renders the words of the chosen options, or the placeholder while there are
 * none. Your children take the place of them.
 *
 * @throws {Error} When it is not inside a `Select`.
 * @example
 * <SelectValue className="font-medium" />
 * @see {@link SelectTrigger}
 */
export function SelectValue({
    className,
    children,
    ...props
}: SelectValuePropsType): ReactElement {
    const { options, chosen, placeholder } = useSelect("SelectValue");
    const words = options
        .filter(({ value }) => chosen.includes(value))
        .map((option) => option.label);

    return (
        <span
            data-slot="select-value"
            data-placeholder={words.length === 0 || undefined}
            {...props}
            className={cn(
                selectPartClassName("value"),
                words.length === 0 && selectPartClassName("placeholder"),
                className,
            )}
        >
            {children ?? (words.length === 0 ? placeholder : words.join(", "))}
        </span>
    );
}

/**
 * Renders the layer with the list, beside the trigger, while it is open. The list
 * opens with the chosen option in the middle, or the first of several. Without
 * an `aria-label` the list is named as its trigger is, or else by the
 * placeholder.
 *
 * @throws {Error} When it is not inside a `Select`.
 * @example
 * <SelectContent aria-label="Country">
 *     <SelectItem value="in">India</SelectItem>
 * </SelectContent>
 * @see {@link SelectItem}
 */
export function SelectContent({
    "aria-label": label,
    "aria-labelledby": labelledBy,
    "aria-describedby": describedBy,
    className,
    children,
    effects,
    ref,
    ...props
}: SelectContentPropsType): ReactElement | null {
    const select = useSelect("SelectContent");
    const buttonName = useNameOf(select.button);
    const list = useEffects<SelectEffectType, HTMLDivElement>({
        // The options of a long list come and go as it scrolls.
        effects: select.options.length <= longList ? effects : undefined,
        byName: selectEffects,
        ref: undefined,
    });
    const popup = usePopup({
        open: select.open,
        anchor: select.button,
        align: "start",
        locksScroll: true,
        onClose() {
            select.setOpen(false);
        },
        onShow(layer) {
            const list = layer.querySelector<HTMLElement>("[role=listbox]");
            const option = list?.querySelector("[data-active]");
            if (list && option) scrollInside(list, option, true);
        },
    });
    if (!popup.mounted) return null;

    const { ref: setLayer, popover } = popup.props;

    return (
        <Slot ref={setLayer}>
            <div
                data-slot="select-content"
                data-state={popup.props["data-state"]}
                {...props}
                ref={ref}
                popover={popover}
                className={cn(
                    popoverClassName(),
                    optionLayerClassName(),
                    phoneSheetClassName(),
                    // The list scrolls, and not the layer around it.
                    "phone:flex-col phone:p-1 phone:open:flex",
                    className,
                )}
            >
                <OptionBox
                    data-slot="select-list"
                    ref={list}
                    list={select}
                    item={SelectItem}
                    className="phone:max-h-none phone:min-h-0 phone:**:[[role=option]]:rounded-md"
                    aria-label={
                        label ??
                        // Its trigger names it, by its own label.
                        (labelledBy === undefined
                            ? buttonName || select.placeholder
                            : undefined)
                    }
                    aria-labelledby={labelledBy}
                    aria-describedby={describedBy}
                >
                    {children}
                </OptionBox>
            </div>
        </Slot>
    );
}

/**
 * Renders one option. Its value is what is chosen, and its words are what typed
 * letters find.
 *
 * @throws {Error} When it is not inside a `Select`.
 * @example
 * <SelectItem value="in">India</SelectItem>
 * @see {@link SelectGroup}
 */
export function SelectItem(props: OptionItemPropsType): ReactElement {
    return <OptionItem {...props} list={useSelect("SelectItem")} />;
}

/**
 * Renders a group of options, named by its `SelectGroupLabel` or by
 * `aria-label`.
 *
 * @throws {Error} When it is not inside a `Select`.
 * @example
 * <SelectGroup>
 *     <SelectGroupLabel>Asia</SelectGroupLabel>
 *     <SelectItem value="in">India</SelectItem>
 * </SelectGroup>
 * @see {@link SelectItem}
 */
export function SelectGroup(props: OptionPartPropsType): ReactElement {
    return (
        <OptionGroup
            data-slot="select-group"
            {...props}
            list={useSelect("SelectGroup")}
            item={SelectItem}
            words={SelectGroupLabel}
        />
    );
}

/**
 * Renders the words above a group of options.
 *
 * @example
 * <SelectGroupLabel>Asia</SelectGroupLabel>
 * @see {@link SelectGroup}
 */
export function SelectGroupLabel(props: OptionPartPropsType): ReactElement {
    return <OptionGroupLabel data-slot="select-group-label" {...props} />;
}

/**
 * Renders what shows while there are no options.
 *
 * @throws {Error} When it is not inside a `Select`.
 * @example
 * <SelectEmpty>No countries</SelectEmpty>
 * @see {@link SelectContent}
 */
export function SelectEmpty(props: OptionPartPropsType): ReactElement {
    return (
        <OptionEmpty
            data-slot="select-empty"
            {...props}
            list={useSelect("SelectEmpty")}
        />
    );
}
