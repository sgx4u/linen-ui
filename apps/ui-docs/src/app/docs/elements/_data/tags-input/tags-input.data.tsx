import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the TagsInput. */
const element: DocsElementType = {
    demo: {
        file: "TagsInputDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Email addresses",
            file: "TagsInputEmailsDemo.tsx",
        },
        {
            title: "Maximum",
            file: "TagsInputMaximumDemo.tsx",
        },
        {
            title: "Paste a list",
            file: "TagsInputPasteDemo.tsx",
        },
        {
            title: "Only from a list",
            file: "TagsInputOptionsDemo.tsx",
        },
        {
            title: "Tag colors",
            file: "TagsInputColorsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "TagsInputSizesDemo.tsx",
        },
    ],
    modules: [],
    api: ["TagsInput"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Tags Input module.",
        },
    ],
};

export default element;
