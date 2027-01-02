/**
 * The Questionnaire: a `form` that shows one `fieldset` at a time. The choices
 * are the browser's own radio buttons and checkboxes, so a form can send them.
 */

import {
    Children,
    createContext,
    isValidElement,
    useContext,
    useId,
    useImperativeHandle,
    useLayoutEffect,
    useRef,
    useState,
    type ChangeEvent,
    type ComponentPropsWithRef,
    type ReactElement,
    type ReactNode,
    type RefObject,
} from "react";
import { flushSync } from "react-dom";
import { isComposingKey, cn } from "linen-ui";
import {
    fromServer,
    isDrawn,
    Slot,
    useFormReset,
    usePointerFocus,
    useValue,
    wordsOr,
} from "linen-ui/react";
import {
    questionnaireClassName,
    questionnairePartClassName,
    questionnaireProps,
    type QuestionnaireProgressVariantType,
} from "../core/questionnaire-definition.js";
import { questionnaireItemProps } from "../core/questionnaire-item-definition.js";
import {
    Button,
    type ButtonPropsType,
} from "../../../elements/button/react/button.js";
import type {
    FocusableButtonType,
    GhostButtonType,
    OutlineButtonType,
} from "../../../elements/button/react/button-defaults.js";
import { nameFor } from "../../../elements/button/react/name-for.js";
import { Checkbox } from "../../../elements/checkbox/react/checkbox.js";
import { FieldRequired } from "../../../elements/field/react/field-required.js";
import {
    Input,
    type InputPropsType,
} from "../../../elements/input/react/input.js";
import { Progress } from "../../../elements/progress/react/progress.js";
import { Radio } from "../../../elements/radio/react/radio.js";
import {
    Textarea,
    type TextareaPropsType,
} from "../../../elements/textarea/react/textarea.js";

/** The answers, by the name of the question. */
export type QuestionnaireAnswersType = Readonly<
    Record<string, readonly string[]>
>;

/** The Props of a Questionnaire: those of a `form`, and its own. */
export type QuestionnairePropsType = ComponentPropsWithRef<"form"> & {
    /** The answers. Giving them controls them. */
    readonly answers?: QuestionnaireAnswersType | undefined;
    /** The answers that one that is not controlled starts with. */
    readonly defaultAnswers?: QuestionnaireAnswersType | undefined;
    /** Runs with the answers the user asks for. */
    readonly onAnswersChange?:
        ((answers: QuestionnaireAnswersType) => void) | undefined;
    /** The `name` of the question that shows. Giving it controls it. */
    readonly step?: string | undefined;
    /**
     * The `name` of the question that shows first. Left out, it is the first
     * one.
     */
    readonly defaultStep?: string | undefined;
    /** Runs with the `name` of the question the user goes to. */
    readonly onStepChange?: ((step: string) => void) | undefined;
    /**
     * Runs when the last question is sent, with the answers of the questions
     * that are drawn. A question with no answer, or only an empty one, is left
     * out.
     */
    readonly onComplete?:
        ((answers: QuestionnaireAnswersType) => void) | undefined;
    /**
     * Whether nothing can be answered or pressed.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
    /**
     * Whether choosing the one answer of a question with the pointer or a number
     * key goes on to the next.
     * @defaultValue `false`
     */
    readonly autoAdvance?: boolean | undefined;
    /**
     * What a screen reader hears after a move to another question.
     * @defaultValue `"Question 2 of 4"`
     */
    readonly announcement?:
        ((position: number, total: number) => string) | undefined;
};

/** The Props of a `QuestionnaireItem`: those of a `fieldset`, and its own. */
export type QuestionnaireItemPropsType = Omit<
    ComponentPropsWithRef<"fieldset">,
    "name"
> & {
    /** The name of the question, which its answer is kept and sent under. */
    readonly name: string;
    /**
     * Whether the question has to be answered. Its title then has a red star.
     * @defaultValue `false`
     */
    readonly required?: boolean | undefined;
    /**
     * Whether more than one option can be chosen.
     * @defaultValue `false`
     */
    readonly multiple?: boolean | undefined;
    /**
     * Gives what is wrong with an answer, or `undefined` when it is right. It is
     * asked only when there is an answer.
     */
    readonly validate?:
        ((answer: readonly string[]) => string | undefined) | undefined;
    /**
     * What shows when a `required` question has no answer. A screen reader hears
     * it with the question from the start, in place of the star.
     * @defaultValue `"This question needs an answer."`
     */
    readonly requiredMessage?: string | undefined;
};

/** The Props of a `QuestionnaireTitle`: those of a `legend`. */
export type QuestionnaireTitlePropsType = Omit<
    ComponentPropsWithRef<"legend">,
    "id"
>;

/** The Props of a `QuestionnaireDescription`: those of a `p`. */
export type QuestionnaireDescriptionPropsType = Omit<
    ComponentPropsWithRef<"p">,
    "id"
>;

