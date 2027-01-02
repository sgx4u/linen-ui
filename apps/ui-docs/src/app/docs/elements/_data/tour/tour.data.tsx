import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Tour. */
const element: DocsElementType = {
    demo: { file: "TourDefaultDemo.tsx" },
    examples: [
        {
            title: "Sides",
            file: "TourSidesDemo.tsx",
        },
        {
            title: "Wait for an action",
            file: "TourActionDemo.tsx",
        },
        {
            title: "Start at any stop",
            file: "TourChecklistDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Tour Module",
            file: "TourModuleDemo.tsx",
        },
    ],
    api: [
        "Tour",
        "TourContent",
        "TourBody",
        "TourProgress",
        "TourTitle",
        "TourDescription",
        "TourActions",
        "TourSkip",
        "TourPrevious",
        "TourNext",
        "TourModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Tour element.",
        },
    ],
};

export default element;
