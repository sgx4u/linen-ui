import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Avatar. */
const element: DocsElementType = {
    demo: { file: "AvatarDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "AvatarVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "AvatarSizesDemo.tsx",
        },
        {
            title: "Fallback",
            file: "AvatarFallbackDemo.tsx",
        },
        {
            title: "Status",
            file: "AvatarStatusDemo.tsx",
        },
        {
            title: "In a list",
            file: "AvatarListDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Avatar Module",
            file: "AvatarModuleDemo.tsx",
        },
    ],
    api: ["Avatar", "AvatarImage", "AvatarFallback", "AvatarModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Avatar element.",
        },
    ],
};

export default element;
