import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the SmoothScroll. */
const element: DocsElementType = {
    demo: {
        file: "SmoothScrollDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Momentum",
            file: "SmoothScrollMomentumDemo.tsx",
        },
        {
            title: "Horizontal",
            file: "SmoothScrollHorizontalDemo.tsx",
        },
    ],
    modules: [],
    api: ["SmoothScroll"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Smooth Scroll element.",
        },
    ],
};

export default element;
