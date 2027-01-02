/**
 * The Parts of the button of a picker and the layer it opens. The TimePicker,
 * the pickers of a day and the ColorPicker are drawn on them.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type AriaAttributes,
    type ComponentPropsWithRef,
    type FocusEventHandler,
    type ReactElement,
    type ReactNode,
    type Ref,
    type RefCallback,
} from "react";
import { cn, focusFirst, type LayerPositionType } from "linen-ui";
import { Slot, usePointerFocus, usePopup } from "linen-ui/react";
import {
    inputClassName,
    inputProps,
} from "../../input/core/input-definition.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { selectClassName } from "../../select/core/select-definition.js";
import { ControlLabel } from "../../field/react/field-labels.js";
import { useLabels, useNameOf } from "../../field/react/label-words.js";
import { RequiredValue } from "../../field/react/required-value.js";
import type { InputLookType } from "../../input/react/input.js";
import { pickerPartClassName } from "../core/time-picker-definition.js";

/** The look, the label and the words every picker shares. */
export type PickerFieldCommonPropsType = InputLookType & {
    /**
     * The words of its Label, drawn above it. Left out, a Label or `aria-label`
     * of yours names it.
     */
    readonly label?: string | undefined;
    /** The id of the button, for a Label. */
    readonly id?: string | undefined;
    /** The accessible name, when no Label gives it. */
    readonly "aria-label"?: string | undefined;
    /** The id of what describes the field, such as an error. */
    readonly "aria-describedby"?: string | undefined;
    /** Whether the value is wrong. A `state` of `danger` says so too. */
    readonly "aria-invalid"?: AriaAttributes["aria-invalid"];
    /** Whether a screen reader says that it is required. `required` says so too. */
    readonly "aria-required"?: AriaAttributes["aria-required"];
    /** What the button shows while nothing is chosen. */
    readonly placeholder?: string | undefined;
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
     * Whether it has focus as soon as it is drawn.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /** Runs when the field gets focus. */
    readonly onFocus?: FocusEventHandler<HTMLElement> | undefined;
    /** Runs when the field loses focus, also to its open layer. */
    readonly onBlur?: FocusEventHandler<HTMLElement> | undefined;
    /** More classes of the button. They win over those of the look. */
    readonly className?: string | undefined;
};

/** The Props of a `PickerField`. */
export type PickerFieldPropsType = Pick<
    PickerFieldCommonPropsType,
    | "label"
    | "id"
    | "aria-label"
    | "placeholder"
    | "name"
    | "disabled"
    | "required"
> & {
    /** What is chosen, in words, or an empty string. */
    readonly text: string;
    /** What the form gets: one value for each. */
    readonly values: readonly string[];
    /** The `ref` of `useFormValue`, which hears the reset of the form. */
    readonly resets?: RefCallback<HTMLElement> | undefined;
    /** A `PickerFieldTrigger` and a `PickerFieldContent`. */
    readonly children?: ReactNode;
};

/** The Props of a `PickerFieldTrigger`, and every other one of a `button`. */
export type PickerFieldTriggerPropsType = Omit<
    ComponentPropsWithRef<"button">,
    "id" | "name" | "value" | "type" | "disabled"
> &
    InputLookType & {
        /** The picture at the end, or `null` for none. */
        readonly icon?: ReactNode;
    };

/** The Props of a `PickerFieldContent`, and every other one of a `div`. */
export type PickerFieldContentPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /** What the layer holds, or a function that gets how to close it. */
    readonly children?: ReactNode | ((close: () => void) => ReactNode);
    /**
     * Which edges of the layer and the button line up: `start`, `center` or
     * `end`.
     * @defaultValue `"center"`
     */
    readonly align?: LayerPositionType["align"];
};

/** What a picker shares with its Parts. */
type PickerFieldSharedType = {
    /** Whether the layer is shown. */
    readonly open: boolean;
    /** Shows or hides the layer. */
    readonly setOpen: (open: boolean) => void;
    /**
     * What the layer is beside, or `null`: the button, or a field that has the
     * button in it.
     */
    readonly button: HTMLElement | null;
    /** Keeps the button. */
    readonly setButton: (node: HTMLElement) => void;
    /** Hears the reset of the form the button is in. */
    readonly resets: RefCallback<HTMLElement> | undefined;
    /** The id of the layer. */
    readonly layerId: string;
    /** The id of the button. */
    readonly buttonId: string;
    /** The accessible name of the field, when it has one. */
    readonly fieldName: string | undefined;
    /** The name of the layer: that of the field, or the placeholder. */
    readonly layerName: string | undefined;
    /** What is chosen, in words. */
    readonly text: string;
    /** What the form gets. */
    readonly values: readonly string[];
    /** What the button shows while nothing is chosen. */
    readonly placeholder: string | undefined;
    /** The name of the field in a form. */
    readonly name: string | undefined;
    /** Whether nothing can be chosen. */
    readonly disabled: boolean;
    /** Whether the browser asks for a value. */
    readonly required: boolean;
};

