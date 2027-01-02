import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Link. */
const element: DocsElementType = {
    demo: { file: "LinkDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "LinkVariantsDemo.tsx",
        },
        {
            title: "Current page",
            file: "LinkCurrentDemo.tsx",
        },
        {
            title: "As a button",
            file: "LinkButtonDemo.tsx",
        },
        {
            title: "With a router",
            file: "LinkRowsDemo.tsx",
        },
    ],
    modules: [],
    api: ["Link"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Link element.",
        },
    ],
};

export default element;
