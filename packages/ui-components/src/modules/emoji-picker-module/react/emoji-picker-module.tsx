/**
 * The module of the EmojiPicker: a button that opens it and shows what was
 * picked. An EmojiPicker Node in a Page document renders through it.
 */

import { useState, type ReactElement } from "react";
import { SmilePlus } from "lucide-react";
import { cn } from "linen-ui";
import { Slot, useFormValue, useValue } from "linen-ui/react";
import { emojiPickerProps } from "../../../elements/emoji-picker/core/emoji-picker-definition.js";
import {
    EmojiPicker,
    EmojiPickerGroups,
    EmojiPickerList,
    EmojiPickerPreview,
    EmojiPickerSearch,
    type EmojiPickerPropsType,
} from "../../../elements/emoji-picker/react/emoji-picker.js";
import type { FieldControlType } from "../../../elements/field/react/field.js";
import {
    useLabels,
    useNameOf,
} from "../../../elements/field/react/label-words.js";
import { RequiredValue } from "../../../elements/field/react/required-value.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
    type PopoverTriggerPropsType,
} from "../../../elements/popover/react/popover.js";

/** The Props of the button that an `EmojiPickerModule` takes itself. */
type ButtonNativePropsType = Pick<
    PopoverTriggerPropsType,
    | "id"
    | "aria-label"
    | "aria-describedby"
    | "aria-invalid"
    | "aria-required"
    | "autoFocus"
    | "onFocus"
    | "onBlur"
>;

/** The Props of an `EmojiPickerModule`: those of its button and an `EmojiPicker`. */
export type EmojiPickerModulePropsType = Omit<
    EmojiPickerPropsType,
    "defaultValue" | "children" | keyof ButtonNativePropsType
> &
    ButtonNativePropsType & {
        /**
         * The accessible name of the button and of the layer. Left out, a Label of
         * yours or `aria-label` gives it.
         * @defaultValue `"Pick an emoji"`
         */
        readonly label?: string | undefined;
        /** The name the picked emoji is sent under in a form. */
        readonly name?: string | undefined;
        /**
         * The emoji the button shows, or an empty string for none. Giving it
         * controls it.
         */
        readonly value?: string | undefined;
        /**
         * The emoji the button shows at first.
         * @defaultValue `""`
         */
        readonly defaultValue?: string | undefined;
        /**
         * Runs with the emoji when the user picks another one, and when a reset of
         * the form takes the first one back. `onSelect` runs on every pick, also of
         * the one it has.
         */
        readonly onValueChange?: ((value: string) => void) | undefined;
        /**
         * Whether nothing can be picked. The form leaves the field out then.
         * @defaultValue `false`
         */
        readonly disabled?: boolean | undefined;
        /**
         * Whether the browser asks for an emoji before it sends the form.
         * @defaultValue `false`
         */
        readonly required?: boolean | undefined;
        /**
         * Whether the value is wrong, as a Field with an error says: `none` or
         * `danger`.
         * @defaultValue `"none"`
         */
        readonly state?: FieldControlType["state"] | undefined;
        /** More Props for the button. */
        readonly triggerProps?:
            Omit<PopoverTriggerPropsType, "id" | "disabled"> | undefined;
    };

/**
 * Renders a button that opens an EmojiPicker and then shows the picked emoji.
 *
 * In a Field its Label names the button. The arrows up and down open it too.
 *
 * @example
 * <EmojiPickerModule label="Icon of the page" name="icon" />
 * @example
 * <EmojiPickerModule label="Icon" value={icon} onValueChange={setIcon} />
 * @see {@link EmojiPicker} Draws the picker alone.
 */
export function EmojiPickerModule({
    label,
    name,
    id,
    "aria-label": ariaLabel = label,
    "aria-describedby": describedBy,
    disabled = false,
    required = false,
    state = "none",
    "aria-invalid": invalid = state === "danger" || undefined,
    "aria-required": ariaRequired = required || undefined,
    autoFocus,
    onFocus,
    onBlur,
    value: valueProp,
    defaultValue = emojiPickerProps.defaultValue.default,
    onValueChange,
    onSelect,
    skinTone: skinToneProp,
    defaultSkinTone = emojiPickerProps.defaultSkinTone.default,
    onSkinToneChange,
    triggerProps,
    ...props
}: EmojiPickerModulePropsType): ReactElement {
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    // Here, because the picker is gone while the layer is closed.
    const [skinTone, setSkinTone] = useValue({
        value: skinToneProp,
        defaultValue: defaultSkinTone,
        onChange: onSkinToneChange,
    });
    const [open, setOpen] = useState(false);
    const [button, setButton] = useState<HTMLElement | null>(null);
    // Nothing can be picked in a layer that was open already either.
    if (disabled && open) setOpen(false);
    const hasLabel = useLabels(
        () => (button as HTMLButtonElement | null)?.labels.length !== 0,
    );
    const buttonName = useNameOf(button);
    const fallback = emojiPickerProps.label.default;

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <Slot ref={resets}>
                <Slot ref={setButton}>
                    <PopoverTrigger
                        id={id}
                        disabled={disabled}
                        variant="outline"
                        size="icon"
                        // As one, a screen reader reads the emoji as the value,
                        // apart from its name, and it can be invalid.
                        role="combobox"
                        aria-label={
                            ariaLabel ??
                            (hasLabel === false ? fallback : undefined)
                        }
                        aria-describedby={describedBy}
                        aria-invalid={invalid}
                        aria-required={ariaRequired}
                        autoFocus={autoFocus}
                        onFocus={onFocus}
                        onBlur={onBlur}
                        {...triggerProps}
                        className={cn(
                            "aria-invalid:border-danger",
                            triggerProps?.className,
                        )}
                        onKeyDown={(event) => {
                            triggerProps?.onKeyDown?.(event);
                            if (event.defaultPrevented) return;
                            if (
                                event.ctrlKey ||
                                event.metaKey ||
                                (event.key !== "ArrowDown" &&
                                    event.key !== "ArrowUp")
                            ) {
                                return;
                            }

                            event.preventDefault();
                            setOpen(true);
                        }}
                    >
                        {value === "" ? (
                            <SmilePlus aria-hidden="true" />
                        ) : (
                            value
                        )}
                    </PopoverTrigger>
                </Slot>
            </Slot>
            {required && (
                <RequiredValue
                    form={triggerProps?.form}
                    value={value}
                    disabled={disabled}
                    onFocus={() => {
                        button?.focus();
                    }}
                />
            )}
            {name !== undefined && (
                <input
                    type="hidden"
                    form={triggerProps?.form}
                    name={name}
                    value={value}
                    disabled={disabled}
                />
            )}
            <PopoverContent
                aria-label={ariaLabel ?? (buttonName || fallback)}
                className="w-auto p-2"
            >
                <EmojiPicker
                    {...props}
                    skinTone={skinTone}
                    onSkinToneChange={setSkinTone}
                    onSelect={(emoji, details) => {
                        setValue(emoji);
                        setOpen(false);
                        onSelect?.(emoji, details);
                    }}
                >
                    <EmojiPickerSearch />
                    <EmojiPickerGroups />
                    <EmojiPickerList />
                    <EmojiPickerPreview />
                </EmojiPicker>
            </PopoverContent>
        </Popover>
    );
}
