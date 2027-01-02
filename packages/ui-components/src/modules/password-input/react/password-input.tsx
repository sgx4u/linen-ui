/**
 * The PasswordInput: an InputGroup with a password field, a Button that shows
 * the password, and a meter of its strength.
 */

import {
    useDeferredValue,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
    type KeyboardEvent,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Slot, useFormValue } from "linen-ui/react";
import { getPasswordStrength } from "@sgx4u/security";
import { ArrowBigUpDash, Eye, EyeOff } from "lucide-react";
import {
    passwordInputButtons,
    passwordInputPartClassName,
    passwordInputProps,
    passwordStrengthLooks,
} from "../core/password-input-definition.js";
import { Button } from "../../../elements/button/react/button.js";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import { inputProps } from "../../../elements/input/core/input-definition.js";
import type { InputPropsType } from "../../../elements/input/react/input.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";

/** The words of a PasswordInput. */
export type PasswordInputLabelsType = {
    /** The name of the button that shows the password. */
    readonly show: string;
    /** What a screen reader hears when Caps Lock is on. */
    readonly capsLock: string;
    /** What a screen reader hears before the word of the meter. */
    readonly strength: string;
    /** The word of a password that is easy to guess. */
    readonly weak: string;
    /** The word of one that is better than that. */
    readonly fair: string;
    /** The word of one that is hard to guess. */
    readonly good: string;
    /** The word of one that is very hard to guess. */
    readonly strong: string;
};

const passwordInputLabels: PasswordInputLabelsType = {
    show: "Show password",
    capsLock: "Caps Lock is on",
    strength: "Password strength:",
    weak: "Weak",
    fair: "Fair",
    good: "Good",
    strong: "Strong",
};

/** The Props of a PasswordInput: those of its field, and its own. */
export type PasswordInputPropsType = Omit<
    InputPropsType,
    "type" | "value" | "defaultValue" | "children"
> & {
    /**
     * Whether only a screen reader gets the `label`.
     * @defaultValue `false`
     */
    readonly labelHidden?: boolean | undefined;
    /** The password. Giving it controls the field. */
    readonly value?: string | undefined;
    /**
     * The password that a field that is not controlled starts with.
     * @defaultValue `""`
     */
    readonly defaultValue?: string | undefined;
    /** Runs with the password as it is typed. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /**
     * What the browser may fill in: `new-password` where one is chosen.
     * @defaultValue `"current-password"`
     */
    readonly autoComplete?: InputPropsType["autoComplete"];
    /**
     * Whether a meter under the field says how hard the password is to guess.
     * @defaultValue `false`
     */
    readonly strength?: boolean | undefined;
    /**
     * Words an attacker would try first, such as the name and the email of the
     * user. A password made of them is weak.
     */
    readonly userInputs?: readonly string[] | undefined;
    /** The words, in another language. */
    readonly labels?: Partial<PasswordInputLabelsType> | undefined;
};

/**
 * Renders a password field with a button that shows the password.
 *
 * The button is pressed while the password shows, and the caret stays where it
 * was. It hides again when the form is sent. An icon shows while Caps Lock is
 * on. With `strength`, four bars and a word say how hard the password is to
 * guess. `className` goes on the box, and the other Props on the field.
 *
 * @example
 * <PasswordInput label="Password" autoComplete="new-password" strength />
 */