const PickerFieldContext = createContext<PickerFieldSharedType | null>(null);

/**
 * Gives what the picker around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `PickerField`.
 * @example
 * const { setOpen } = usePickerField("DatePickerClose");
 */
export function usePickerField(part: string): PickerFieldSharedType {
    const field = useContext(PickerFieldContext);
    if (field === null)
        throw new Error(`${part} must be inside a PickerField.`);

    return field;
}

/**
 * Holds a button that shows what is chosen and the layer it opens. It draws the
 * Label of `label`, and no other element of its own.
 *
 * @example
 * <PickerField label="Time" text="14:30" values={["14:30"]}>
 *     <PickerFieldTrigger icon={<Clock aria-hidden="true" />} />
 *     <PickerFieldContent>Your fields</PickerFieldContent>
 * </PickerField>
 * @see TimePickerModule, a whole picker from a few Props.
 */
export function PickerField({
    label,
    id,
    "aria-label": ariaLabel,
    placeholder,
    name,
    disabled = false,
    required = false,
    text,
    values,
    resets,
    children,
}: PickerFieldPropsType): ReactElement {
    const layerId = useId();
    const buttonId = id ?? `${layerId}-button`;
    const fieldName = ariaLabel ?? label;
    const [open, setOpen] = useState(false);
    const [button, setButton] = useState<HTMLElement | null>(null);
    const buttonName = useNameOf(button);
    // Nothing can be chosen in a layer that was open already either.
    if (disabled && open) setOpen(false);

    return (
        <PickerFieldContext
            value={{
                open,
                setOpen,
                button,
                setButton,
                resets,
                layerId,
                buttonId,
                fieldName,
                // A label elsewhere on the page names the button, and so the layer.
                layerName: fieldName ?? (buttonName || placeholder),
                text,
                values,
                placeholder,
                name,
                disabled,
                required,
            }}
        >
            <ControlLabel label={label} id={buttonId} required={required}>
                {() => children}
            </ControlLabel>
        </PickerFieldContext>
    );
}

/**
 * Renders the button that shows what is chosen and opens the layer, and the
 * hidden fields that the form gets. Its `children` take the place of the words.
 * Your `onClick` runs first, and its `preventDefault` keeps the layer as it is.
 *
 * @throws {Error} When it is not inside a `PickerField`.
 * @example
 * <PickerFieldTrigger icon={<Clock aria-hidden="true" />} />
 * @see {@link PickerFieldContent}
 */
export function PickerFieldTrigger({
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    icon,
    "aria-invalid": invalid = state === "danger" || undefined,
    "aria-required": ariaRequired,
    className,
    children,
    onClick,
    onKeyDown,
    ...props
}: PickerFieldTriggerPropsType): ReactElement {
    usePointerFocus();
    const field = usePickerField("PickerFieldTrigger");
    const { open, text, fieldName, disabled, required, resets } = field;
    const hasLabel = useLabels(
        () => (field.button as HTMLButtonElement | null)?.labels.length !== 0,
    );
    const button = useRef<HTMLButtonElement>(null);
    const { setButton } = field;
    useLayoutEffect(() => {
        setButton(button.current as HTMLButtonElement);
    }, [setButton]);

    return (
        <>
            <Slot ref={resets}>
                <Slot ref={button}>
                    <button
                        data-slot="picker-field-trigger"
                        data-status={state}
                        type="button"
                        id={field.buttonId}
                        disabled={disabled}
                        // As one, a screen reader reads its text as the value, apart from
                        // its name, and it can be invalid.
                        role="combobox"
                        // Without any label, the placeholder is better than no name.
                        aria-label={
                            fieldName ??
                            (hasLabel === false ? field.placeholder : undefined)
                        }
                        aria-invalid={invalid}
                        aria-required={ariaRequired ?? (required || undefined)}
                        aria-haspopup="dialog"
                        aria-expanded={open}
                        aria-controls={open ? field.layerId : undefined}
                        {...props}
                        className={cn(
                            inputClassName({ variant, size, state }),
                            selectClassName(),
                            pickerPartClassName("trigger"),
                            className,
                        )}
                        onClick={(event) => {
                            onClick?.(event);
                            if (event.defaultPrevented) return;

                            field.setOpen(!open);
                        }}
                        onKeyDown={(event) => {
                            onKeyDown?.(event);
                            if (event.defaultPrevented || open) return;
                            if (
                                event.ctrlKey ||
                                event.metaKey ||
                                (event.key !== "ArrowDown" &&
                                    event.key !== "ArrowUp")
                            ) {
                                return;
                            }

                            event.preventDefault();
                            field.setOpen(true);
                        }}
                    >
                        <span
                            data-slot="picker-field-text"
                            data-placeholder={text === "" || undefined}
                            className={cn(
                                pickerPartClassName("text"),
                                text === "" &&
                                    pickerPartClassName("placeholder"),
                            )}
                        >
                            {/* A date in Latin letters keeps its order in a page that
                            reads right to left, and an Arabic one has its own. */}
                            {children ?? (
                                <bdi>
                                    {text === "" ? field.placeholder : text}
                                </bdi>
                            )}
                        </span>
                        {icon}
                    </button>
                </Slot>
            </Slot>
            <PickerFieldValues form={props.form} />
        </>
    );
}

