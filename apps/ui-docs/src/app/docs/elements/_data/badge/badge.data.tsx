import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Badge. */
const element: DocsElementType = {
    demo: { file: "BadgeDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "BadgeVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "BadgeSizesDemo.tsx",
        },
        {
            title: "With icons",
            file: "BadgeIconsDemo.tsx",
        },
        {
            title: "Counts",
            file: "BadgeCountsDemo.tsx",
        },
        {
            title: "Status dots",
            file: "BadgeStatusDemo.tsx",
        },
        {
            title: "Live dots",
            file: "BadgeLiveDemo.tsx",
        },
        {
            title: "Filters to remove",
            file: "BadgeRemoveDemo.tsx",
        },
    ],
    modules: [],
    api: ["Badge"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Badge element.",
        },
    ],
};

export default element;