/** The Props of a `QuestionnaireOptions`: those of a `div`. */
export type QuestionnaireOptionsPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `QuestionnaireOption`: those of a `label`, and its own. */
export type QuestionnaireOptionPropsType = ComponentPropsWithRef<"label"> & {
    /** What the answer holds when this one is chosen. */
    readonly value: string;
    /** More words under those of the option. */
    readonly description?: ReactNode;
    /**
     * Whether it cannot be chosen.
     * @defaultValue `false`
     */
    readonly disabled?: boolean | undefined;
};

/** The Props a `QuestionnaireInput` sets itself. */
type InputOwnedType =
    "label" | "name" | "value" | "defaultValue" | "required" | "type";

/** The Props of a `QuestionnaireInput`: those of an Input or of a Textarea. */
export type QuestionnaireInputPropsType =
    | (Omit<InputPropsType, InputOwnedType> & {
          /**
           * Whether the field takes several lines.
           * @defaultValue `false`
           */
          readonly multiline?: false | undefined;
      })
    | (Omit<TextareaPropsType, Exclude<InputOwnedType, "type">> & {
          /** Whether the field takes several lines. */
          readonly multiline: true;
      });

/** The Props of a `QuestionnaireProgress`: those of a `div`, and its own. */
export type QuestionnaireProgressPropsType = Omit<
    ComponentPropsWithRef<"div">,
    "children"
> & {
    /**
     * Whether it draws a dot for each question or a bar.
     * @defaultValue `"dots"`
     */
    readonly variant?: QuestionnaireProgressVariantType | undefined;
    /**
     * The words that show how far along the user is.
     * @defaultValue `"2 of 4"`
     */
    readonly format?: ((position: number, total: number) => string) | undefined;
};

/** The Props of a `QuestionnaireNavigation`: those of a `div`. */
export type QuestionnaireNavigationPropsType = ComponentPropsWithRef<"div">;

/** The Props of a `QuestionnairePrevious`: those of a Button, and its words. */
export type QuestionnairePreviousPropsType = Omit<
    ButtonPropsType,
    "type" | "asChild" | "label" | "variant" | "focusableWhenDisabled"
> &
    OutlineButtonType &
    FocusableButtonType & {
        /**
         * The words.
         * @defaultValue `"Previous"`
         */
        readonly label?: string | undefined;
    };

/** The Props of a `QuestionnaireSkip`: those of a Button, and its words. */
export type QuestionnaireSkipPropsType = Omit<
    ButtonPropsType,
    "type" | "asChild" | "label" | "variant"
> &
    GhostButtonType & {
        /**
         * The words.
         * @defaultValue `"Skip"`
         */
        readonly label?: string | undefined;
    };

/** The Props of a `QuestionnaireNext`: those of a Button, and its words. */
export type QuestionnaireNextPropsType = Omit<
    ButtonPropsType,
    "type" | "asChild" | "label" | "children"
> & {
    /**
     * The words on every question but the last.
     * @defaultValue `"Next"`
     */
    readonly label?: string | undefined;
    /**
     * The words on the last question.
     * @defaultValue `"Submit"`
     */
    readonly submitLabel?: string | undefined;
};

/** What a question tells the Questionnaire about itself. */
type QuestionType = {
    /** The name of the question. */
    readonly name: string;
    /** Its `fieldset`. */
    readonly node: HTMLFieldSetElement;
    /** Whether it has to be answered. */
    readonly required: boolean;
    /** How its answer is checked, as it was last drawn. */
    readonly rule: RefObject<{
        /** The words for a missing answer. */
        readonly requiredMessage: string;
        /** The check of the app. */
        readonly validate: QuestionnaireItemPropsType["validate"];
    }>;
};

/** What a Questionnaire shares with its Parts. */
type QuestionnaireSharedType = {
    /** The questions that are drawn, in the order of the page. */
    readonly questions: readonly QuestionType[];
    /** The name of the question that shows. */
    readonly current: string | undefined;
    /** The place of the question that shows, from 0. */
    readonly index: number;
    /** Which way the last move went. */
    readonly direction: "next" | "previous" | undefined;
    /** What is wrong, and with which question. */
    readonly error:
        { readonly name: string; readonly message: string } | undefined;
    /** The answers. */
    readonly answers: QuestionnaireAnswersType;
    /** Whether nothing can be answered or pressed. */
    readonly disabled: boolean;
    /** Whether a choice goes on by itself. */
    readonly autoAdvance: boolean;
    /** Adds a question, and gives what takes it away. */
    readonly register: (question: QuestionType) => () => void;
    /** Asks for another answer to a question. */
    readonly answer: (name: string, next: readonly string[]) => void;
    /**
     * Goes on from the question that shows, when its answer is right, and tells
     * whether there is one after it.
     */
    readonly advance: (answers: QuestionnaireAnswersType) => boolean;
    /** Goes to the question before. */
    readonly back: () => void;
    /** Leaves out the repeats of the number key that chose an option. */
    readonly ignoreRepeats: () => void;
};

