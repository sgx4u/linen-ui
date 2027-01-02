import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the TableOfContents. */
const element: DocsElementType = {
    demo: {
        file: "TableOfContentsDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Levels",
            file: "TableOfContentsNestedDemo.tsx",
        },
        {
            title: "Your own list",
            file: "TableOfContentsItemsDemo.tsx",
        },
        {
            title: "Under a sticky header",
            file: "TableOfContentsOffsetDemo.tsx",
        },
        {
            title: "Right to left",
            file: "TableOfContentsRtlDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Table of Contents Module",
            file: "TableOfContentsModuleDemo.tsx",
        },
    ],
    api: ["TableOfContents", "TableOfContentsModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Table of Contents element.",
        },
    ],
};

export default element;
