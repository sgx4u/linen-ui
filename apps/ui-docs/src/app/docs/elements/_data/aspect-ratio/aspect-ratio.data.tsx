import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the AspectRatio. */
const element: DocsElementType = {
    demo: {
        file: "AspectRatioDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Ratios",
            file: "AspectRatioRatiosDemo.tsx",
        },
    ],
    modules: [],
    api: ["AspectRatio"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Aspect Ratio element.",
        },
    ],
};

export default element;
