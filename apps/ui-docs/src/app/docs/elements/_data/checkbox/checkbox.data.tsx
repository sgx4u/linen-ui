import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Checkbox. */
const element: DocsElementType = {
    demo: {
        file: "CheckboxDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "CheckboxVariantsDemo.tsx",
        },
        {
            title: "States",
            file: "CheckboxStatesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "CheckboxSizesDemo.tsx",
        },
        {
            title: "Label & Indeterminate",
            file: "CheckboxIndeterminateDemo.tsx",
        },
        {
            title: "Disabled",
            file: "CheckboxDisabledDemo.tsx",
        },
        {
            title: "On pictures",
            file: "CheckboxPicturesDemo.tsx",
        },
        {
            title: "In a form",
            file: "CheckboxFormDemo.tsx",
        },
    ],
    modules: [],
    api: ["Checkbox"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Checkbox element.",
        },
    ],
};

export default element;
