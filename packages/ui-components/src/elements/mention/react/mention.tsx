/**
 * The styled Mention: a list of options at the caret of the text field it
 * wraps. It draws no box of its own.
 */

import {
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
    type ReactElement,
    type ReactNode,
} from "react";
import { cn, isComposingKey, searchOptions } from "linen-ui";
import { Slot, usePopup } from "linen-ui/react";
import { mentionClassName } from "../core/mention-definition.js";
import { followCaret, type CaretFieldType } from "../core/caret-position.js";
import {
    goesOn,
    mentionAt,
    type MentionWordType,
} from "../core/mention-match.js";
import { popoverClassName } from "../../popover/core/popover-definition.js";
import { optionLayerClassName } from "../../select/core/select-definition.js";
import {
    OptionList,
    useOptions,
    type OptionType,
} from "../../select/react/option-list.js";
import { Loader } from "../../loader/react/loader.js";
import { VisuallyHidden } from "../../visually-hidden/react/visually-hidden.js";

/** One option of a trigger. */
export type MentionOptionType = OptionType;

/** A character that opens a list, and what the list offers. */
export type MentionTriggerType = {
    /** The character that starts a word, such as `@`, `/` or `#`. */
    readonly character: string;
    /**
     * The options. Those whose label or keywords have the typed words are
     * offered. Options of one group follow each other.
     * @defaultValue `[]`
     */
    readonly options?: readonly MentionOptionType[] | undefined;
    /**
     * Gets the options of what is typed, such as from a server, in place of
     * `options`. It runs a short time after the typing stops. `signal` aborts
     * when more is typed or the list closes, and a late answer is dropped. A
     * rejected promise offers nothing.
     */
    readonly onSearch?:
        | ((
              query: string,
              signal: AbortSignal,
          ) => Promise<readonly MentionOptionType[]>)
        | undefined;
    /**
     * Gives the text that takes the place of the typed word.
     * @defaultValue The character, the label and a space, or nothing when there
     * is an `onSelect`.
     */
    readonly insert?: ((option: MentionOptionType) => string) | undefined;
    /**
     * Runs with the option that is taken, such as for a command. The typed word
     * is then removed, unless `insert` is given too.
     */
    readonly onSelect?: ((option: MentionOptionType) => void) | undefined;
    /**
     * What shows when no option fits.
     * @defaultValue `labels.empty`
     */
    readonly emptyText?: ReactNode;
};

/** The words a Mention writes itself. */
export type MentionLabelsType = {
    /** The name of the list. */
    readonly list: string;
    /** What shows when no option fits. */
    readonly empty: string;
    /** What a screen reader hears while options are on their way. */
    readonly loading: string;
    /** What a screen reader hears of how many options there are. */
    readonly results: (count: number) => string;
};

/** The words of a Mention, unless an app gives its own. */
const mentionLabels: MentionLabelsType = {
    list: "Suggestions",
    empty: "No results",
    loading: "Loading",
    results: (count) =>
        `${String(count)} ${count === 1 ? "result" : "results"}`,
};

/** The Props of a `Mention`. */
export type MentionPropsType = {
    /** The characters that open a list. */
    readonly triggers: readonly MentionTriggerType[];
    /** Other words for those the Mention writes itself. */
    readonly labels?: Partial<MentionLabelsType> | undefined;
    /**
     * One text field: a `Textarea`, `Input`, `InputGroupTextarea`,
     * `InputGroupInput`, `PromptInputText`, or the browser's own.
     */
    readonly children?: ReactNode;
};

/** How long the typing rests before `onSearch` runs, in milliseconds. */
const rest = 150;

/** The options that came for a word. */
type AnswerType = MentionWordType & {
    /** The options. */
    readonly options: readonly MentionOptionType[];
};

/** Gives the options `onSearch` answered for the word, while it is offered. */
function useAsked(
    onSearch: MentionTriggerType["onSearch"],
    word: MentionWordType | undefined,
): {
    readonly options: readonly MentionOptionType[];
    readonly loading: boolean;
} {
    const [answer, setAnswer] = useState<AnswerType>();
    // A new function on each render does not ask again.
    const latest = useRef(onSearch);
    useLayoutEffect(() => {
        latest.current = onSearch;
    });
    const searches = onSearch !== undefined;
    const character = word?.character;
    const start = word?.start;
    const query = word?.query;
    // The words of a sentence after a mention are not asked for one by one: once
    // a query with a space has no option, a longer one has none either.
    const isSentence =
        query !== undefined &&
        answer !== undefined &&
        answer.character === character &&
        answer.start === start &&
        answer.query.includes(" ") &&
        query.startsWith(answer.query) &&
        goesOn(answer.options, answer.query).length === 0;

    useEffect(() => {
        if (
            !searches ||
            isSentence ||
            character === undefined ||
            start === undefined ||
            query === undefined
        ) {
            return undefined;
        }
        const controller = new AbortController();
        /** Keeps the options, unless more was typed since. */
        const answered = (options: readonly MentionOptionType[]): void => {
            if (controller.signal.aborted) return;

            setAnswer({ character, start, query, options });
        };
        const timer = setTimeout(() => {
            latest.current?.(query, controller.signal).then(answered, () => {
                answered([]);
            });
        }, rest);

        return () => {
            clearTimeout(timer);
            controller.abort();
        };
    }, [searches, isSentence, character, start, query]);

    // The options of the same word stay while the next ones are on their way.
    const kept =
        answer?.character === character && answer?.start === start
            ? answer
            : undefined;

    return {
        options: kept?.options ?? [],
        loading: searches && kept?.query !== query,
    };
}

