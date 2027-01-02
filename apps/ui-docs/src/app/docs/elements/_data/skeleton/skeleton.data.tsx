import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Skeleton. */
const element: DocsElementType = {
    demo: {
        file: "SkeletonDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "SkeletonVariantsDemo.tsx",
        },
        {
            title: "Shapes",
            file: "SkeletonShapesDemo.tsx",
        },
        {
            title: "With content",
            file: "SkeletonHandoffDemo.tsx",
        },
        {
            title: "One after another",
            file: "SkeletonListDemo.tsx",
        },
        {
            title: "On your own boxes",
            file: "SkeletonClassDemo.tsx",
        },
    ],
    modules: [],
    api: ["Skeleton"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Skeleton element.",
        },
    ],
};

export default element;
