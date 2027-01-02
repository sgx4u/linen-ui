import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Stack. */
const element: DocsElementType = {
    demo: { file: "StackDefaultDemo.tsx" },
    examples: [
        { title: "Row", file: "StackRowDemo.tsx" },
        { title: "Gap", file: "StackGapDemo.tsx" },
        {
            title: "Align",
            file: "StackAlignDemo.tsx",
        },
        {
            title: "Justify",
            file: "StackJustifyDemo.tsx",
        },
    ],
    modules: [],
    api: ["Stack"],
    changelog: [{ version: "v1.2.0", description: "Added the Stack element." }],
};

export default element;
