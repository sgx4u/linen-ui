/**
 * The Parts of the styled AutoComplete: a text field and the options it offers.
 */

import {
    createContext,
    useContext,
    useId,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
} from "react";
import { cn, isComposingKey, searchOptions } from "linen-ui";
import {
    autoCompleteClassName,
    autoCompleteProps,
} from "../core/auto-complete-definition.js";
import { optionLayerClassName } from "../../select/core/select-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { Slot, useFormValue, usePopup } from "linen-ui/react";
import { Input, type InputPropsType } from "../../input/react/input.js";
import {
    itemsOf,
    OptionBox,
    OptionGroup,
    OptionGroupLabel,
    OptionItem,
    type OptionItemPropsType,
    type OptionListSharedType,
    type OptionPartPropsType,
} from "../../select/react/option-list-parts.js";
import {
    useOptions,
    type ActiveOptionType,
    type OptionType,
} from "../../select/react/option-list.js";

/** The Props of an `AutoComplete`, and every other one of a `div`. */
export type AutoCompletePropsType = Omit<
    ComponentPropsWithRef<"div">,
    "defaultValue" | "onSelect"
> & {
    /** The text of the field. Giving it controls the AutoComplete. */
    readonly value?: string | undefined;
    /**
     * The text to start with.
     * @defaultValue `""`
     */
    readonly defaultValue?: string | undefined;
    /** Runs with the text, typed or taken from an option. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /** Runs with the option the user takes. */
    readonly onSelect?: ((option: OptionType) => void) | undefined;
    /**
     * Whether the items are already those that fit, as when a server finds them.
     * All of them are offered then.
     * @defaultValue `false`
     */
    readonly filtered?: boolean | undefined;
};

/** The Props of an `AutoCompleteInput`: those of an Input. */
export type AutoCompleteInputPropsType = Omit<
    InputPropsType,
    "value" | "defaultValue" | "type" | "role"
>;

/**
 * The Props of an `AutoCompleteContent`: those of a `div`. Its `aria-label` names
 * the list.
 */
export type AutoCompleteContentPropsType = ComponentPropsWithRef<"div">;

/** What an AutoComplete shares with its Parts. */
type AutoCompleteSharedType = OptionListSharedType &
    Pick<ActiveOptionType, "setActive" | "move"> & {
        /** The text of the field. */
        readonly text: string;
        /** Puts typed text in the field. */
        readonly setText: (text: string) => void;
        /** Whether the options are shown. */
        readonly open: boolean;
        /** Offers the options again, with the keys on none. */
        readonly offer: () => void;
        /** Hides the options. */
        readonly close: () => void;
        /** The box around the field, or `null` before it is drawn. */
        readonly box: HTMLElement | null;
    };

const AutoCompleteContext = createContext<AutoCompleteSharedType | null>(null);

/**
 * Gives what the AutoComplete around a Part shares.
 *
 * @throws {Error} When `part` is not inside an `AutoComplete`.
 */
function useAutoComplete(part: string): AutoCompleteSharedType {
    const shared = useContext(AutoCompleteContext);
    if (shared === null) {
        throw new Error(`${part} must be inside an AutoComplete.`);
    }

    return shared;
}

/**
 * Holds the text and the options that fit it, in the box around the field.
 *
 * It finds the `AutoCompleteItem`s written among its children, so a Component of
 * your own cannot draw them.
 *
 * @example
 * <AutoComplete>
 *     <AutoCompleteInput label="City" />
 *     <AutoCompleteContent aria-label="City">
 *         <AutoCompleteGroup>
 *             <AutoCompleteGroupLabel>India</AutoCompleteGroupLabel>
 *             <AutoCompleteItem value="Kolkata">Kolkata</AutoCompleteItem>
 *         </AutoCompleteGroup>
 *         <AutoCompleteItem value="Paris">Paris</AutoCompleteItem>
 *     </AutoCompleteContent>
 * </AutoComplete>
 * @see AutoCompleteModule, the whole of it from a few Props.
 */
export function AutoComplete({
    value: valueProp,
    defaultValue = autoCompleteProps.defaultValue.default,
    onValueChange,
    onSelect,
    filtered = false,
    className,
    ref,
    ...props
}: AutoCompletePropsType): ReactElement {
    const id = useId();
    const [text, setText, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
        onReset() {
            setAsked(false);
        },
    });
    const [asked, setAsked] = useState(false);
    const [box, setBox] = useState<HTMLElement | null>(null);
    const all = itemsOf(props.children, AutoCompleteItem);
    const offered = filtered ? all : searchOptions(all, text);
    const { active, setActive, move } = useOptions(offered);

    return (
        <AutoCompleteContext
            value={{
                id,
                options: offered,
                // The option whose words are in the field already has a check.
                marked: offered
                    .filter(({ label }) => label === text)
                    .map(({ value }) => value),
                active,
                setActive,
                move,
                onActiveChange: setActive,
                onChoose(option) {
                    // The keys can be on it when it gets disabled.
                    if (option.disabled === true) return;
                    // The field, or a `fieldset` around it, can be disabled
                    // while the list is open.
                    if (box?.querySelector("[role=combobox]:disabled")) return;

                    setText(option.label);
                    setAsked(false);
                    onSelect?.(option);
                },
                text,
                setText,
                open: asked && offered.length > 0,
                offer() {
                    setActive(-1);
                    setAsked(true);
                },
                close() {
                    setAsked(false);
                },
                box,
            }}
        >
            <Slot ref={resets}>
                <Slot ref={setBox}>
                    <div
                        data-slot="auto-complete"
                        {...props}
                        ref={ref}
                        className={cn(autoCompleteClassName(), className)}
                    />
                </Slot>
            </Slot>
        </AutoCompleteContext>
    );
}

