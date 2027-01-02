import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Text. */
const element: DocsElementType = {
    demo: { file: "TextDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "TextVariantsDemo.tsx",
        },
        {
            title: "Colors",
            file: "TextColorsDemo.tsx",
        },
        {
            title: "Look and element",
            file: "TextElementsDemo.tsx",
        },
        {
            title: "Shimmer",
            file: "TextShimmerDemo.tsx",
        },
    ],
    modules: [],
    api: ["Text"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Text element.",
        },
    ],
};

export default element;