/** What a question shares with what is in it. */
type QuestionnaireItemSharedType = {
    /** The name of the question. */
    readonly name: string;
    /** Whether it has to be answered. */
    readonly required: boolean;
    /** Whether more than one option can be chosen. */
    readonly multiple: boolean;
    /** The id of the title. */
    readonly titleId: string;
    /** The id of the description. */
    readonly descriptionId: string;
    /** Whether the answer is wrong. */
    readonly invalid: boolean;
    /** The values of the options that are drawn. */
    readonly values: readonly string[];
    /** Those of them that cannot be chosen, which a browser does not send. */
    readonly disabledValues: readonly string[];
    /** Whether the last thing the user did was a pointer or a number key. */
    readonly pointed: RefObject<boolean>;
    /** Adds the value of an option, and gives what takes it away. */
    readonly addValue: (value: string, disabled: boolean) => () => void;
    /** Tells whether a description is drawn. */
    readonly setDescribed: (drawn: boolean) => void;
};

/** The name of the field for an answer that is not one of the options. */
const otherLabel = "Other";

const QuestionnaireContext = createContext<QuestionnaireSharedType | null>(
    null,
);
const QuestionnaireItemContext =
    createContext<QuestionnaireItemSharedType | null>(null);

/**
 * Gives what the Questionnaire around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `Questionnaire`.
 */
function useQuestionnaire(part: string): QuestionnaireSharedType {
    const shared = useContext(QuestionnaireContext);
    if (shared === null) {
        throw new Error(`${part} must be inside a Questionnaire.`);
    }

    return shared;
}

/**
 * Gives what the question around a Part shares.
 *
 * @throws {Error} When `part` is not inside a `QuestionnaireItem`.
 */
function useQuestionnaireItem(part: string): QuestionnaireItemSharedType {
    const shared = useContext(QuestionnaireItemContext);
    if (shared === null) {
        throw new Error(`${part} must be inside a QuestionnaireItem.`);
    }

    return shared;
}

/** Tells whether an answer has no words in it, which is the same as no answer. */
function isBlank(answer: readonly string[]): boolean {
    return answer.every((value) => value.trim() === "");
}

/** Gives the questions in the order of the page, or the same list when it is. */
function inPageOrder(
    questions: readonly QuestionType[],
): readonly QuestionType[] {
    const sorted = [...questions].sort((one, other) =>
        one.node.compareDocumentPosition(other.node) &
        Node.DOCUMENT_POSITION_FOLLOWING
            ? -1
            : 1,
    );

    return sorted.some((question, place) => question !== questions[place])
        ? sorted
        : questions;
}

/** Gives what is wrong with the answer of a question, if anything. */
function problemOf(
    question: QuestionType,
    answers: QuestionnaireAnswersType,
): string | undefined {
    const answer = answers[question.name] ?? [];
    const { requiredMessage, validate } = question.rule.current;
    if (isBlank(answer)) {
        return question.required ? requiredMessage : undefined;
    }

    return validate?.(answer);
}

/**
 * Puts focus on a control of a question: the one that is chosen, if asked, or else
 * the first field, or a button such as that of a Select. A question with no control
 * gives it to the Next button, or it would stay on a field that is hidden.
 */
function focusControl(node: HTMLElement, chosen: boolean): void {
    const control =
        (chosen
            ? node.querySelector<HTMLElement>("input:checked:enabled")
            : null) ??
        node.querySelector<HTMLElement>("input:enabled:not([type=hidden]), textarea:enabled") ??
        node.querySelector<HTMLElement>("button:enabled") ??
        node
            .closest("form")
            ?.querySelector<HTMLElement>("[data-slot=questionnaire-next]");
    control?.focus();
}

/** Says `Question 2 of 4`. */
function positionWords(position: number, total: number): string {
    return `Question ${String(position)} of ${String(total)}`;
}

/** Says `2 of 4`. */
function countWords(position: number, total: number): string {
    return `${String(position)} of ${String(total)}`;
}

/**
 * Renders a short series of questions, one at a time, as a `form`.
 *
 * Each `QuestionnaireItem` is one question, in the order of the page. One that
 * is not drawn is not counted and its answer is not given to `onComplete`.
 * Enter goes on, and in a field of several lines Ctrl or Command with Enter.
 * The keys 1 to 9 choose an option. Each of these keys acts once while it is
 * held down. Going on checks the answer, and sending the last question checks
 * every one and shows the first that is wrong.
 *
 * With an `action`, the browser sends the form after `onComplete`.
 *
 * @example
 * <Questionnaire onComplete={(answers) => save(answers)}>
 *     <QuestionnaireProgress />
 *     <QuestionnaireItem name="plan" required>
 *         <QuestionnaireTitle>Which plan?</QuestionnaireTitle>
 *         <QuestionnaireOptions>
 *             <QuestionnaireOption value="free">Free</QuestionnaireOption>
 *             <QuestionnaireOption value="pro">Pro</QuestionnaireOption>
 *         </QuestionnaireOptions>
 *     </QuestionnaireItem>
 *     <QuestionnaireNavigation>
 *         <QuestionnairePrevious />
 *         <QuestionnaireNext />
 *     </QuestionnaireNavigation>
 * </Questionnaire>
 * @see {@link QuestionnaireItem}
 */
