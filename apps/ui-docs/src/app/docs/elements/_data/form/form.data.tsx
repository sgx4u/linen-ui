import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Form. */
const element: DocsElementType = {
    demo: { file: "FormDefaultDemo.tsx" },
    examples: [
        {
            title: "Validation",
            file: "FormValidationDemo.tsx",
        },
        {
            title: "Feedback",
            file: "FormFeedbackDemo.tsx",
        },
        {
            title: "Checkbox and radio",
            file: "FormCheckboxDemo.tsx",
        },
        {
            title: "Unsaved changes",
            file: "FormChangesDemo.tsx",
        },
        {
            title: "A list of fields",
            file: "FormListDemo.tsx",
        },
        {
            title: "Without a form library",
            file: "FormPlainDemo.tsx",
        },
    ],
    modules: [],
    api: ["Form", "FormField", "FormSubmit"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Form element.",
        },
    ],
};

export default element;
