import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Timeline. */
const element: DocsElementType = {
    demo: {
        file: "TimelineDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "TimelineVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "TimelineSizesDemo.tsx",
        },
        {
            title: "Orientation",
            file: "TimelineOrientationDemo.tsx",
        },
        {
            title: "Status",
            file: "TimelineStatusDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Timeline Module",
            file: "TimelineModuleDemo.tsx",
        },
    ],
    api: [
        "Timeline",
        "TimelineItem",
        "TimelineStep",
        "TimelineConnector",
        "TimelineContent",
        "TimelineModule",
        "TimelineItemModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Timeline element.",
        },
    ],
};

export default element;
