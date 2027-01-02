/**
 * The TagsInput: an InputGroup with the tags before its field, and a list of
 * suggestions under it when it has options.
 */

import {
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ClipboardEvent,
    type FocusEvent,
    type KeyboardEvent,
    type ReactElement,
} from "react";
import { flushSync } from "react-dom";
import { cn, isComposingKey, isRtl } from "linen-ui";
import { Slot, useFormValue } from "linen-ui/react";
import { X } from "lucide-react";
import {
    tagsInputClassName,
    tagsInputPartClassName,
    tagsInputProps,
    tagsInputRowClassName,
    tagsInputTagClassName,
} from "../core/tags-input-definition.js";
import { addTags, splitTags, type TagRefusalType } from "../core/tags.js";
import {
    AutoComplete,
    AutoCompleteContent,
    AutoCompleteInput,
    AutoCompleteItem,
} from "../../../elements/auto-complete/react/auto-complete.js";
import type { BadgeVariantType } from "../../../elements/badge/core/badge-definition.js";
import { Badge } from "../../../elements/badge/react/badge.js";
import { ControlLabel } from "../../../elements/field/react/field-labels.js";
import type {
    InputLookType,
    InputPropsType,
} from "../../../elements/input/react/input.js";
import { inputGroupFieldClassName } from "../../../elements/input-group/core/input-group-definition.js";
import {
    InputGroup,
    InputGroupInput,
} from "../../../elements/input-group/react/input-group.js";
import { VisuallyHidden } from "../../../elements/visually-hidden/react/visually-hidden.js";

/** The words a TagsInput says itself. */
export type TagsInputLabelsType = {
    /** The name of the list of tags. */
    readonly list?: string;
    /** The name of the list of suggestions. */
    readonly suggestions?: string;
    /** The name of the button that removes a tag. */
    readonly remove?: (tag: string) => string;
    /** What is said when tags are added. */
    readonly added?: (tags: string) => string;
    /** What is said when a tag is removed. */
    readonly removed?: (tag: string) => string;
    /** The error of a required field whose words are not a tag yet. */
    readonly unfinished?: string;
    /** The error for a tag that is there already. */
    readonly duplicate?: (tag: string) => string;
    /** The error for a tag over the maximum. */
    readonly maximum?: (maximum: number) => string;
    /** The error for a tag that is no option, with `onlyOptions`. */
    readonly option?: (tag: string) => string;
};

/** The words of a TagsInput in English. */
const words: Required<TagsInputLabelsType> = {
    list: "Added",
    suggestions: "Suggestions",
    remove: (tag) => `Remove ${tag}`,
    added: (tags) => `Added ${tags}`,
    removed: (tag) => `Removed ${tag}`,
    unfinished: "Add what you typed as a tag.",
    duplicate: (tag) => `${tag} is added already`,
    maximum: (maximum) => `Add no more than ${String(maximum)}`,
    option: (tag) => `${tag} is not in the list`,
};

/** The Props of a TagsInput: those of its field, and its own. */
export type TagsInputPropsType = Omit<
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
        /** The tags. Giving them controls the field. */
        readonly value?: readonly string[] | undefined;
        /**
         * The tags to start with.
         * @defaultValue `[]`
         */
        readonly defaultValue?: readonly string[] | undefined;
        /** Runs with the tags the user asks for. */
        readonly onValueChange?:
            ((value: readonly string[]) => void) | undefined;
        /**
         * Suggestions, offered under the field. Chosen ones are left out, and one
         * given twice is offered once.
         */
        readonly options?: readonly string[] | undefined;
        /**
         * Whether only an option can be a tag.
         * @defaultValue `false`
         */
        readonly onlyOptions?: boolean | undefined;
        /** The most tags there can be. */
        readonly max?: number | undefined;
        /**
         * Whether a tag can be there twice. Tags are compared without case.
         * @defaultValue `false`
         */
        readonly allowDuplicates?: boolean | undefined;
        /**
         * The keys that add what is typed. Those of one character also split
         * pasted text, which new lines and tabs split too.
         * @defaultValue `["Enter", ","]`
         */
        readonly delimiters?: readonly string[] | undefined;
        /** Gives the error of a tag, which keeps it out, or `undefined`. */
        readonly validate?: ((tag: string) => string | undefined) | undefined;
        /**
         * Whether what is typed is added when focus leaves.
         * @defaultValue `false`
         */
        readonly addOnBlur?: boolean | undefined;
        /** The look of each tag, such as one by its words. */
        readonly tagVariant?: ((tag: string) => BadgeVariantType) | undefined;
        /** The words it says itself, for another language. */
        readonly labels?: TagsInputLabelsType | undefined;
    };