/** Puts `text` in place of a part of a field, so that the user can undo it. */
function replaceText(
    field: CaretFieldType,
    start: number,
    end: number,
    text: string,
): void {
    field.focus({ preventScroll: true });
    field.setSelectionRange(start, end);
    // The one way to write in a field that keeps its undo history.
    const done = field.ownerDocument.execCommand(
        text === "" ? "delete" : "insertText",
        false,
        text,
    );
    if (done) return;

    field.setRangeText(text, start, end, "end");
    field.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * Offers options while a word after a trigger character is typed in the text
 * field it wraps. The list opens at the caret, and focus stays in the field.
 *
 * The character counts at the start of the text or after white space, and the
 * query after it is up to 40 characters. After a space the list stays only while
 * the label of an option goes on from what is typed, so a name such as `Ada
 * Lovelace` can be typed, or gone back into with Backspace, and a sentence closes
 * it. The arrows move, Enter and the Tab key take an option, and Escape
 * closes the list for that word. It also closes when focus leaves the field, and
 * stays while the user is in another window. While an option is offered, Enter
 * sends no form. Taking an option writes its text in the field as typing does, so
 * undo works and the field's `onChange` runs.
 *
 * @example
 * <Mention triggers={[{ character: "@", options: people }]}>
 *     <Textarea label="Comment" />
 * </Mention>
 */
export function Mention({
    triggers,
    labels,
    children,
}: MentionPropsType): ReactElement {
    const words = { ...mentionLabels, ...labels };
    const id = useId();
    const [field, setField] = useState<HTMLElement | null>(null);
    const [word, setWord] = useState<MentionWordType>();
    const [isAsked, setOpen] = useState(false);
    /**
     * The start of the word that Escape or a choice closed the list for, and
     * what its query has to keep for the list to stay closed.
     */
    const dismissed =
        useRef<Pick<MentionWordType, "start" | "query">>(undefined);
    const trigger = triggers.find((one) => one.character === word?.character);
    const asked = useAsked(trigger?.onSearch, isAsked ? word : undefined);
    const query = word?.query ?? "";
    const found =
        trigger?.onSearch === undefined
            ? searchOptions(trigger?.options ?? [], query)
            : asked.options;
    const isSpaced = query.includes(" ");
    const options = isSpaced ? goesOn(found, query) : found;
    const open = isAsked && (!isSpaced || options.length > 0);
    const loading = open && asked.loading;
    const { active, setActive, move } = useOptions(options, true);
    const offered = open && options.length > 0;

    /** Gives the word before the caret, or none while a range is selected. */
    const wordIn = ({
        selectionStart,
        selectionEnd,
        value,
    }: CaretFieldType): MentionWordType | undefined =>
        selectionStart !== null && selectionStart === selectionEnd
            ? mentionAt(
                  value,
                  selectionStart,
                  triggers.map(({ character }) => character),
              )
            : undefined;

    /** Opens or closes the list for the word before the caret, after `typed`. */
    const read = (input: CaretFieldType, typed?: string | null): void => {
        const found = wordIn(input);
        const closed = dismissed.current;
        if (
            closed &&
            (found?.start !== closed.start ||
                !found.query.startsWith(closed.query) ||
                // The character itself was just typed, so this is a new word at
                // the same place: the app or the user took the old one away.
                (found.query === "" && found.character === typed))
        ) {
            dismissed.current = undefined;
        }
        if (found === undefined || dismissed.current !== undefined) {
            setOpen(false);
            return;
        }
        if (
            !isAsked ||
            found.character !== word?.character ||
            found.start !== word.start ||
            found.query !== word.query
        ) {
            setActive(-1);
        }
        setWord(found);
        setOpen(true);
    };

    /** Closes the list for this word, whatever is typed on. */
    const dismiss = (): void => {
        // Only an open list is dismissed, and it is open for a word.
        const { start } = word as MentionWordType;
        dismissed.current = { start, query: "" };
        setOpen(false);
    };

    /** Takes an option: writes its text and runs `onSelect`. */
    const choose = (option: MentionOptionType): void => {
        const input = field as CaretFieldType;
        // The field, or a `fieldset` around it, can be disabled while the list is
        // open.
        if (option.disabled === true || input.matches(":disabled")) return;
        // There are options only for the trigger of a word.
        const { character, insert, onSelect } = trigger as MentionTriggerType;
        const { start, query } = word as MentionWordType;

        const text =
            insert?.(option) ??
            (onSelect === undefined ? `${character}${option.label} ` : "");
        const end = start + character.length + query.length;
        // The text would open the list again. Taking some of it away does.
        dismissed.current = { start, query: text.slice(character.length) };
        setOpen(false);
        replaceText(input, start, end, text);
        onSelect?.(option);
    };

    const popup = usePopup({
        open,
        anchor: null,
        opener: field,
        // The field itself counts as outside. Its blur closes the list.
        closeOnClickOutside: false,
        onClose() {
            dismiss();
        },
    });
    const { layer } = popup;
    const start = word?.start;
    useLayoutEffect(() => {
        if (!open || layer === null || field === null || start === undefined) {
            return undefined;
        }

        return followCaret({
            field: field as CaretFieldType,
            layer,
            index: start,
        });
    }, [field, layer, loading, open, options.length, start, word?.query]);

    // The app can take the word away with no input event, as a chat that empties
    // its field once the message is sent. React writes the value of a controlled
    // field in the page too, which is what changes here.
    useLayoutEffect(() => {
        if (!isAsked || field === null || word === undefined) return undefined;

        const changes = new MutationObserver(() => {
            const { value } = field as CaretFieldType;
            if (!value.startsWith(word.character, word.start)) setOpen(false);
        });
        changes.observe(field, {
            attributeFilter: ["value"],
            childList: true,
            characterData: true,
            subtree: true,
        });

        return () => {
            changes.disconnect();
        };
    }, [field, isAsked, word]);

    const oneLine = field?.localName === "input";
    const { ref: setLayer, popover } = popup.props;

    return (
        <>
            <Slot
                ref={setField}
                aria-autocomplete="list"
                // A `textarea` cannot be a combobox, and a textbox is not
                // said to be expanded.
                role={oneLine ? "combobox" : undefined}
                aria-expanded={oneLine ? offered : undefined}
                aria-controls={offered ? id : undefined}
                aria-activedescendant={
                    offered && active !== -1
                        ? `${id}-${String(active)}`
                        : undefined
                }
                onInput={(event: {
                    currentTarget: CaretFieldType;
                    nativeEvent: InputEvent;
                }) => {
                    read(event.currentTarget, event.nativeEvent.data);
                }}
                onSelect={(event: { currentTarget: CaretFieldType }) => {
                    const input = event.currentTarget;
                    // A moved caret only changes a list that is open, or ends
                    // the wait for one when it leaves the word.
                    if (open) read(input);
                    else if (isAsked && wordIn(input)?.start !== start) {
                        setOpen(false);
                    }
                }}
                onBlur={() => {
                    // Focus also leaves when the user goes to another window.
                    if (document.hasFocus()) setOpen(false);
                }}
                onKeyDown={(event: React.KeyboardEvent<CaretFieldType>) => {
                    if (!open || event.defaultPrevented) return;
                    if (isComposingKey(event.nativeEvent)) return;

                    const { key, altKey, ctrlKey, metaKey, shiftKey } = event;
                    if (key === "Escape") {
                        event.preventDefault();
                        dismiss();
                        return;
                    }
                    if (altKey || ctrlKey || metaKey || shiftKey) return;

                    const option = options[active];
                    if (key === "Enter" || key === "Tab") {
                        if (option !== undefined) {
                            event.preventDefault();
                            choose(option);
                        } else if (loading && key === "Enter") {
                            event.preventDefault();
                        }
                    } else if (key === "ArrowDown" || key === "ArrowUp") {
                        move(event);
                    }
                }}
            >
                {children}
            </Slot>
            <VisuallyHidden role="status">
                {open && !loading ? words.results(options.length) : ""}
            </VisuallyHidden>
            {popup.mounted && (
                <div
                    data-slot="mention-content"
                    data-state={popup.props["data-state"]}
                    ref={setLayer}
                    popover={popover}
                    className={cn(
                        popoverClassName(),
                        optionLayerClassName(),
                        mentionClassName(),
                    )}
                    onMouseDown={(event) => {
                        // The press would take focus from the field.
                        event.preventDefault();
                    }}
                >
                    <OptionList
                        id={id}
                        label={words.list}
                        options={options}
                        active={active}
                        onActiveChange={setActive}
                        onChoose={choose}
                        empty={
                            loading ? (
                                <Loader label={words.loading} />
                            ) : (
                                (trigger?.emptyText ?? words.empty)
                            )
                        }
                        className="max-h-[min(18rem,var(--room,18rem))]"
                    />
                </div>
            )}
        </>
    );
}