export function Questionnaire({
    answers: answersProp,
    defaultAnswers = {},
    onAnswersChange,
    step: stepProp,
    defaultStep,
    onStepChange,
    onComplete,
    disabled = questionnaireProps.disabled.default,
    autoAdvance = questionnaireProps.autoAdvance.default,
    announcement = positionWords,
    action,
    onSubmit,
    onKeyDown,
    onKeyDownCapture,
    className,
    children,
    ...props
}: QuestionnairePropsType): ReactElement {
    usePointerFocus();
    const [answers, setAnswers] = useValue({
        value: answersProp,
        defaultValue: defaultAnswers,
        onChange: onAnswersChange,
    });
    const [step, setStep] = useValue<string | undefined>({
        value: stepProp,
        defaultValue: defaultStep,
        onChange: onStepChange as (next: string | undefined) => void,
    });
    const [questions, setQuestions] = useState<readonly QuestionType[]>([]);
    const [direction, setDirection] =
        useState<QuestionnaireSharedType["direction"]>();
    // With the answer it is about, which a control of the app can change too.
    const [failure, setFailure] = useState<{
        readonly name: string;
        readonly message: string;
        readonly answer: string;
    }>();
    const error =
        failure !== undefined &&
        failure.answer === String(answers[failure.name] ?? "")
            ? failure
            : undefined;
    const resets = useFormReset(() => {
        setFailure(undefined);
        if (answersProp === undefined) setAnswers(defaultAnswers);
        const start = defaultStep ?? questions[0]?.name;
        if (stepProp === undefined && start !== undefined) setStep(start);
    });
    const [sort] = useState(() => () => {
        setQuestions(inPageOrder);
    });
    const form = useRef<HTMLElement>(null);
    // The app can move a question, which then does not say again who it is.
    useLayoutEffect(() => {
        const changes = new MutationObserver(sort);
        changes.observe(form.current as HTMLElement, {
            subtree: true,
            childList: true,
        });

        return () => {
            changes.disconnect();
        };
    }, [sort]);
    // The question that a move of the user is on its way to.
    const moving = useRef<{ name: string; chosen: boolean }>(undefined);

    // Whether the key that is down chose an option.
    const chose = useRef(false);

    // Before the questions have said who they are, as in the server HTML.
    // A QuestionnaireItemModule has a title, which a field with a name has not.
    const first = Children.toArray(children).find(
        (child): child is ReactElement<{ readonly name: string }> =>
            isValidElement<{ readonly name?: unknown }>(child) &&
            typeof child.props.name === "string" &&
            (fromServer(child.type) === QuestionnaireItem ||
                "title" in child.props) &&
            typeof child.type !== "string",
    )?.props.name;
    const current =
        questions.length === 0
            ? (step ?? first)
            : (
                  questions.find((question) => question.name === step) ??
                  questions[0]
              )?.name;
    const index = questions.findIndex((question) => question.name === current);

    useLayoutEffect(() => {
        const target = moving.current;
        if (target === undefined || target.name !== current) return;

        moving.current = undefined;
        const question = questions[index] as QuestionType;
        focusControl(question.node, target.chosen);
    });

    /** Shows the question at `place`. */
    function go(place: number, chosen: boolean): void {
        const { name } = questions[place] as QuestionType;
        setDirection(place > index ? "next" : "previous");
        moving.current = { name, chosen };
        setStep(name);
    }

    /** Shows what is wrong with a question and puts focus on it. */
    function fail(place: number, message: string, answer: string): void {
        const question = questions[place] as QuestionType;
        setFailure({ name: question.name, message, answer });
        if (place === index) focusControl(question.node, false);
        else go(place, false);
    }

    /** Goes on, and tells whether the whole was completed. */
    function forward(next: QuestionnaireAnswersType): boolean {
        const last = index === questions.length - 1;
        for (const [place, question] of questions.entries()) {
            if (!last && place !== index) continue;

            const message = problemOf(question, next);
            if (message !== undefined) {
                fail(place, message, String(next[question.name] ?? ""));

                return false;
            }
        }
        setFailure(undefined);
        if (!last) {
            go(index + 1, true);

            return false;
        }
        onComplete?.(
            Object.fromEntries(
                questions.flatMap(({ name }) => {
                    const answer = next[name] ?? [];

                    return isBlank(answer) ? [] : [[name, answer]];
                }),
            ),
        );

        return true;
    }

    /** Goes on, unless this is the last question, and tells whether it is not. */
    function advance(next: QuestionnaireAnswersType): boolean {
        if (index === questions.length - 1) return false;

        forward(next);

        return true;
    }

    // An answer can add or take away the question after it. So what goes on right
    // after one runs the function of the render that the answer brought.
    const latest = useRef(advance);
    useLayoutEffect(() => {
        latest.current = advance;
    });

    const [register] = useState(() => (question: QuestionType) => {
        setQuestions((all) => inPageOrder([...all, question]));

        return () => {
            setQuestions((all) => all.filter((item) => item !== question));
        };
    });

    return (
        <Slot ref={resets}>
            <Slot ref={form}>
                <form
                    data-slot="questionnaire"
                    noValidate
                    {...props}
                    action={action}
                    className={cn(questionnaireClassName(), className)}
                    onKeyDownCapture={(event) => {
                        onKeyDownCapture?.(event);
                        // Focus can be in the next question by now, where a field
                        // or a Select would take the key as typed in it.
                        if (!event.repeat) chose.current = false;
                        else if (chose.current) event.preventDefault();
                    }}
                    onKeyDown={(event) => {
                        onKeyDown?.(event);
                        // The browser presses a button again while Enter is held,
                        // which can be one of the question it has just gone to.
                        if (
                            event.key === "Enter" &&
                            event.repeat &&
                            (event.target as Element).matches("button")
                        ) {
                            event.preventDefault();
                        }
                    }}
                    onSubmit={(event) => {
                        onSubmit?.(event);
                        if (event.defaultPrevented) return;

                        if (!forward(answers) || action === undefined) {
                            event.preventDefault();
                        }
                    }}
                >
                    <QuestionnaireContext
                        value={{
                            questions,
                            current,
                            index,
                            direction,
                            error,
                            answers,
                            disabled,
                            autoAdvance,
                            register,
                            answer: (name, next) => {
                                if (error?.name === name) setFailure(undefined);
                                setAnswers({ ...answers, [name]: next });
                            },
                            advance: (next) => latest.current(next),
                            back: () => {
                                setFailure(undefined);
                                go(index - 1, true);
                            },
                            ignoreRepeats: () => {
                                chose.current = true;
                            },
                        }}
                    >
                        {children}
                    </QuestionnaireContext>
                    <span role="status" className="sr-only">
                        {direction !== undefined &&
                            announcement(index + 1, questions.length)}
                    </span>
                </form>
            </Slot>
        </Slot>
    );
}

