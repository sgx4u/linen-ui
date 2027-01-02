/**
 * The Questionnaire's Definition: a form that asks one question at a time. What
 * is in it that is another Component has the classes of its own Definition.
 */

import { classNameOf, defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";

/** How the QuestionnaireProgress draws how far along the user is. */
export type QuestionnaireProgressVariantType =
    (typeof questionnaireProps.variant.values)[number];
/** A piece of a Questionnaire that has classes of its own. */
export type QuestionnairePartType = keyof typeof partClasses;

const partClasses = {
    item: "m-0 min-w-0 border-0 p-0 transition-[translate,opacity] duration-normal ease-slide [counter-reset:questionnaire] motion-reduce:transition-none data-direction:starting:opacity-0 ltr:data-[direction=next]:starting:translate-x-4 ltr:data-[direction=previous]:starting:-translate-x-4 rtl:data-[direction=next]:starting:-translate-x-4 rtl:data-[direction=previous]:starting:translate-x-4",
    title: "mb-3 p-0 text-lg leading-6 font-semibold wrap-break-word has-[+[data-slot=questionnaire-description]]:mb-0",
    description: "m-0 mb-3 text-sm text-muted-foreground",
    options: "flex flex-col gap-2",
    option: "flex w-full cursor-pointer items-center gap-2 rounded-md border px-3 py-2 text-sm transition-colors [counter-increment:questionnaire] hover:bg-muted-accent has-[>input:checked,>[data-slot=checkbox-wrapper]>input:checked]:border-primary has-[>input:checked,>[data-slot=checkbox-wrapper]>input:checked]:bg-muted-accent has-[>input:disabled,>[data-slot=checkbox-wrapper]>input:disabled]:cursor-not-allowed has-[>input:disabled,>[data-slot=checkbox-wrapper]>input:disabled]:opacity-50 motion-reduce:transition-none",
    // The border of an option, on the field and the Button beside them.
    border: "border",
    number: "flex size-5 shrink-0 items-center justify-center rounded-[calc(var(--radius-md)/2)] border text-xs text-muted-foreground before:content-[counter(questionnaire)] in-[label:nth-of-type(n+10)]:invisible",
    words: "flex min-w-0 flex-1 flex-col wrap-break-word",
    hint: "text-muted-foreground",
    error: "m-0 mt-1.5 text-sm text-danger-dark",
    progress: "flex items-center gap-2 text-xs whitespace-nowrap text-muted-foreground tabular-nums",
    dots: "flex flex-wrap gap-1.5",
    dot: "size-1.5 rounded-full bg-muted-dark data-current:bg-primary forced-colors:data-current:bg-[Highlight]",
    navigation: "flex flex-wrap items-center gap-2",
    next: "ms-auto",
} as const;

const questionnaireClasses = {
    base: "flex w-full min-w-0 flex-col gap-3 text-start",
};

/** The Props of the Questionnaire: the source of their values and defaults. */
export const questionnaireProps = {
    defaultStep: { type: "text" },
    action: { type: "text", format: "url" },
    method: { type: "enum", values: ["post", "get"], default: "post" },
    disabled: { type: "boolean", default: false },
    autoAdvance: { type: "boolean", default: false },
    variant: { type: "enum", values: ["dots", "bar"], default: "dots" },
    submitLabel: { type: "text", default: "Submit" },
} as const;

/**
 * The Questionnaire: a short series of questions, one at a time.
 */
export const questionnaireDefinition: ComponentDefinitionType<
    typeof questionnaireProps
> = /* @__PURE__ */ defineComponent({
    name: "Questionnaire",
    description: "Asks a short series of questions, one at a time.",
    pattern: "static",
    parts: {
        root: { element: "form" },
        item: { element: "fieldset" },
        title: { element: "legend" },
        description: { element: "p" },
        options: { element: "div" },
        option: { element: "label" },
        input: { element: "input" },
        progress: { element: "div" },
        navigation: { element: "div" },
        previous: { element: "button" },
        next: { element: "button" },
        skip: { element: "button" },
    },
    children: ["QuestionnaireItem"],
    props: questionnaireProps,
    classes: questionnaireClasses,
});

/**
 * Gives the classes of the `form` of a Questionnaire.
 *
 * @example
 * questionnaireClassName();
 * @see {@link questionnairePartClassName} Gives those of what is in it.
 */
export function questionnaireClassName(): string {
    return classNameOf(questionnaireClasses);
}

/**
 * Gives the classes of one piece of a Questionnaire.
 *
 * @example
 * questionnairePartClassName("option");
 * @see {@link questionnaireClassName} Gives those of the form around them.
 */
export function questionnairePartClassName(
    part: QuestionnairePartType,
): string {
    return partClasses[part];
}
