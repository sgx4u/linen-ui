import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Separator. */
const element: DocsElementType = {
    demo: {
        file: "SeparatorDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Vertical",
            file: "SeparatorVerticalDemo.tsx",
        },
        {
            title: "With a word",
            file: "SeparatorLabelDemo.tsx",
        },
        {
            title: "Variants",
            file: "SeparatorVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "SeparatorSizesDemo.tsx",
        },
    ],
    modules: [],
    api: ["Separator"],
    changelog: [
        { version: "v1.2.0", description: "Added the Separator element." },
    ],
};

export default element;
