/**
 * The styled RadioGroup and its choices. The group holds the value and the
 * name, and the browser's own radio buttons do the rest.
 */

import {
    createContext,
    useContext,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn } from "linen-ui";
import {
    radioCardClassName,
    radioGroupClassName,
    radioGroupProps,
    type RadioGroupOrientationType,
    type RadioGroupVariantType,
} from "../core/radio-group-definition.js";
import {
    type RadioSizeType,
    type RadioStateType,
} from "../../radio/core/radio-definition.js";
import { Slot, useFormValue } from "linen-ui/react";
import { GroupLabel } from "../../field/react/field-labels.js";
import { Radio } from "../../radio/react/radio.js";

/** The Props of a RadioGroup, and every other one of its `div`. */
export type RadioGroupPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "role" | "defaultValue" | "aria-orientation"
> & {
    /** The name: what is asked. */
    readonly label: string;
    /**
     * Whether only a screen reader gets the `label`, as in a Field that shows it.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /** The value of the choice that is on. Giving it controls the group. */
    readonly value?: string | undefined;
    /** The value of the choice that is on at the start. */
    readonly defaultValue?: string | undefined;
    /** Runs with the value the user chooses. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /**
     * The name the form sends the value under. Without one it is a name of its own,
     * which keeps the buttons one choice.
     */
    readonly name?: string | undefined;
    /**
     * Whether the form needs a choice.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether the choice that is on, or else the first that can be pressed, has
     * focus as soon as it is drawn.
     * @defaultValue `false`
     */
    readonly autoFocus?: boolean | undefined;
    /**
     * Whether no choice can be pressed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether the choices are below each other or side by side.
     * @defaultValue `"vertical"`
     */
    readonly orientation?: RadioGroupOrientationType | undefined;
    /**
     * How the choices are drawn: as a `list` of buttons and words, or each as a
     * `card` that is pressed. Cards below each other are equally wide.
     * @defaultValue `"list"`
     */
    readonly variant?: RadioGroupVariantType | undefined;
    /**
     * The size of the choices, unless one has its own: `sm`, `md`, `lg` or `xl`.
     * @defaultValue `"md"`
     */
    readonly size?: RadioSizeType | undefined;
    /**
     * How the answer stands: `none`, `success`, `warn` or `danger`. It gives each
     * button, or the border and the fill of the cards, its color.
     * @defaultValue `"none"`
     */
    readonly state?: RadioStateType | undefined;
    /**
     * The choices as words, each of which is also its value. One given twice
     * is one.
     */
    readonly options?: readonly string[] | undefined;
    /** More choices: each a `RadioGroupItem` or a `RadioGroupCard`. */
    readonly children?: ReactNode;
};

/** The Props of one choice of a RadioGroup, and every other one of its `label`. */
export type RadioGroupItemPropsType = Omit<
    ComponentPropsWithRef<"label">,
    "children"
> & {
    /** The value this choice stands for. */
    readonly value: string;
    /**
     * Whether this choice cannot be pressed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /** The size of the button. Left out, it is the one of the group. */
    readonly size?: RadioSizeType | undefined;
    /** The words of the choice, which name it. */
    readonly children?: ReactNode;
};

/** What a RadioGroup shares with its choices. */
type RadioGroupSharedType = {
    /** The attributes of each radio button that are the same. */
    readonly shared: {
        /** The name that makes the buttons one choice. */
        readonly name: string;
        /** Whether the form needs a choice. */
        readonly required: boolean | undefined;
        /** How the answer stands. */
        readonly state: RadioStateType;
    };
    /** Whether a choice is a `list` item or a `card`. */
    readonly variant: RadioGroupVariantType;
    /** The size of a choice that has none of its own. */
    readonly size: RadioSizeType;
    /** Whether the whole group is disabled. */
    readonly disabled: boolean;
    /** The value that is on. */
    readonly value: string | undefined;
    /** Asks for another value. */
    readonly choose: (value: string) => void;
};

const RadioGroupContext = createContext<RadioGroupSharedType | null>(null);

/**
 * Gives what the RadioGroup around a choice shares.
 *
 * @throws {Error} When the choice is not inside a `RadioGroup`.
 */
function useRadioGroup(): RadioGroupSharedType {
    const group = useContext(RadioGroupContext);
    if (group === null) {
        throw new Error("A choice must be inside a RadioGroup.");
    }

    return group;
}

/**
 * Renders the choices of one question, of which one is on.
 *
 * It is a `radiogroup` named by `label`. The Tab key goes to the choice that is
 * on and the arrow keys move between them, as in the browser.
 *
 * @example
 * <RadioGroup label="Plan" name="plan" defaultValue="free">
 *     <RadioGroupItem value="free">Free</RadioGroupItem>
 *     <RadioGroupItem value="pro">Pro</RadioGroupItem>
 * </RadioGroup>
 * @example
 * <RadioGroup label="Size" options={["Small", "Large"]} />
 * @see {@link RadioGroupCard} Draws an option as a card, in place of a `RadioGroupItem`.
 */
