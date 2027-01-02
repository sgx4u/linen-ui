import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Field. */
const element: DocsElementType = {
    demo: { file: "FieldDefaultDemo.tsx" },
    examples: [
        {
            title: "Error",
            file: "FieldErrorDemo.tsx",
        },
        {
            title: "Required",
            file: "FieldRequiredDemo.tsx",
        },
        {
            title: "Other controls",
            file: "FieldControlsDemo.tsx",
        },
        {
            title: "In a settings page",
            file: "FieldSettingsDemo.tsx",
        },
        {
            title: "Passing the control props",
            file: "FieldControlPropsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Field Module",
            file: "FieldModuleDemo.tsx",
        },
    ],
    api: [
        "Field",
        "FieldLabel",
        "FieldControl",
        "FieldHint",
        "FieldError",
        "FieldModule",
        "ControlLabel",
        "GroupLabel",
        "ChoiceLabel",
    ],
    changelog: [{ version: "v1.2.0", description: "Added the Field element." }],
};

export default element;
