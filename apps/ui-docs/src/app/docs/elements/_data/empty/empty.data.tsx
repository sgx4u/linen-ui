import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Empty. */
const element: DocsElementType = {
    demo: { file: "EmptyDefaultDemo.tsx" },
    examples: [
        {
            title: "No results",
            file: "EmptySearchDemo.tsx",
        },
        {
            title: "In a table",
            file: "EmptyTableDemo.tsx",
        },
        {
            title: "After an error",
            file: "EmptyErrorDemo.tsx",
        },
        {
            title: "A whole page",
            file: "EmptyPageDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Empty Module",
            file: "EmptyModuleDemo.tsx",
        },
    ],
    api: [
        "Empty",
        "EmptyIcon",
        "EmptyTitle",
        "EmptyDescription",
        "EmptyActions",
        "EmptyModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Empty element.",
        },
    ],
};

export default element;
