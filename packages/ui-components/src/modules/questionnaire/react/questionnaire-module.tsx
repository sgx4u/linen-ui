/**
 * A whole Questionnaire around its questions, and one question from text alone. A
 * Questionnaire and a QuestionnaireItem Node in a Page document render through them.
 */

import type { ReactElement, ReactNode } from "react";
import { isDrawn, safeUrl } from "linen-ui/react";
import { questionnaireItemProps } from "../core/questionnaire-item-definition.js";
import type { QuestionnaireProgressVariantType } from "../core/questionnaire-definition.js";
import { questionnaireProps } from "../core/questionnaire-definition.js";
import {
    Questionnaire,
    QuestionnaireDescription,
    QuestionnaireInput,
    QuestionnaireItem,
    QuestionnaireNavigation,
    QuestionnaireNext,
    QuestionnaireOption,
    QuestionnaireOptions,
    QuestionnairePrevious,
    QuestionnaireProgress,
    QuestionnaireSkip,
    QuestionnaireTitle,
    type QuestionnaireItemPropsType,
    type QuestionnairePropsType,
} from "./questionnaire.js";

/** The words of the Parts of a `QuestionnaireModule`. */
export type QuestionnaireModuleLabelsType = {
    /**
     * On the button that goes to the question before.
     * @defaultValue `"Previous"`
     */
    readonly previous?: string | undefined;
    /**
     * On the button that goes on without an answer.
     * @defaultValue `"Skip"`
     */
    readonly skip?: string | undefined;
    /**
     * On the button that goes on, on every question but the last.
     * @defaultValue `"Next"`
     */
    readonly next?: string | undefined;
    /**
     * How far along the user is.
     * @defaultValue `(position, total) => `${position} of ${total}``
     */
    readonly progress?:
        ((position: number, total: number) => string) | undefined;
};

/** The Props of a `QuestionnaireModule`: those of a `Questionnaire`, and of its Parts. */
export type QuestionnaireModulePropsType = Omit<
    QuestionnairePropsType,
    "action" | "method"
> & {
    /** Where the browser sends the answers. A URL that can run script is left out. */
    readonly action?: string | undefined;
    /**
     * How the browser sends them: `post` or `get`.
     * @defaultValue `"post"`
     */
    readonly method?: "post" | "get" | undefined;
    /**
     * How it shows how far along the user is: `dots` or a `bar`.
     * @defaultValue `"dots"`
     */
    readonly variant?: QuestionnaireProgressVariantType | undefined;
    /**
     * The words of the button on the last question.
     * @defaultValue `"Submit"`
     */
    readonly submitLabel?: string | undefined;
    /** The other words of its Parts, for another language. */
    readonly labels?: QuestionnaireModuleLabelsType | undefined;
};

/** The Props of a `QuestionnaireItemModule`: those of a `QuestionnaireItem`, and what it asks. */
export type QuestionnaireItemModulePropsType = Omit<
    QuestionnaireItemPropsType,
    "title"
> & {
    /** The question. */
    readonly title: ReactNode;
    /** What to know before answering. */
    readonly description?: ReactNode;
    /**
     * The answers to choose from, where one given twice is one. With none it has a
     * field for words.
     */
    readonly options?: readonly string[] | undefined;
    /**
     * Whether a question with options also takes an answer in the user's own words.
     * @defaultValue `false`
     */
    readonly other?: boolean | undefined;
    /**
     * The words of the field for the user's own answer.
     * @defaultValue `"Other"`
     */
    readonly otherLabel?: string | undefined;
};

/**
 * Renders a Questionnaire with its progress over the questions and its buttons under
 * them. The children are the questions.
 *
 * @example
 * <QuestionnaireModule onComplete={(answers) => save(answers)}>
 *     <QuestionnaireItemModule
 *         name="plan"
 *         title="Which plan?"
 *         options={["Free", "Pro"]}
 *         required
 *     />
 * </QuestionnaireModule>
 * @see {@link Questionnaire} Composes the Parts by hand.
 */
export function QuestionnaireModule({
    action,
    method = questionnaireProps.method.default,
    variant,
    submitLabel,
    labels = {},
    children,
    ...props
}: QuestionnaireModulePropsType): ReactElement {
    return (
        <Questionnaire
            {...props}
            action={safeUrl(action, "action")}
            method={method}
        >
            <QuestionnaireProgress variant={variant} format={labels.progress} />
            {children}
            <QuestionnaireNavigation>
                <QuestionnairePrevious label={labels.previous} />
                <QuestionnaireSkip label={labels.skip} />
                <QuestionnaireNext
                    label={labels.next}
                    submitLabel={submitLabel}
                />
            </QuestionnaireNavigation>
        </Questionnaire>
    );
}

/**
 * Renders one question from text: a list of options, or a field for words.
 *
 * @throws {Error} When it is not inside a `Questionnaire`.
 * @example
 * <QuestionnaireItemModule name="notes" title="Anything else?" />
 * @see {@link QuestionnaireItem} Composes the Parts by hand.
 */
export function QuestionnaireItemModule({
    title,
    description,
    options = [],
    other = questionnaireItemProps.other.default,
    otherLabel = questionnaireItemProps.otherLabel.default,
    ...props
}: QuestionnaireItemModulePropsType): ReactElement {
    return (
        <QuestionnaireItem {...props}>
            <QuestionnaireTitle>{title}</QuestionnaireTitle>
            {isDrawn(description) && (
                <QuestionnaireDescription>
                    {description}
                </QuestionnaireDescription>
            )}
            {options.length === 0 ? (
                <QuestionnaireInput multiline />
            ) : (
                <QuestionnaireOptions>
                    {[...new Set(options)].map((option) => (
                        <QuestionnaireOption key={option} value={option}>
                            {option}
                        </QuestionnaireOption>
                    ))}
                    {other ? (
                        <QuestionnaireInput
                            aria-label={otherLabel}
                            placeholder={`${otherLabel}…`}
                        />
                    ) : null}
                </QuestionnaireOptions>
            )}
        </QuestionnaireItem>
    );
}
