/**
 * The PhoneInput: an InputGroup with a Button that opens the countries, and a
 * field that writes the number as its country does.
 */

import {
    useImperativeHandle,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactElement,
} from "react";
import { cn } from "linen-ui";
import { Slot, useFormReset, useValue } from "linen-ui/react";
import { getCountryFlag, getCountryName } from "@sgx4u/locale";
import { listPhoneNumberCountries } from "@sgx4u/validate";
import { Check, ChevronDown } from "lucide-react";
import {
    phoneInputButtonSize,
    phoneInputPartClassName,
    phoneInputProps,
} from "../core/phone-input-definition.js";
import {
    countryOfText,
    dialOf,
    phoneNumberIssue,
    textOfValue,
    unlistedCountryNames,
    valueOfText,
    writePhoneNumber,
    type PhoneInputIssueType,
} from "../core/phone-number.js";
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from "../../../elements/command/react/command.js";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import { RequiredValue } from "../../../elements/field/react/required-value.js";
import type {
    InputLookType,
    InputPropsType,
} from "../../../elements/input/react/input.js";
import {
    InputGroup,
    InputGroupAddon,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "../../../elements/popover/react/popover.js";

/** What a PhoneInput says about its value, beside the value. */
export type PhoneInputDetailsType = {
    /** The country the number is written for, such as `"US"`. */
    readonly country: string;
    /** Whether the number is valid, in one of the countries that are taken. */
    readonly isValid: boolean;
    /** Why it is not, or `undefined` for a valid one. */
    readonly issue: PhoneInputIssueType;
};

/** The words a PhoneInput says itself. */
export type PhoneInputLabelsType = {
    /**
     * The name of the country Button, before the country and its code.
     * @defaultValue `"Country"`
     */
    readonly country?: string;
    /**
     * The name of the search field and its placeholder.
     * @defaultValue `"Search countries"`
     */
    readonly search?: string;
    /**
     * The name of the list.
     * @defaultValue `"Countries"`
     */
    readonly countries?: string;
    /**
     * What shows when no country fits the search.
     * @defaultValue `"No country found"`
     */
    readonly empty?: string;
};

/** The Props of a PhoneInput: those of its field, and its own. */
export type PhoneInputPropsType = Omit<
    InputPropsType,
    keyof InputLookType | "label" | "type" | "value" | "defaultValue"
> &
    InputLookType & {
        /** The words of its Label, which also name the field. */
        readonly label?: string | undefined;
        /**
         * Whether only a screen reader gets the `label`.
         * @defaultValue `false`
         */
        readonly labelHidden?: boolean | undefined;
        /**
         * The number in E.164 form, such as `"+14155550123"`; while it is
         * incomplete, the calling code with the digits so far. Giving it controls
         * the field. A number without `+` is read as one of the country.
         */
        readonly value?: string | undefined;
        /**
         * The number to start with.
         * @defaultValue `""`
         */
        readonly defaultValue?: string | undefined;
        /** Runs with the value the user types, and what is known about it. */
        readonly onValueChange?:
            | ((value: string, details: PhoneInputDetailsType) => void)
            | undefined;
        /**
         * The chosen country, an ISO 3166-1 alpha-2 code. Giving it controls it.
         */
        readonly country?: string | undefined;
        /**
         * The country to start with. A start value with `+` gives its own. When
         * `countries` has no `"US"`, the first of them is the start.
         * @defaultValue `"US"`
         */
        readonly defaultCountry?: string | undefined;
        /** Runs with the country the user chooses or types. */
        readonly onCountryChange?: ((country: string) => void) | undefined;
        /** The countries that can be chosen, or every one. */
        readonly countries?: readonly string[] | undefined;
        /** The countries that stand on top of the list. */
        readonly preferredCountries?: readonly string[] | undefined;
        /**
         * The BCP 47 locale the countries are named in. Without it they have
         * their English names.
         */
        readonly locale?: string | undefined;
        /** The words it says itself, for another language. */
        readonly labels?: PhoneInputLabelsType | undefined;
    };

/** Nothing to listen to: whether the page runs never changes back. */
function neverChanges(): () => void {
    return () => {};
}

/**
 * Renders the search over the preferred countries, then the others by name. It is
 * a component of its own so that the long list is only made while it is open.
 */
function CountryCommand({
    search,
    label,
    empty,
    countries = listPhoneNumberCountries(),
    preferred,
    chosen,
    locale,
    nameOf,
    onChoose,
}: {
    /** The name of the search field and its placeholder. */
    readonly search: string;
    /** The name of the list. */
    readonly label: string;
    /** What shows when no country fits the search. */
    readonly empty: string;
    /** The countries that can be chosen, or every one. */
    readonly countries: readonly string[] | undefined;
    /** The countries on top. */
    readonly preferred: readonly string[];
    /** The country that is chosen. */
    readonly chosen: string;
    /** The locale that sorts the names. */
    readonly locale: string | undefined;
    /** Gives the name of a country. */
    readonly nameOf: (code: string) => string;
    /** Runs with the country the user chooses. */
    readonly onChoose: (code: string) => void;
}): ReactElement {
    const top = preferred.filter((code) => countries.includes(code));
    const { compare } = new Intl.Collator(locale);
    const rest = countries
        .filter((code) => !top.includes(code))
        .map((code) => ({ code, name: nameOf(code) }))
        .sort((a, b) => compare(a.name, b.name));

    /** One country of the list. */
    const item = (code: string, name: string): ReactElement => {
        const { callingCode } = dialOf(code);

        return (
            <CommandItem
                key={code}
                value={code}
                textValue={name}
                keywords={[code, `+${callingCode}`, callingCode]}
            >
                <span
                    aria-hidden="true"
                    className={phoneInputPartClassName("flag")}
                >
                    {getCountryFlag(code)}
                </span>
                <span className={phoneInputPartClassName("name")}>{name}</span>
                <span
                    dir="ltr"
                    className={phoneInputPartClassName("code")}
                >{`+${callingCode}`}</span>
                <Check
                    aria-hidden="true"
                    className={cn(
                        phoneInputPartClassName("check"),
                        code !== chosen && "invisible",
                    )}
                />
            </CommandItem>
        );
    };

    return (
        <Command
            className={phoneInputPartClassName("command")}
            onSelect={(option) => {
                onChoose(option.value);
            }}
        >
            <CommandInput aria-label={search} placeholder={search} />
            <CommandList aria-label={label}>
                <CommandEmpty>{empty}</CommandEmpty>
                {top.length > 0 && (
                    <>
                        <CommandGroup>
                            {top.map((code) => item(code, nameOf(code)))}
                        </CommandGroup>
                        <CommandSeparator />
                    </>
                )}
                {rest.map(({ code, name }) => item(code, name))}
            </CommandList>
        </Command>
    );
}

/**
 * Renders a field for a telephone number, with a Button that chooses its
 * country.
 *
 * The number is written as its country does while it is typed, and typing or
 * pasting one with `+` chooses the country. The placeholder is an example number
 * of the country. The country list has a search by name, code and calling code;
 * a choice moves focus to the number. The form gets the E.164 number under
 * `name`. `className` goes on the box, and `id`, `ref`, `aria-describedby` and
 * the other Props on the field.
 *
 * @example
 * <PhoneInput label="Phone" name="phone" defaultCountry="GB" />
 */
export function PhoneInput({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue = phoneInputProps.defaultValue.default,
    onValueChange,
    country: countryProp,
    defaultCountry,
    onCountryChange,
    countries,
    preferredCountries = [],
    locale,
    labels = {},
    variant = phoneInputProps.variant.default,
    size = phoneInputProps.size.default,
    state = phoneInputProps.state.default,
    name,
    id,
    placeholder,
    required = phoneInputProps.required.default,
    disabled = phoneInputProps.disabled.default,
    readOnly = false,
    className,
    onChange,
    ref,
    ...props
}: PhoneInputPropsType): ReactElement {
    const {
        country: countryWord = "Country",
        search = "Search countries",
        countries: listWord = "Countries",
        empty = "No country found",
    } = labels;
    const field = useRef<HTMLInputElement>(null);
    useImperativeHandle(ref, () => field.current as HTMLInputElement, []);
    const [open, setOpen] = useState(false);
    const fixed = disabled || readOnly;
    // No country can be chosen in a list that was open already either.
    if (fixed && open) setOpen(false);
    // The list opens beside the whole field, as the one of a Select does.
    const [box, setBox] = useState<HTMLDivElement | null>(null);
    // Names in a locale can differ between the server and the browser.
    const running = useSyncExternalStore(
        neverChanges,
        () => true,
        () => false,
    );

    /** The country when it can be chosen. */
    const allowed = (code: string | undefined): string | undefined =>
        code !== undefined && (countries?.includes(code) ?? true)
            ? code
            : undefined;

    const startCountry =
        defaultCountry ??
        allowed(phoneInputProps.defaultCountry.default) ??
        countries?.[0] ??
        phoneInputProps.defaultCountry.default;
    /** The country of a number to start with. */
    const countryAtStart = (number: string): string =>
        allowed(countryOfText(number, startCountry)) ?? startCountry;
    const [country, setCountry] = useValue({
        value: countryProp,
        defaultValue: countryAtStart(valueProp ?? defaultValue),
        onChange: onCountryChange,
    });
    const [value, setValue] = useValue({
        value: valueProp,
        defaultValue,
    });
    const [typed, setTyped] = useState("");
    // What is typed stays while it still means the value.
    const synced = valueOfText(typed, country) === value;
    const shownCountry =
        synced || countryProp !== undefined || !value.startsWith("+")
            ? country
            : (allowed(countryOfText(value, country)) ?? country);
    const text = synced ? typed : textOfValue(value, shownCountry);
    const current = valueOfText(text, shownCountry);

    /** The name of a country. */
    const nameOfCountry = (code: string): string =>
        getCountryName(
            running && locale !== undefined
                ? { country: code, locale }
                : { country: code },
        ) ??
        unlistedCountryNames[code] ??
        code;

    /** Keeps new text and its country, and tells the app what changed. */
    function write(next: string, nextCountry: string): void {
        const nextValue = valueOfText(next, nextCountry);
        setTyped(next);
        setCountry(nextCountry);
        setValue(nextValue);
        if (nextValue === current) return;

        const issue = phoneNumberIssue({
            text: next,
            country: nextCountry,
            countries,
        });
        onValueChange?.(nextValue, {
            country: nextCountry,
            isValid: issue === undefined,
            issue,
        });
    }

    const resets = useFormReset(() => {
        if (valueProp !== undefined) return;

        const first = countryAtStart(defaultValue);
        write(textOfValue(defaultValue, first), first);
    });

    /** Takes a country of the list, and writes the digits as it does. */
    function choose(code: string): void {
        // A `fieldset` around it can disable it while the list is open.
        if (field.current?.matches(":disabled")) return;

        // A value from outside can be of another country than the shown one.
        const old = countryOfText(current, shownCountry) ?? shownCountry;
        const from = `+${dialOf(old).callingCode}`;
        const rest = current.slice(current.startsWith(from) ? from.length : 1);
        write(
            rest === ""
                ? ""
                : textOfValue(`+${dialOf(code).callingCode}${rest}`, code),
            code,
        );
        setOpen(false);
        field.current?.focus();
    }

    const { callingCode, example } = dialOf(shownCountry);

    /** The group, with the id its Label points at. */
    const group = (controlId: string | undefined): ReactElement => (
        <Slot ref={resets}>
            <InputGroup
                ref={setBox}
                data-slot="phone-input"
                variant={variant}
                size={size}
                state={state}
                // The field reads left to right everywhere, so the group says on
                // which side of the page the number is.
                className={cn(
                    "flex-nowrap rtl:**:data-[slot=input-group-input]:text-right",
                    className,
                )}
            >
                <InputGroupAddon className="ps-1">
                    <Popover open={open} onOpenChange={setOpen}>
                        <PopoverTrigger
                            data-slot="phone-input-country"
                            variant="ghost"
                            size={phoneInputButtonSize(size)}
                            className={cn(
                                phoneInputPartClassName("button"),
                                size === "xs" && "h-6",
                            )}
                            disabled={fixed}
                            aria-label={`${countryWord}: ${nameOfCountry(shownCountry)} +${callingCode}`}
                        >
                            <span aria-hidden="true">
                                {getCountryFlag(shownCountry)}
                            </span>
                            <span dir="ltr">{`+${callingCode}`}</span>
                            <ChevronDown aria-hidden="true" />
                        </PopoverTrigger>
                        <PopoverContent
                            anchor={box}
                            align="start"
                            aria-label={listWord}
                            className={phoneInputPartClassName("content")}
                        >
                            <CountryCommand
                                search={search}
                                label={listWord}
                                empty={empty}
                                countries={countries}
                                preferred={preferredCountries}
                                chosen={shownCountry}
                                locale={locale}
                                nameOf={nameOfCountry}
                                onChoose={choose}
                            />
                        </PopoverContent>
                    </Popover>
                </InputGroupAddon>
                <InputGroupInput
                    autoComplete="tel"
                    {...props}
                    ref={field}
                    id={controlId}
                    type="tel"
                    dir="ltr"
                    state={state}
                    value={text}
                    placeholder={placeholder ?? example}
                    required={required}
                    disabled={disabled}
                    readOnly={readOnly}
                    aria-label={labelHidden ? label : props["aria-label"]}
                    className={phoneInputPartClassName("input")}
                    onChange={(event) => {
                        onChange?.(event);
                        const node = event.currentTarget;
                        const written = writePhoneNumber({
                            text: node.value,
                            // A telephone field always has a caret.
                            caret: node.selectionStart as number,
                            country: shownCountry,
                        });
                        // A Delete before a mark that comes back steps over it.
                        const step =
                            (event.nativeEvent as InputEvent).inputType ===
                                "deleteContentForward" && written.text === text;
                        node.value = written.text;
                        const caret = written.caret + (step ? 1 : 0);
                        node.setSelectionRange(caret, caret);
                        write(
                            written.text,
                            allowed(
                                countryOfText(written.text, shownCountry),
                            ) ?? shownCountry,
                        );
                    }}
                />
                {name !== undefined && (
                    <input
                        type="hidden"
                        name={name}
                        form={props.form}
                        value={current}
                        disabled={disabled}
                    />
                )}
                {/* The field itself may hold text with no number in it. */}
                {required && !readOnly && (
                    <RequiredValue
                        value={current}
                        form={props.form}
                        disabled={disabled}
                        onFocus={() => {
                            field.current?.focus();
                        }}
                    />
                )}
            </InputGroup>
        </Slot>
    );

    return (
        <ControlLabel
            label={labelHidden ? undefined : label}
            id={id}
            required={required}
        >
            {group}
        </ControlLabel>
    );
}