/**
 * Renders one question, as a `fieldset`. Only the one that shows is seen, and
 * the others stay drawn, so their answers are kept and sent.
 *
 * @throws {Error} When it is not inside a `Questionnaire`.
 * @example
 * <QuestionnaireItem name="notes">
 *     <QuestionnaireTitle>Anything else?</QuestionnaireTitle>
 *     <QuestionnaireInput multiline />
 * </QuestionnaireItem>
 * @see {@link Questionnaire}
 */
export function QuestionnaireItem({
    name,
    required = false,
    multiple = false,
    validate,
    requiredMessage = questionnaireItemProps.requiredMessage.default,
    disabled = false,
    className,
    children,
    ref,
    onKeyDown,
    onPointerDown,
    ...props
}: QuestionnaireItemPropsType): ReactElement {
    const root = useQuestionnaire("QuestionnaireItem");
    const id = useId();
    const node = useRef<HTMLFieldSetElement>(null);
    useImperativeHandle(
        ref ?? null,
        () => node.current as HTMLFieldSetElement,
        [],
    );
    const rule = useRef({ requiredMessage, validate });
    useLayoutEffect(() => {
        rule.current = { requiredMessage, validate };
    });
    const { register } = root;
    useLayoutEffect(
        () =>
            register({
                name,
                required,
                rule,
                node: node.current as HTMLFieldSetElement,
            }),
        [register, name, required],
    );
    const pointed = useRef(false);
    const [described, setDescribed] = useState(false);
    const [options, setOptions] = useState<
        readonly { readonly value: string; readonly disabled: boolean }[]
    >([]);
    const [addValue] = useState(() => (value: string, disabled: boolean) => {
        const option = { value, disabled };
        setOptions((all) => [...all, option]);

        return () => {
            setOptions((all) => all.filter((other) => other !== option));
        };
    });
    const shown = root.current === name;
    const message = root.error?.name === name ? root.error.message : undefined;
    // The error says it too, so one of the two is there at a time.
    const saysRequired = required && message === undefined;
    const describedBy = [
        described && `${id}-description`,
        saysRequired && `${id}-required`,
        message !== undefined && `${id}-error`,
    ]
        .filter(Boolean)
        .join(" ");

    return (
        <fieldset
            data-slot="questionnaire-item"
            aria-describedby={describedBy || undefined}
            {...props}
            ref={node}
            disabled={disabled || root.disabled}
            hidden={!shown}
            data-direction={shown ? root.direction : undefined}
            className={cn(questionnairePartClassName("item"), className)}
            onPointerDown={(event) => {
                onPointerDown?.(event);
                pointed.current = true;
            }}
            onKeyDown={(event) => {
                onKeyDown?.(event);
                pointed.current = false;
                const { key, target, ctrlKey, metaKey, altKey } = event;
                if (
                    event.defaultPrevented ||
                    isComposingKey(event.nativeEvent)
                ) {
                    return;
                }
                const lines = target instanceof HTMLTextAreaElement;
                const field = target instanceof HTMLInputElement;
                if (
                    key === "Enter" &&
                    (field || (lines && (ctrlKey || metaKey)))
                ) {
                    event.preventDefault();
                    // One long press would answer and send the questions after it.
                    if (event.repeat) return;

                    // A control can take what is typed in it on this same key,
                    // so its answer is drawn before the form reads it.
                    flushSync(() => undefined);
                    target.form?.requestSubmit();

                    return;
                }
                const typing =
                    lines ||
                    (field &&
                        target.type !== "radio" &&
                        target.type !== "checkbox");
                if (typing || ctrlKey || metaKey || altKey) return;
                if (!/^[1-9]$/.test(key)) return;

                const choice =
                    event.currentTarget.querySelectorAll<HTMLElement>("input[type=radio], input[type=checkbox]")[
                        Number(key) - 1
                    ];
                if (choice === undefined || event.repeat) return;

                event.preventDefault();
                root.ignoreRepeats();
                pointed.current = true;
                choice.focus();
                choice.click();
            }}
        >
            <QuestionnaireItemContext
                value={{
                    name,
                    required,
                    multiple,
                    titleId: `${id}-title`,
                    descriptionId: `${id}-description`,
                    invalid: message !== undefined,
                    values: options.map(({ value }) => value),
                    disabledValues: options
                        .filter(({ disabled }) => disabled)
                        .map(({ value }) => value),
                    pointed,
                    addValue,
                    setDescribed,
                }}
            >
                {children}
            </QuestionnaireItemContext>
            {saysRequired && (
                <span id={`${id}-required`} hidden>
                    {requiredMessage}
                </span>
            )}
            {message !== undefined && (
                <p
                    data-slot="questionnaire-error"
                    role="alert"
                    id={`${id}-error`}
                    className={questionnairePartClassName("error")}
                >
                    {message}
                </p>
            )}
        </fieldset>
    );
}

