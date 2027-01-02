import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the AutoScroller. */
const element: DocsElementType = {
    demo: {
        file: "AutoScrollerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "An answer as it is written",
            file: "AutoScrollerAnswerDemo.tsx",
        },
        {
            title: "Starting at the top",
            file: "AutoScrollerStartDemo.tsx",
        },
        {
            title: "Reading to the end",
            file: "AutoScrollerEndReachedDemo.tsx",
        },
        {
            title: "Gap beside the scrollbar",
            file: "AutoScrollerScrollbarGapDemo.tsx",
        },
    ],
    modules: [],
    api: ["AutoScroller"],
    changelog: [
        { version: "v1.2.0", description: "Added the Auto Scroller element." },
    ],
};

export default element;
