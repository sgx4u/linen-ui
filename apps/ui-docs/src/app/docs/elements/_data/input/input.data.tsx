import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Input. */
const element: DocsElementType = {
    demo: { file: "InputDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "InputVariantsDemo.tsx",
        },
        {
            title: "States",
            file: "InputStatesDemo.tsx",
        },
        {
            title: "Check while you type",
            file: "InputCheckDemo.tsx",
        },
        {
            title: "Types",
            file: "InputTypesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "InputSizesDemo.tsx",
        },
        {
            title: "Edit in place",
            file: "InputInPlaceDemo.tsx",
        },
        {
            title: "Read only and disabled",
            file: "InputLockedDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Field Module",
            file: "InputFieldModuleDemo.tsx",
        },
        {
            title: "Search Expand",
            file: "InputSearchExpandDemo.tsx",
        },
        {
            title: "Password Input Module",
            file: "InputPasswordModuleDemo.tsx",
        },
        {
            title: "Mask Input Module",
            file: "InputMaskModuleDemo.tsx",
        },
    ],
    api: ["Input", "SearchExpand", "PasswordInput", "MaskInput"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Input element, with the Search Expand, Password Input and Mask Input modules.",
        },
    ],
};

export default element;