/**
 * Renders the text field. The arrows go through the options, Enter takes one and
 * Escape hides them. Your `onClick` and `onKeyDown` run first, and their
 * `preventDefault` stops all of that. Your `onChange` runs with what is typed; an
 * option that is taken is given to `onSelect`. A `readOnly` field offers nothing.
 *
 * @throws {Error} When it is not inside an `AutoComplete`.
 * @example
 * <AutoCompleteInput label="City" placeholder="Start to type" />
 * @see {@link AutoCompleteContent}
 */
export function AutoCompleteInput({
    readOnly = false,
    onChange,
    onClick,
    onKeyDown,
    onBlur,
    ...props
}: AutoCompleteInputPropsType): ReactElement {
    const shared = useAutoComplete("AutoCompleteInput");
    const { id, open, active, options } = shared;

    return (
        <Input
            data-slot="auto-complete-input"
            autoComplete="off"
            {...props}
            readOnly={readOnly}
            role="combobox"
            aria-autocomplete="list"
            aria-expanded={open}
            aria-controls={open ? id : undefined}
            aria-activedescendant={
                open && active !== -1 ? `${id}-${String(active)}` : undefined
            }
            value={shared.text}
            onChange={(event) => {
                onChange?.(event);
                shared.setText(event.currentTarget.value);
                shared.offer();
            }}
            onClick={(event) => {
                onClick?.(event);
                if (!event.defaultPrevented && !readOnly) shared.offer();
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                if (
                    event.defaultPrevented ||
                    readOnly ||
                    isComposingKey(event.nativeEvent)
                ) {
                    return;
                }
                const option = options[active];
                if (!open) {
                    if (event.key !== "ArrowDown") return;
                    if (event.ctrlKey || event.metaKey) return;

                    event.preventDefault();
                    shared.offer();
                } else if (event.key === "Enter" && option !== undefined) {
                    // The form is not sent by the Enter that takes an option.
                    event.preventDefault();
                    shared.onChoose(option);
                } else shared.move(event);
            }}
            onBlur={(event) => {
                onBlur?.(event);
                // Options that come later would open without the focus.
                if (!open) shared.close();
            }}
        />
    );
}

/**
 * Renders the layer with the options under the field, while there are some to
 * offer. Without an `aria-label` the list is named Suggestions.
 *
 * @throws {Error} When it is not inside an `AutoComplete`.
 * @example
 * <AutoCompleteContent aria-label="City">
 *     <AutoCompleteItem value="Mumbai">Mumbai</AutoCompleteItem>
 * </AutoCompleteContent>
 * @see {@link AutoCompleteItem}
 */
export function AutoCompleteContent({
    "aria-labelledby": labelledBy,
    "aria-label": label = labelledBy === undefined ? "Suggestions" : undefined,
    "aria-describedby": describedBy,
    className,
    children,
    ref,
    ...props
}: AutoCompleteContentPropsType): ReactElement | null {
    const shared = useAutoComplete("AutoCompleteContent");
    const popup = usePopup({
        open: shared.open,
        anchor: shared.box,
        align: "start",
        locksScroll: true,
        onClose() {
            shared.close();
        },
    });
    if (!popup.mounted) return null;

    const { ref: setLayer, popover } = popup.props;

    return (
        <Slot ref={setLayer}>
            <div
                data-slot="auto-complete-content"
                data-state={popup.props["data-state"]}
                {...props}
                ref={ref}
                popover={popover}
                className={cn(
                    popoverClassName(),
                    optionLayerClassName(),
                    className,
                )}
            >
                <OptionBox
                    data-slot="auto-complete-list"
                    list={shared}
                    item={AutoCompleteItem}
                    aria-label={label}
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
 * Renders one option that can be offered. Its words are what is searched, and
 * what it fills the field with.
 *
 * @throws {Error} When it is not inside an `AutoComplete`.
 * @example
 * <AutoCompleteItem value="Kolkata">Kolkata</AutoCompleteItem>
 * @see {@link AutoCompleteContent}
 */
export function AutoCompleteItem(props: OptionItemPropsType): ReactElement {
    return <OptionItem {...props} list={useAutoComplete("AutoCompleteItem")} />;
}

/**
 * Renders a group of options, named by its `AutoCompleteGroupLabel` or by
 * `aria-label`.
 *
 * @throws {Error} When it is not inside an `AutoComplete`.
 * @example
 * <AutoCompleteGroup>
 *     <AutoCompleteGroupLabel>India</AutoCompleteGroupLabel>
 *     <AutoCompleteItem value="Kolkata">Kolkata</AutoCompleteItem>
 * </AutoCompleteGroup>
 * @see {@link AutoCompleteItem}
 */
export function AutoCompleteGroup(props: OptionPartPropsType): ReactElement {
    return (
        <OptionGroup
            data-slot="auto-complete-group"
            {...props}
            list={useAutoComplete("AutoCompleteGroup")}
            item={AutoCompleteItem}
            words={AutoCompleteGroupLabel}
        />
    );
}

/**
 * Renders the words above a group of options.
 *
 * @example
 * <AutoCompleteGroupLabel>India</AutoCompleteGroupLabel>
 * @see {@link AutoCompleteGroup}
 */
export function AutoCompleteGroupLabel(
    props: OptionPartPropsType,
): ReactElement {
    return (
        <OptionGroupLabel data-slot="auto-complete-group-label" {...props} />
    );
}