/**
 * Renders what is asked, as the `legend` that names its question, with a red
 * star when the question is `required`.
 *
 * @throws {Error} When it is not inside a `QuestionnaireItem`.
 * @example
 * <QuestionnaireTitle>Which plan?</QuestionnaireTitle>
 */
export function QuestionnaireTitle({
    className,
    children,
    ...props
}: QuestionnaireTitlePropsType): ReactElement {
    const { titleId, required } = useQuestionnaireItem("QuestionnaireTitle");

    return (
        <legend
            data-slot="questionnaire-title"
            {...props}
            id={titleId}
            className={cn(questionnairePartClassName("title"), className)}
        >
            {children}
            {required && <FieldRequired />}
        </legend>
    );
}

/**
 * Renders more about what is asked, which a screen reader reads with it.
 *
 * @throws {Error} When it is not inside a `QuestionnaireItem`.
 * @example
 * <QuestionnaireDescription>Choose all that apply.</QuestionnaireDescription>
 */
export function QuestionnaireDescription({
    className,
    ...props
}: QuestionnaireDescriptionPropsType): ReactElement {
    const { descriptionId, setDescribed } = useQuestionnaireItem("QuestionnaireDescription");
    useLayoutEffect(() => {
        setDescribed(true);

        return () => {
            setDescribed(false);
        };
    }, [setDescribed]);

    return (
        <p
            {...props}
            // Last, because a class looks for it.
            data-slot="questionnaire-description"
            id={descriptionId}
            className={cn(questionnairePartClassName("description"), className)}
        />
    );
}

/**
 * Holds the options of a question below each other.
 *
 * @example
 * <QuestionnaireOptions>
 *     <QuestionnaireOption value="yes">Yes</QuestionnaireOption>
 *     <QuestionnaireInput />
 * </QuestionnaireOptions>
 */
export function QuestionnaireOptions({
    className,
    ...props
}: QuestionnaireOptionsPropsType): ReactElement {
    return (
        <div
            data-slot="questionnaire-options"
            {...props}
            className={cn(questionnairePartClassName("options"), className)}
        />
    );
}

/**
 * Renders one option: a row with its number and a radio button, or a checkbox
 * in a question that is `multiple`.
 *
 * @throws {Error} When it is not inside a `QuestionnaireItem`.
 * @example
 * <QuestionnaireOption value="pro" description="For teams">
 *     Pro
 * </QuestionnaireOption>
 */
