import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Questionnaire. */
const element: DocsElementType = {
    demo: {
        file: "QuestionnaireDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Required and validation",
            file: "QuestionnaireValidationDemo.tsx",
        },
        {
            title: "Conditional questions",
            file: "QuestionnaireConditionalDemo.tsx",
        },
        {
            title: "Review before sending",
            file: "QuestionnaireReviewDemo.tsx",
        },
        {
            title: "In a dialog",
            file: "QuestionnaireDialogDemo.tsx",
        },
        {
            title: "Continue later",
            file: "QuestionnaireResumeDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Questionnaire Module",
            file: "QuestionnaireModuleDemo.tsx",
        },
    ],
    api: [
        "Questionnaire",
        "QuestionnaireItem",
        "QuestionnaireTitle",
        "QuestionnaireDescription",
        "QuestionnaireOptions",
        "QuestionnaireOption",
        "QuestionnaireInput",
        "QuestionnaireProgress",
        "QuestionnaireNavigation",
        "QuestionnairePrevious",
        "QuestionnaireSkip",
        "QuestionnaireNext",
        "QuestionnaireModule",
        "QuestionnaireItemModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Questionnaire module.",
        },
    ],
};

export default element;
