import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Highlight. */
const element: DocsElementType = {
    demo: {
        file: "HighlightDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "HighlightVariantsDemo.tsx",
        },
        {
            title: "Matching",
            file: "HighlightMatchingDemo.tsx",
        },
        {
            title: "In an article",
            file: "HighlightArticleDemo.tsx",
        },
    ],
    modules: [],
    api: ["Highlight"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Highlight element.",
        },
    ],
};

export default element;
