import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the TextFormat. */
const element: DocsElementType = {
    demo: {
        file: "TextFormatDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "TextFormatVariantsDemo.tsx",
        },
        {
            title: "Changes",
            file: "TextFormatChangesDemo.tsx",
        },
    ],
    modules: [],
    api: ["TextFormat"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Text Format element.",
        },
    ],
};

export default element;