export function QuestionnaireOption({
    value,
    description,
    disabled = false,
    className,
    children,
    ...props
}: QuestionnaireOptionPropsType): ReactElement {
    const root = useQuestionnaire("QuestionnaireOption");
    const item = useQuestionnaireItem("QuestionnaireOption");
    const id = useId();
    const { addValue } = item;
    useLayoutEffect(
        () => addValue(value, disabled),
        [addValue, value, disabled],
    );
    const answer = root.answers[item.name] ?? [];
    const choice = {
        name: item.name,
        value,
        disabled,
        checked: answer.includes(value),
        "aria-labelledby": `${id}-words`,
        "aria-describedby": isDrawn(description) ? `${id}-hint` : undefined,
    };

    /** Takes a press on the radio button or the checkbox. */
    function choose(event: ChangeEvent<HTMLInputElement>): void {
        if (item.multiple) {
            root.answer(
                item.name,
                event.target.checked
                    ? [...answer, value]
                    : answer.filter((other) => other !== value),
            );

            return;
        }
        if (!root.autoAdvance || !item.pointed.current) {
            root.answer(item.name, [value]);

            return;
        }
        flushSync(() => {
            root.answer(item.name, [value]);
        });
        root.advance({ ...root.answers, [item.name]: [value] });
    }

    return (
        <label
            data-slot="questionnaire-option"
            {...props}
            className={cn(questionnairePartClassName("option"), className)}
        >
            <span
                data-slot="questionnaire-number"
                className={questionnairePartClassName("number")}
                aria-hidden="true"
            />
            <span className={questionnairePartClassName("words")}>
                <span id={`${id}-words`}>{children}</span>
                {isDrawn(description) && (
                    <span
                        id={`${id}-hint`}
                        className={questionnairePartClassName("hint")}
                    >
                        {description}
                    </span>
                )}
            </span>
            {item.multiple ? (
                <Checkbox
                    {...choice}
                    onChange={choose}
                    onKeyDown={(event) => {
                        // Here Enter goes on, and does not turn it on or off.
                        if (event.key !== "Enter") return;

                        event.preventDefault();
                        if (!event.repeat) {
                            event.currentTarget.form?.requestSubmit();
                        }
                    }}
                />
            ) : (
                <Radio {...choice} onChange={choose} />
            )}
        </label>
    );
}

/**
 * Renders a field for an answer in words. In a question with options it is the
 * other answer; on its own it is the whole answer, named by the title. The words
 * of an option typed in it are that option, and are given once.
 *
 * @throws {Error} When it is not inside a `QuestionnaireItem`.
 * @example
 * <QuestionnaireInput multiline rows={4} />
 */
export function QuestionnaireInput(
    props: QuestionnaireInputPropsType,
): ReactElement {
    const root = useQuestionnaire("QuestionnaireInput");
    const item = useQuestionnaireItem("QuestionnaireInput");
    const [draft, setDraft] = useState("");
    // Words of the field that a chosen option had put in the answer before.
    const [shared, setShared] = useState<string>();
    const answer = root.answers[item.name] ?? [];
    const other = item.values.length > 0;
    const text = answer.includes(draft)
        ? draft
        : ([...answer]
              .reverse()
              .find((value) => !item.values.includes(value)) ?? "");

    /** Puts the words of the field in the answer. */
    function write(next: string): void {
        setDraft(next);
        const kept = item.multiple ? [...answer] : [];
        const place = kept.lastIndexOf(text);
        if (place !== -1 && text !== shared) kept.splice(place, 1);
        const isThere = kept.includes(next);
        setShared(isThere ? next : undefined);
        root.answer(item.name, next === "" || isThere ? kept : [...kept, next]);
    }

    // An option with the same words is checked, and is sent itself.
    const isSent =
        item.values.includes(text) && !item.disabledValues.includes(text);

    const wiring = {
        "data-slot": "questionnaire-input",
        name: text === "" || isSent ? undefined : item.name,
        value: text,
        state: item.invalid ? ("danger" as const) : undefined,
        "aria-label": other ? otherLabel : undefined,
        "aria-labelledby":
            other || props["aria-label"] !== undefined
                ? undefined
                : item.titleId,
        placeholder: other ? `${otherLabel}…` : undefined,
    };

    const className = cn(questionnairePartClassName("border"), props.className);

    if (props.multiline) {
        const { multiline: _multiline, onChange, ...rest } = props;

        return (
            <Textarea
                {...wiring}
                {...rest}
                className={className}
                onChange={(event) => {
                    onChange?.(event);
                    write(event.target.value);
                }}
            />
        );
    }
    const { multiline: _multiline, onChange, ...rest } = props;

    return (
        <Input
            {...wiring}
            {...rest}
            className={className}
            onChange={(event) => {
                onChange?.(event);
                write(event.target.value);
            }}
        />
    );
}

/**
 * Renders how far along the user is: words such as `2 of 4`, with a dot for
 * each question or a bar.
 *
 * @throws {Error} When it is not inside a `Questionnaire`.
 * @example
 * <QuestionnaireProgress variant="bar" />
 */
