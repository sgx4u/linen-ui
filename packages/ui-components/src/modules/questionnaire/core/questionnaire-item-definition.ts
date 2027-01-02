/**
 * The QuestionnaireItem's Definition: one question of a Questionnaire. Its classes are
 * with those of the Questionnaire.
 */

import { defineComponent } from "linen-ui";
import type { ComponentDefinitionType } from "linen-ui";
import { questionnairePartClassName } from "./questionnaire-definition.js";

/** The Props of the QuestionnaireItem, by name. */
export const questionnaireItemProps = {
    name: { type: "text", required: true },
    title: { type: "text", required: true },
    description: { type: "text" },
    options: { type: "text-list" },
    other: { type: "boolean", default: false },
    otherLabel: { type: "text", default: "Other" },
    multiple: { type: "boolean", default: false },
    required: { type: "boolean", default: false },
    requiredMessage: {
        type: "text",
        default: "This question needs an answer.",
    },
} as const;

/**
 * The QuestionnaireItem: one question, with options to choose from or else a field
 * for words.
 */
export const questionnaireItemDefinition: ComponentDefinitionType<
    typeof questionnaireItemProps
> = /* @__PURE__ */ defineComponent({
    name: "QuestionnaireItem",
    description: "One question of a Questionnaire.",
    pattern: "static",
    parts: { root: { element: "fieldset" }, title: { element: "legend" } },
    children: [],
    needsParent: true,
    props: questionnaireItemProps,
    classes: { base: questionnairePartClassName("item") },
});