export function PasswordInput({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue = "",
    onValueChange,
    strength = passwordInputProps.strength.default,
    userInputs,
    labels,
    autoComplete = passwordInputProps.autoComplete.default,
    id,
    variant = inputProps.variant.default,
    size = inputProps.size.default,
    state = inputProps.state.default,
    required,
    disabled = false,
    className,
    "aria-label": ariaLabel,
    onChange,
    onKeyDown,
    onKeyUp,
    onBlur,
    ...props
}: PasswordInputPropsType): ReactElement {
    const names = { ...passwordInputLabels, ...labels };
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [shown, setShown] = useState(false);
    const [capsLock, setCapsLock] = useState(false);
    const box = useRef<HTMLDivElement>(null);
    // The selection before the type of the field changed.
    const selection = useRef<readonly [number | null, number | null]>(null);
    // Judging a long password takes a moment, so typing goes first.
    const judged = useDeferredValue(value);
    const look =
        strength && judged !== ""
            ? passwordStrengthLooks[
                  getPasswordStrength({
                      text: judged,
                      userInputs: [...(userInputs ?? [])],
                  }).score as keyof typeof passwordStrengthLooks
              ]
            : undefined;

    useLayoutEffect(() => {
        const kept = selection.current;
        selection.current = null;
        if (kept !== null) {
            box.current?.querySelector("input")?.setSelectionRange(...kept);
        }
    }, [shown]);

    useEffect(() => {
        const form = box.current?.querySelector("input")?.form;
        if (!shown || !form) return;

        /** Hides the password, so the browser keeps it as one. */
        const hide = (): void => {
            setShown(false);
        };
        form.addEventListener("submit", hide);

        return () => {
            form.removeEventListener("submit", hide);
        };
    }, [shown]);

    /** Notes whether Caps Lock is on, which only a key tells. */
    function readCapsLock(event: KeyboardEvent<HTMLInputElement>): void {
        setCapsLock(event.getModifierState("CapsLock"));
    }

    const beside = passwordInputButtons[size];

    return (
        <ControlLabel
            label={labelHidden ? undefined : label}
            id={id}
            required={required}
        >
            {(controlId) => {
                const group = (
                    <Slot ref={resets}>
                        <InputGroup
                            ref={box}
                            data-slot="password-input"
                            variant={variant}
                            size={size}
                            state={state}
                            // The field reads left to right everywhere, so the
                            // group says on which side of the page it is.
                            className={cn(
                                "flex-nowrap rtl:**:data-[slot=input-group-input]:text-right",
                                className,
                            )}
                        >
                            <InputGroupInput
                                {...props}
                                id={controlId}
                                state={state}
                                type={shown ? "text" : "password"}
                                dir="ltr"
                                autoComplete={autoComplete}
                                autoCapitalize="none"
                                spellCheck={false}
                                required={required}
                                disabled={disabled}
                                aria-label={labelHidden ? label : ariaLabel}
                                value={value}
                                onChange={(event) => {
                                    onChange?.(event);
                                    setValue(event.target.value);
                                }}
                                onKeyDown={(event) => {
                                    onKeyDown?.(event);
                                    readCapsLock(event);
                                }}
                                onKeyUp={(event) => {
                                    onKeyUp?.(event);
                                    readCapsLock(event);
                                }}
                                onBlur={(event) => {
                                    onBlur?.(event);
                                    setCapsLock(false);
                                }}
                            />
                            <InputGroupAddon
                                place="end"
                                className={beside.place}
                            >
                                <span
                                    role="status"
                                    className={passwordInputPartClassName("caps")}
                                >
                                    {capsLock && (
                                        <>
                                            <ArrowBigUpDash
                                                aria-hidden="true"
                                                className="size-4"
                                            />
                                            <span className="sr-only">
                                                {names.capsLock}
                                            </span>
                                        </>
                                    )}
                                </span>
                                <Button
                                    data-slot="password-input-toggle"
                                    variant="ghost"
                                    size={beside.size}
                                    className={beside.button}
                                    aria-label={names.show}
                                    aria-pressed={shown}
                                    disabled={disabled}
                                    // A pointer leaves focus and the caret in the field.
                                    onPointerDown={(event) => {
                                        event.preventDefault();
                                    }}
                                    onClick={() => {
                                        // The group around this button has the field.
                                        const field =
                                            box.current?.querySelector("input") as HTMLInputElement;
                                        selection.current = [
                                            field.selectionStart,
                                            field.selectionEnd,
                                        ];
                                        setShown(!shown);
                                    }}
                                >
                                    {shown ? (
                                        <EyeOff aria-hidden="true" />
                                    ) : (
                                        <Eye aria-hidden="true" />
                                    )}
                                </Button>
                            </InputGroupAddon>
                        </InputGroup>
                    </Slot>
                );
                if (!strength) return group;

                return (
                    <div className={passwordInputPartClassName("root")}>
                        {group}
                        <div
                            data-slot="password-input-strength"
                            data-score={look?.bars ?? 0}
                            className={passwordInputPartClassName("meter")}
                        >
                            <div
                                aria-hidden="true"
                                className={passwordInputPartClassName("bars")}
                            >
                                {[0, 1, 2, 3].map((bar) => (
                                    <span
                                        key={bar}
                                        className={cn(
                                            passwordInputPartClassName("bar"),
                                            bar < (look?.bars ?? 0) &&
                                                look?.color,
                                        )}
                                    />
                                ))}
                            </div>
                            <span
                                aria-live="polite"
                                aria-atomic="true"
                                className={passwordInputPartClassName("word")}
                            >
                                {look && (
                                    <>
                                        <span className="sr-only">
                                            {names.strength}{" "}
                                        </span>
                                        {names[look.word]}
                                    </>
                                )}
                            </span>
                        </div>
                    </div>
                );
            }}
        </ControlLabel>
    );
}
