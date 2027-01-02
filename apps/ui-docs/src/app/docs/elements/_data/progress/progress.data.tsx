import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Progress. */
const element: DocsElementType = {
    demo: {
        file: "ProgressDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Running Task",
            file: "ProgressTaskDemo.tsx",
        },
        {
            title: "Variants & Indeterminate",
            file: "ProgressVariantsDemo.tsx",
        },
        {
            title: "Fill Styles",
            file: "ProgressFillDemo.tsx",
        },
        {
            title: "Sizes",
            file: "ProgressSizesDemo.tsx",
        },
        {
            title: "Circular",
            file: "ProgressCircularDemo.tsx",
        },
        {
            title: "Ring With a Label",
            file: "ProgressLabelDemo.tsx",
        },
        {
            title: "Steps",
            file: "ProgressStepsDemo.tsx",
        },
        {
            title: "Reading Progress",
            file: "ProgressReadingDemo.tsx",
        },
        {
            title: "Details on Hover",
            file: "ProgressDetailsDemo.tsx",
        },
        {
            title: "Context Usage",
            file: "ProgressContextDemo.tsx",
        },
    ],
    modules: [],
    api: ["Progress"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Progress element.",
        },
    ],
};

export default element;