export function RadioGroup({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue,
    onValueChange,
    name,
    required = radioGroupProps.required.default,
    autoFocus = false,
    disabled = radioGroupProps.disabled.default,
    orientation = radioGroupProps.orientation.default,
    variant = radioGroupProps.variant.default,
    size = radioGroupProps.size.default,
    state = radioGroupProps.state.default,
    options = [],
    "aria-label": ariaLabel = label,
    className,
    children,
    ...props
}: RadioGroupPropsType): ReactElement {
    const id = useId();
    const [value, choose, resets] = useFormValue<string | undefined>({
        value: valueProp,
        defaultValue,
        onChange: (next) => onValueChange?.(next ?? ""),
    });
    const box = useRef<HTMLElement>(null);
    // Only the group knows which of its choices is the first.
    const [startsFocused] = useState(autoFocus);
    useLayoutEffect(() => {
        if (!startsFocused) return;

        const group = box.current as HTMLElement;
        const first =
            group.querySelector<HTMLElement>("[type=radio]:checked:enabled") ??
            group.querySelector<HTMLElement>("[type=radio]:enabled");
        first?.focus();
    }, [startsFocused]);

    return (
        <GroupLabel label={label} hidden={labelHidden} required={required}>
            <Slot ref={box}>
                <Slot ref={resets}>
                    <div
                        data-slot="radio-group"
                        data-status={state}
                        aria-invalid={state === "danger" || undefined}
                        {...props}
                        role="radiogroup"
                        aria-label={ariaLabel}
                        aria-orientation={orientation}
                        className={cn(
                            radioGroupClassName(orientation, variant),
                            className,
                        )}
                    >
                        <RadioGroupContext
                            value={{
                                shared: { name: name ?? id, required, state },
                                variant,
                                size,
                                disabled,
                                value,
                                choose,
                            }}
                        >
                            {[...new Set(options)].map((option) => (
                                <RadioGroupItem key={option} value={option}>
                                    {option}
                                </RadioGroupItem>
                            ))}
                            {children}
                        </RadioGroupContext>
                    </div>
                </Slot>
            </Slot>
        </GroupLabel>
    );
}

/** Renders the radio button of a choice, with what the group shares. */
function GroupRadio({
    value,
    disabled = false,
    size,
    className,
}: Pick<
    RadioGroupItemPropsType,
    "value" | "disabled" | "size" | "className"
>): ReactElement {
    const group = useRadioGroup();

    return (
        <Radio
            {...group.shared}
            value={value}
            size={size ?? group.size}
            className={className}
            disabled={disabled || group.disabled}
            checked={group.value === value}
            onChange={() => {
                group.choose(value);
            }}
        />
    );
}

/**
 * Renders one choice of a RadioGroup: a radio button and its words. A press on
 * the words turns it on. In a group with the variant `card` it is a
 * `RadioGroupCard`.
 *
 * @throws {Error} When it is not inside a `RadioGroup`.
 * @example
 * <RadioGroupItem value="pro">Pro</RadioGroupItem>
 * @see {@link RadioGroupCard} Draws the choice as a card.
 */
export function RadioGroupItem(props: RadioGroupItemPropsType): ReactElement {
    const { value, disabled, size, className, children, ...label } = props;
    if (useRadioGroup().variant === "card") {
        return <RadioGroupCard data-slot="radio-group-item" {...props} />;
    }

    return (
        <label
            data-slot="radio-group-item"
            {...label}
            className={cn(
                "inline-flex cursor-pointer items-center gap-2 text-sm has-[>[type=radio]:disabled]:cursor-not-allowed",
                className,
            )}
        >
            <GroupRadio value={value} disabled={disabled} size={size} />
            {children}
        </label>
    );
}

/**
 * Renders one choice of a RadioGroup as a card, with no round button. The whole
 * card is pressed.
 *
 * @throws {Error} When it is not inside a `RadioGroup`.
 * @example
 * <RadioGroupCard value="left">Left</RadioGroupCard>
 * @see {@link RadioGroupItem} Draws the choice as a radio button and words.
 */
export function RadioGroupCard({
    value,
    disabled,
    size,
    className,
    children,
    ...label
}: RadioGroupItemPropsType): ReactElement {
    const group = useRadioGroup();

    return (
        <label
            data-slot="radio-group-card"
            {...label}
            className={cn(
                radioCardClassName(size ?? group.size, group.shared.state),
                className,
            )}
        >
            <GroupRadio
                value={value}
                disabled={disabled}
                size={size}
                className="absolute inset-0 size-full opacity-0 disabled:opacity-0"
            />
            {children}
        </label>
    );
}