/**
 * Renders a field that holds tags.
 *
 * Enter or a comma adds what is typed, and pasted text is split. In an empty
 * field Backspace goes to the last tag and a second one removes it. The arrows
 * go from the start of the field through the tags, where Delete and Backspace
 * remove one and Escape goes back. Backspace, Delete or Enter held down counts as
 * one press, so Backspace held to clear the words leaves the tags. A tag that is not taken
 * stays in the field with its error. Your `onChange` runs with what is typed and
 * `onValueChange` with the tags. The form gets one entry a tag under `name`.
 * `className` goes on the box, and `id`, `ref`, `aria-describedby` and the other
 * Props on the field.
 *
 * @example
 * <TagsInput label="Topics" name="topic" defaultValue={["Theme"]} />
 */
export function TagsInput({
    label,
    labelHidden = false,
    value: valueProp,
    defaultValue = tagsInputProps.defaultValue.default,
    onValueChange,
    options,
    onlyOptions = tagsInputProps.onlyOptions.default,
    max,
    allowDuplicates = tagsInputProps.allowDuplicates.default,
    delimiters = tagsInputProps.delimiters.default,
    validate,
    addOnBlur = tagsInputProps.addOnBlur.default,
    tagVariant,
    labels,
    variant = tagsInputProps.variant.default,
    size = tagsInputProps.size.default,
    state = tagsInputProps.state.default,
    name,
    id,
    placeholder,
    required = tagsInputProps.required.default,
    disabled = tagsInputProps.disabled.default,
    readOnly = false,
    className,
    ref,
    onChange,
    onKeyDown,
    onPaste,
    onBlur,
    "aria-describedby": describedBy,
    ...props
}: TagsInputPropsType): ReactElement {
    const said = { ...words, ...labels };
    const errorId = useId();
    const box = useRef<HTMLDivElement>(null);
    const [tags, setTags, resets] = useFormValue({
        value: valueProp,
        defaultValue,
        onChange: onValueChange,
        onReset() {
            setText("");
            setError(undefined);
        },
    });
    const [text, setText] = useState("");
    const [error, setError] = useState<string>();
    const [status, setStatus] = useState("");

    /** The field. */
    const field = (): HTMLInputElement | null | undefined =>
        box.current?.querySelector<HTMLInputElement>("input:not([type=hidden])");
    /** The remove buttons, in the order of the tags. */
    const buttons = (): HTMLButtonElement[] => [
        ...(box.current as HTMLDivElement).querySelectorAll<HTMLButtonElement>("[data-slot=tags-input-remove]"),
    ];

    // Typed words are no tag yet, so a required field with none is not filled.
    useLayoutEffect(() => {
        field()?.setCustomValidity(
            required && tags.length === 0 && text !== "" ? said.unfinished : "",
        );
    });

    /** The words of the error of a refusal. */
    const errorOf = (refusal: TagRefusalType, tag: string): string => {
        if (refusal.reason === "invalid") return refusal.message;
        if (refusal.reason === "maximum") return said.maximum(max as number);

        return said[refusal.reason](tag);
    };

    /** Adds what can be a tag. What cannot stays in the field. */
    function add(texts: readonly string[]): void {
        const result = addTags({
            tags,
            texts,
            maximum: max,
            allowDuplicates,
            validate,
            options: onlyOptions ? (options ?? []) : undefined,
        });
        // A tab splits too, where no delimiter can be typed between the tags.
        const mark = delimiters.find((delimiter) => delimiter.length === 1);
        setText(result.refused.join(mark === undefined ? "\t" : `${mark} `));
        const message =
            result.refusal &&
            errorOf(result.refusal, result.refused[0] as string);
        setError(message);
        if (result.added.length > 0) setTags(result.tags);
        setStatus(
            [
                result.added.length > 0
                    ? said.added(result.added.join(", "))
                    : "",
                message ?? "",
            ]
                .filter(Boolean)
                .join(". "),
        );
    }

    /** Removes a tag, and gives focus to the one in its place or the field. */
    function remove(index: number, byKey: boolean): void {
        const next = buttons()[index + 1];
        // Before the tag goes, so focus is never lost.
        if (byKey && next) next.focus();
        else field()?.focus();
        flushSync(() => {
            setTags(tags.filter((_, place) => place !== index));
        });
        // Of two equal tags, React takes the last button away.
        if (byKey && next?.isConnected === false) buttons()[index]?.focus();
        setError(undefined);
        setStatus(said.removed(tags[index] as string));
    }

    const fieldProps = {
        ...props,
        "data-slot": "input-group-input",
        ref,
        readOnly,
        disabled,
        required: required && tags.length === 0,
        "aria-required": required || props["aria-required"],
        "aria-describedby":
            [describedBy, error === undefined ? "" : errorId]
                .filter(Boolean)
                .join(" ") || undefined,
        "aria-label": labelHidden ? label : props["aria-label"],
        state: error === undefined ? state : ("danger" as const),
        placeholder: tags.length === 0 ? placeholder : undefined,
        className: cn(
            inputGroupFieldClassName(),
            tagsInputPartClassName("field"),
            tagsInputRowClassName(size),
        ),
        onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
            onKeyDown?.(event);
            const { key, currentTarget } = event;
            if (event.defaultPrevented || readOnly) return;
            // The Enter or comma of an input method is part of the words.
            if (isComposingKey(event.nativeEvent)) return;

            const active = currentTarget.getAttribute("aria-activedescendant");
            if (key === "Enter" && active !== null) return;

            // A Tab with nothing to add, or with words that were refused, goes on, so
            // the keys can always leave the field.
            const leaves =
                key === "Tab" &&
                (event.shiftKey || text.trim() === "" || error !== undefined);
            if (delimiters.includes(key) && !leaves) {
                if (text.trim() !== "") {
                    event.preventDefault();
                    add(splitTags(text, delimiters));
                } else if (key !== "Enter") event.preventDefault();

                return;
            }
            if (event.altKey || event.ctrlKey || event.metaKey) return;

            const back = isRtl(currentTarget) ? "ArrowRight" : "ArrowLeft";
            const atStart =
                currentTarget.selectionStart === 0 &&
                currentTarget.selectionEnd === 0;
            if (
                // A key held down to clear the words leaves the tags.
                (key === "Backspace" && text === "" && !event.repeat) ||
                (key === back && atStart)
            ) {
                const last = buttons().at(-1);
                if (last) {
                    event.preventDefault();
                    last.focus();
                }
            }
        },
        onPaste: (event: ClipboardEvent<HTMLInputElement>) => {
            onPaste?.(event);
            if (event.defaultPrevented || readOnly) return;

            const pasted = event.clipboardData.getData("text");
            const split = splitTags(pasted, delimiters);
            // A plain word is pasted as usual, to be typed on.
            if (split.length < 2 && !/[\n\r\t]/.test(pasted)) return;

            event.preventDefault();
            const { value, selectionStart, selectionEnd } = event.currentTarget;
            add(
                splitTags(
                    // A text field always has a selection.
                    value.slice(0, selectionStart as number) +
                        pasted +
                        value.slice(selectionEnd as number),
                    delimiters,
                ),
            );
        },
        onBlur: (event: FocusEvent<HTMLInputElement>) => {
            onBlur?.(event);
            if (
                addOnBlur &&
                text.trim() !== "" &&
                !box.current?.contains(event.relatedTarget)
            ) {
                add(splitTags(text, delimiters));
            }
        },
    };

    /** Keeps the words, and adds those before a delimiter of a phone keyboard. */
    function type(next: string): void {
        setError(undefined);
        const last = next.at(-1) ?? "";
        if (delimiters.includes(last)) add(splitTags(next, delimiters));
        else setText(next);
    }

    const chosen = new Set(tags.map((tag) => tag.toLowerCase()));
    const offered = options?.filter(
        (option, place) =>
            // One that is given twice is offered once.
            options.indexOf(option) === place &&
            (allowDuplicates || !chosen.has(option.toLowerCase())),
    );

    // A tag keeps its key when one before it goes, so focus stays on it.
    const keys = tags.map(
        (tag, index) =>
            `${tag}\n${String(tags.slice(0, index).filter((one) => one === tag).length)}`,
    );

    /** The box with the tags and the field, with the id its Label points at. */
    const control = (controlId: string | undefined): ReactElement => {
        const group = (
            <Slot ref={resets}>
                <InputGroup
                    ref={box}
                    data-slot="tags-input"
                    variant={variant}
                    size={size}
                    state={error === undefined ? state : "danger"}
                    className={cn(tagsInputClassName(size), className)}
                    onMouseDown={(event) => {
                        const target = event.target as Element;
                        if (target.closest("input, button")) return;

                        event.preventDefault();
                        field()?.focus();
                    }}
                >
                    {tags.length > 0 && (
                        <ul
                            data-slot="tags-input-list"
                            aria-label={said.list}
                            className={tagsInputPartClassName("list")}
                        >
                            {tags.map((tag, index) => (
                                <li
                                    key={keys[index]}
                                    data-slot="tags-input-tag"
                                    className={tagsInputPartClassName("item")}
                                >
                                    <Badge
                                        variant={
                                            tagVariant?.(tag) ?? "primary-light"
                                        }
                                        className={cn(
                                            tagsInputPartClassName("tag"),
                                            tagsInputTagClassName(size),
                                            readOnly &&
                                                tagsInputPartClassName("plain"),
                                        )}
                                    >
                                        <span
                                            className={tagsInputPartClassName("words")}
                                        >
                                            {tag}
                                        </span>
                                        {!readOnly && (
                                            <button
                                                type="button"
                                                data-slot="tags-input-remove"
                                                tabIndex={-1}
                                                disabled={disabled}
                                                aria-label={said.remove(tag)}
                                                className={tagsInputPartClassName("remove")}
                                                onClick={(event) => {
                                                    // A click of a key has no detail.
                                                    remove(
                                                        index,
                                                        event.detail === 0,
                                                    );
                                                }}
                                                onKeyDown={(event) => {
                                                    if (
                                                        event.altKey ||
                                                        event.ctrlKey ||
                                                        event.metaKey
                                                    )
                                                        return;

                                                    const {
                                                        key,
                                                        currentTarget,
                                                    } = event;
                                                    const rtl =
                                                        isRtl(currentTarget);
                                                    const all = buttons();
                                                    if (
                                                        key === "Delete" ||
                                                        key === "Backspace"
                                                    ) {
                                                        // Each tag takes a press.
                                                        if (!event.repeat) {
                                                            remove(index, true);
                                                        }
                                                    } else if (
                                                        key === "Enter" &&
                                                        event.repeat
                                                    ) {
                                                        // Or its click takes the next tag.
                                                    } else if (
                                                        key === "Escape"
                                                    ) {
                                                        field()?.focus();
                                                    } else if (
                                                        key ===
                                                        (rtl
                                                            ? "ArrowRight"
                                                            : "ArrowLeft")
                                                    ) {
                                                        all[index - 1]?.focus();
                                                    } else if (
                                                        key ===
                                                        (rtl
                                                            ? "ArrowLeft"
                                                            : "ArrowRight")
                                                    ) {
                                                        (
                                                            all[index + 1] ??
                                                            field()
                                                        )?.focus();
                                                    } else return;
                                                    event.preventDefault();
                                                    event.stopPropagation();
                                                }}
                                            >
                                                <X
                                                    aria-hidden="true"
                                                    className="size-3"
                                                />
                                            </button>
                                        )}
                                    </Badge>
                                </li>
                            ))}
                        </ul>
                    )}
                    {offered === undefined ? (
                        <InputGroupInput
                            {...fieldProps}
                            id={controlId}
                            value={text}
                            onChange={(event) => {
                                onChange?.(event);
                                type(event.target.value);
                            }}
                        />
                    ) : (
                        <AutoCompleteInput
                            {...fieldProps}
                            size={size}
                            onChange={onChange}
                            id={controlId}
                        />
                    )}
                    {name !== undefined &&
                        tags.map((tag, index) => (
                            <input
                                key={keys[index]}
                                type="hidden"
                                name={name}
                                form={props.form}
                                value={tag}
                                disabled={disabled}
                            />
                        ))}
                </InputGroup>
            </Slot>
        );

        return (
            <div data-slot="tags-input-root">
                {offered === undefined ? (
                    group
                ) : (
                    <AutoComplete
                        value={text}
                        onValueChange={type}
                        onSelect={(option) => {
                            add([option.value]);
                        }}
                    >
                        {group}
                        <AutoCompleteContent aria-label={said.suggestions}>
                            {offered.map((option) => (
                                <AutoCompleteItem key={option} value={option}>
                                    {option}
                                </AutoCompleteItem>
                            ))}
                        </AutoCompleteContent>
                    </AutoComplete>
                )}
                {error !== undefined && (
                    <p id={errorId} className={tagsInputPartClassName("error")}>
                        {error}
                    </p>
                )}
                <VisuallyHidden role="status">{status}</VisuallyHidden>
            </div>
        );
    };

    return (
        <ControlLabel
            label={labelHidden ? undefined : label}
            id={id}
            required={required}
        >
            {control}
        </ControlLabel>
    );
}