export function QuestionnaireProgress({
    variant = questionnaireProps.variant.default,
    format = countWords,
    className,
    ...props
}: QuestionnaireProgressPropsType): ReactElement {
    const { questions, index } = useQuestionnaire("QuestionnaireProgress");
    const words = format(index + 1, questions.length);

    return (
        <div
            data-slot="questionnaire-progress"
            {...props}
            className={cn(questionnairePartClassName("progress"), className)}
        >
            {questions.length > 0 && (
                <>
                    <span>{words}</span>
                    {variant === "bar" ? (
                        <Progress
                            value={index + 1}
                            max={questions.length}
                            size="sm"
                            aria-valuetext={words}
                        />
                    ) : (
                        <span
                            className={questionnairePartClassName("dots")}
                            aria-hidden="true"
                        >
                            {questions.map((question, place) => (
                                <span
                                    key={question.name}
                                    data-slot="questionnaire-dot"
                                    data-current={place === index || undefined}
                                    className={questionnairePartClassName("dot")}
                                />
                            ))}
                        </span>
                    )}
                </>
            )}
        </div>
    );
}

/**
 * Holds the buttons that move between the questions.
 *
 * @example
 * <QuestionnaireNavigation>
 *     <QuestionnairePrevious />
 *     <QuestionnaireSkip />
 *     <QuestionnaireNext />
 * </QuestionnaireNavigation>
 */
export function QuestionnaireNavigation({
    className,
    ...props
}: QuestionnaireNavigationPropsType): ReactElement {
    return (
        <div
            data-slot="questionnaire-navigation"
            {...props}
            className={cn(questionnairePartClassName("navigation"), className)}
        />
    );
}

/**
 * Renders the Button that goes to the question before. It cannot be pressed on
 * the first one. An icon alone as its children is named by `label`.
 *
 * @throws {Error} When it is not inside a `Questionnaire`.
 * @example
 * <QuestionnairePrevious label="Back" />
 */
export function QuestionnairePrevious({
    label: given,
    variant = "outline",
    disabled = false,
    className,
    onClick,
    ...props
}: QuestionnairePreviousPropsType): ReactElement {
    const root = useQuestionnaire("QuestionnairePrevious");
    const label = wordsOr(given, "Previous");

    return (
        <Button
            data-slot="questionnaire-previous"
            variant={variant}
            focusableWhenDisabled
            {...props}
            className={cn(
                variant === "outline" && questionnairePartClassName("border"),
                className,
            )}
            label={label}
            aria-label={
                props["aria-label"] ?? nameFor(props.children ?? label, label)
            }
            disabled={disabled || root.disabled || root.index <= 0}
            onClick={(event) => {
                void onClick?.(event);
                root.back();
            }}
        />
    );
}

/**
 * Renders the Button that goes on without an answer, and takes away the one
 * there is. A `required` question has none. An icon alone as its children is named
 * by `label`.
 *
 * @throws {Error} When it is not inside a `Questionnaire`.
 * @example
 * <QuestionnaireSkip label="Not now" />
 */
export function QuestionnaireSkip({
    label: given,
    disabled = false,
    onClick,
    ...props
}: QuestionnaireSkipPropsType): ReactElement | null {
    const root = useQuestionnaire("QuestionnaireSkip");
    const label = wordsOr(given, "Skip");
    const question = root.questions[root.index];
    if (question === undefined || question.required) return null;

    return (
        <Button
            data-slot="questionnaire-skip"
            variant="ghost"
            {...props}
            label={label}
            aria-label={
                props["aria-label"] ?? nameFor(props.children ?? label, label)
            }
            disabled={disabled || root.disabled}
            onClick={(event) => {
                void onClick?.(event);
                const { form } = event.currentTarget;
                // The form is sent as it is drawn, so without the answer.
                flushSync(() => {
                    root.answer(question.name, []);
                });
                if (!root.advance({ ...root.answers, [question.name]: [] })) {
                    form?.requestSubmit();
                }
            }}
        />
    );
}

/**
 * Renders the Button that goes on, which sends the last question.
 *
 * @throws {Error} When it is not inside a `Questionnaire`.
 * @example
 * <QuestionnaireNext submitLabel="Send" />
 */
export function QuestionnaireNext({
    label,
    submitLabel,
    disabled = false,
    className,
    ...props
}: QuestionnaireNextPropsType): ReactElement {
    const root = useQuestionnaire("QuestionnaireNext");
    const last =
        root.questions.length > 0 && root.index === root.questions.length - 1;

    return (
        <Button
            {...props}
            // Last, because the focus finds it by it.
            data-slot="questionnaire-next"
            type="submit"
            disabled={disabled || root.disabled}
            className={cn(questionnairePartClassName("next"), className)}
        >
            {last
                ? wordsOr(submitLabel, questionnaireProps.submitLabel.default)
                : wordsOr(label, "Next")}
        </Button>
    );
}