/**
 * Renders the hidden fields that the form gets, and the one the browser checks
 * when the field is `required`, for a trigger of your own.
 *
 * @throws {Error} When it is not inside a `PickerField`.
 * @example
 * <PickerFieldValues />
 * @see {@link PickerFieldTrigger} Has them.
 */
export function PickerFieldValues({
    form,
}: {
    /** The id of the form, when the field is outside it. */
    readonly form?: string | undefined;
}): ReactNode {
    const { name, values, disabled, required, button } =
        usePickerField("PickerFieldValues");

    return (
        <>
            {required && (
                <RequiredValue
                    form={form}
                    value={values.join(",")}
                    disabled={disabled}
                    onFocus={() => {
                        // What a time is typed in is a box with fields.
                        (button?.querySelector("input") ?? button)?.focus();
                    }}
                />
            )}
            {name !== undefined &&
                values.map((value, index) => (
                    <input
                        data-slot="picker-field-values"
                        key={index}
                        type="hidden"
                        form={form}
                        name={name}
                        value={value}
                        disabled={disabled}
                    />
                ))}
        </>
    );
}

/**
 * Renders the layer beside the button while it is open.
 *
 * As the layer opens, focus goes to the day of a Calendar the keys are on, or
 * else to its first control. With a mouse, a `DatePickerInput` comes before both.
 *
 * @throws {Error} When it is not inside a `PickerField`.
 * @example
 * <PickerFieldContent>
 *     {(close) => <Button onClick={close}>Done</Button>}
 * </PickerFieldContent>
 * @see {@link PickerFieldTrigger}
 */
export function PickerFieldContent({
    align = "center",
    ref,
    className,
    children,
    ...props
}: PickerFieldContentPropsType): ReactElement | null {
    const { open, setOpen, button, layerId, layerName } =
        usePickerField("PickerFieldContent");
    /** Closes the layer. */
    const close = (): void => {
        setOpen(false);
    };
    const popup = usePopup({
        open,
        anchor: button,
        opener:
            button?.querySelector<HTMLElement>("[aria-haspopup=dialog]") ??
            button,
        align,
        locksScroll: true,
        onClose: close,
        onShow(layer) {
            // A field to type in opens the keyboard of a phone over the days.
            const typed = matchMedia("(pointer: fine)").matches
                ? layer.querySelector<HTMLElement>("[data-slot=date-picker-input]")
                : null;
            const start =
                typed ??
                layer.querySelector<HTMLElement>("[data-slot=calendar-day][tabindex='0']");
            if (start === null) focusFirst(layer);
            else start.focus({ preventScroll: true });
        },
    });
    if (!popup.mounted) return null;

    return (
        <Slot ref={ref as Ref<HTMLElement> | undefined}>
            <div
                data-slot="picker-field-content"
                role="dialog"
                aria-label={layerName}
                tabIndex={-1}
                {...props}
                {...popup.props}
                id={layerId}
                className={cn(
                    popoverClassName(),
                    pickerPartClassName("content"),
                    className,
                )}
            >
                {typeof children === "function" ? children(close) : children}
            </div>
        </Slot>
    );
}
