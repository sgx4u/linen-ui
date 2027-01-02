import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Toggle. */
const element: DocsElementType = {
    demo: { file: "ToggleDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "ToggleVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "ToggleSizesDemo.tsx",
        },
        {
            title: "Pin",
            file: "TogglePinDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Liquid Heart",
            file: "ToggleLiquidHeartDemo.tsx",
        },
    ],
    api: ["Toggle", "LiquidHeart"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Toggle element.",
        },
    ],
};

export default element;
