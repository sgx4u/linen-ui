/**
 * The SearchExpand: an InputGroup with a Button, and a field once it is open.
 */

import { useLayoutEffect, useRef, useState, type ReactElement } from "react";
import { cn, isComposingKey } from "linen-ui";
import {
    type EffectsByNameType,
    useEffects,
    useFormValue,
    useValue,
} from "linen-ui/react";
import { bounce } from "linen-ui/effects/bounce";
import { Search } from "lucide-react";
import {
    searchExpandButtonClassName,
    searchExpandButtonSizes,
    searchExpandClassName,
    searchExpandPartClassName,
    searchExpandProps,
    type SearchExpandEffectType,
    type SearchExpandSizeType,
} from "../core/search-expand-definition.js";
import { Button } from "../../../elements/button/react/button.js";
import type { InputPropsType } from "../../../elements/input/react/input.js";
import {
    InputGroup,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";
import { shortcutAriaKeys } from "../../../elements/keyboard-shortcut/core/shortcut.js";
import {
    KeyboardShortcut,
    useShortcutPlatform,
} from "../../../elements/keyboard-shortcut/react/keyboard-shortcut.js";

/** The Props of a SearchExpand: those of its field, and its own. */
export type SearchExpandPropsType = Omit<
    InputPropsType,
    "label" | "type" | "value" | "defaultValue" | "variant" | "size" | "state"
> & {
    /**
     * The accessible name of the Button and of the field.
     * @defaultValue `"Search"`
     */
    readonly label?: string;
    /**
     * What an empty field shows.
     * @defaultValue `"Search…"`
     */
    readonly placeholder?: string;
    /** The words in the field. Giving them controls it. */
    readonly value?: string | undefined;
    /**
     * The words that a field that is not controlled starts with.
     * @defaultValue `""`
     */
    readonly defaultValue?: string;
    /** Runs with the words the user asks for. */
    readonly onValueChange?: ((value: string) => void) | undefined;
    /** Whether the field shows. Giving it controls the SearchExpand. */
    readonly open?: boolean | undefined;
    /**
     * Whether one that is not controlled starts open.
     * @defaultValue `false`
     */
    readonly defaultOpen?: boolean;
    /** Runs when it asks to open or to close. */
    readonly onOpenChange?: ((open: boolean) => void) | undefined;
    /**
     * The keys that open it from anywhere on the page, such as `mod+k`. They show
     * at the end of the field. Those with `mod`, `ctrl` or `meta` also work while
     * focus is in a text field.
     */
    readonly shortcut?: string | undefined;
    /**
     * The size: `sm`, `md` or `lg`.
     * @defaultValue `"md"`
     */
    readonly size?: SearchExpandSizeType;
    /**
     * How it opens and closes. With `bounce` it goes a little too far and
     * settles.
     */
    readonly effects?: readonly SearchExpandEffectType[] | undefined;
};

/** The effects of a SearchExpand. An app adds one of its own here. */
const searchExpandEffects: EffectsByNameType<SearchExpandEffectType> = {
    bounce,
};

/**
 * Renders an icon that widens into a search field.
 *
 * Opening it puts focus in the field. It closes when an empty field loses focus,
 * and on Escape, which first clears the words and then gives focus back to the
 * icon. A field with words in it stays open, and a `readOnly` one keeps them.
 * `className` goes on the box, and the other Props on the field.
 *
 * @example
 * <SearchExpand label="Search the docs" shortcut="mod+k" onValueChange={search} />
 * @see {@link InputGroup} A field with an icon that is always open.
 */
export function SearchExpand({
    label = searchExpandProps.label.default,
    placeholder = searchExpandProps.placeholder.default,
    value: valueProp,
    defaultValue = searchExpandProps.defaultValue.default,
    onValueChange,
    open: openProp,
    defaultOpen = searchExpandProps.defaultOpen.default,
    onOpenChange,
    shortcut,
    size = searchExpandProps.size.default,
    effects,
    disabled,
    "aria-label": ariaLabel = label,
    className,
    onChange,
    onKeyDown,
    onFocus,
    ...props
}: SearchExpandPropsType): ReactElement {
    const box = useRef<HTMLDivElement>(null);
    const target = useEffects({
        effects,
        byName: searchExpandEffects,
        ref: box,
    });
    const [value, setValue, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
    });
    const [asked, setOpen] = useValue({
        value: openProp,
        defaultValue: defaultOpen,
        onChange: onOpenChange,
    });
    // Whether focus went into the field and is still in the group.
    const [held, setHeld] = useState(false);
    // A field with words in it is open, and its form gets them. One that the app
    // empties while the user is in it stays, or focus would be lost.
    const open = asked || (openProp === undefined && (value !== "" || held));

    const platform = useShortcutPlatform();

    /** Puts focus in the field, when there is one. */
    function focusField(): void {
        box.current?.querySelector("input")?.focus({ preventScroll: true });
    }

    // One that starts open, or that words open, leaves focus where it is.
    const wasAsked = useRef(asked);
    useLayoutEffect(() => {
        if (asked && !wasAsked.current) focusField();
        wasAsked.current = asked;
    }, [asked]);

    /** Takes the words of the user. A field they empty stays open. */
    function change(words: string): void {
        if (words === "") setOpen(true);
        setValue(words);
    }

    /** Closes it, unless words keep it open. */
    function close(): void {
        setHeld(false);
        setOpen(false);
    }

    /** Opens it, or puts focus back in the field when it is open. */
    function show(): void {
        if (open) focusField();
        else setOpen(true);
    }

    return (
        <InputGroup
            ref={target}
            data-slot="search-expand"
            role="search"
            data-state={open ? "open" : "closed"}
            size={size}
            className={cn(searchExpandClassName(size), className)}
            onBlur={(event) => {
                const { currentTarget, relatedTarget } = event;
                if (currentTarget.contains(relatedTarget)) return;
                // Focus also leaves when the user goes to another window.
                if (!document.hasFocus()) return;

                if (value === "") close();
                else setHeld(false);
            }}
        >
            <Button
                data-slot="search-expand-button"
                ref={resets}
                form={props.form}
                variant="ghost"
                size={searchExpandButtonSizes[size]}
                className={searchExpandButtonClassName(size)}
                aria-label={ariaLabel}
                aria-expanded={open}
                aria-keyshortcuts={
                    shortcut && shortcutAriaKeys(shortcut, platform)
                }
                disabled={disabled ?? false}
                onMouseDown={(event) => {
                    // Safari gives a pressed button no focus. The field would
                    // lose it and close, and the click would open it again.
                    if (open) event.preventDefault();
                }}
                onClick={(event) => {
                    if (open && value === "") {
                        event.currentTarget.focus();
                        close();
                    } else show();
                }}
            >
                <Search aria-hidden="true" />
            </Button>
            {open && (
                <InputGroupInput
                    {...props}
                    type="search"
                    aria-label={ariaLabel}
                    placeholder={placeholder}
                    value={value}
                    disabled={disabled}
                    className={searchExpandPartClassName("input")}
                    onChange={(event) => {
                        onChange?.(event);
                        change(event.target.value);
                    }}
                    onFocus={(event) => {
                        onFocus?.(event);
                        setHeld(true);
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        if (
                            event.key !== "Escape" ||
                            event.defaultPrevented ||
                            isComposingKey(event.nativeEvent)
                        ) {
                            return;
                        }
                        // The key is used up, so a Dialog around it stays open.
                        event.preventDefault();
                        event.stopPropagation();
                        if (value !== "" && props.readOnly !== true) {
                            change("");

                            return;
                        }
                        box.current?.querySelector("button")?.focus();
                        close();
                    }}
                />
            )}
            {shortcut !== undefined && disabled !== true && (
                <KeyboardShortcut
                    keys={shortcut}
                    size="sm"
                    hidden={!open}
                    // A plain text field has no use for a key with Control or
                    // Command.
                    allowInFields={/\b(?:mod|ctrl|meta)\+/i.test(shortcut)}
                    onTrigger={show}
                    className={searchExpandPartClassName("shortcut")}
                />
            )}
        </InputGroup>
    );
}
