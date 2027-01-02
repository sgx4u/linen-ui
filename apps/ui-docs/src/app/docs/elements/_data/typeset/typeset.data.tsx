import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Typeset. */
const element: DocsElementType = {
    demo: { file: "TypesetDefaultDemo.tsx" },
    examples: [
        {
            title: "Size, lines and space",
            file: "TypesetSizesDemo.tsx",
        },
        {
            title: "Every kind of block",
            file: "TypesetEverythingDemo.tsx",
        },
        {
            title: "With components",
            file: "TypesetComponentsDemo.tsx",
        },
        {
            title: "A reply that is being written",
            file: "TypesetReplyDemo.tsx",
        },
    ],
    modules: [],
    api: ["Typeset"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Typeset element.",
        },
    ],
};

export default element;
