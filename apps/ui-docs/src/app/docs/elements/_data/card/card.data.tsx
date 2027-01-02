import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Card. */
const element: DocsElementType = {
    demo: { file: "CardDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "CardVariantsDefaultDemo.tsx",
        },
        {
            title: "Effects",
            file: "CardEffectsDemo.tsx",
        },
        {
            title: "Soft shadow",
            file: "CardSoftShadowDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Card Module",
            file: "CardModuleDemo.tsx",
        },
    ],
    api: [
        "Card",
        "CardTitle",
        "CardDescription",
        "CardContent",
        "CardFooter",
        "CardModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Card element.",
        },
    ],
};

export default element;
