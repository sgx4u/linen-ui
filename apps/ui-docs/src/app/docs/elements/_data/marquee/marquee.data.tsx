import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Marquee. */
const element: DocsElementType = {
    demo: { file: "MarqueeDefaultDemo.tsx" },
    examples: [
        {
            title: "Vertical",
            file: "MarqueeVerticalDemo.tsx",
        },
        {
            title: "Rows in both directions",
            file: "MarqueeRowsDemo.tsx",
        },
        {
            title: "Pictures",
            file: "MarqueePicturesDemo.tsx",
        },
        {
            title: "Speed and a pause button",
            file: "MarqueeSpeedDemo.tsx",
        },
    ],
    modules: [],
    api: ["Marquee"],
    changelog: [
        { version: "v1.2.0", description: "Added the Marquee element." },
    ],
};

export default element;
