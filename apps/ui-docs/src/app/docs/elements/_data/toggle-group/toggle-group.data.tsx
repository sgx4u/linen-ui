import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ToggleGroup. */
const element: DocsElementType = {
    demo: {
        file: "ToggleGroupDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Multiple",
            file: "ToggleGroupMultipleDemo.tsx",
        },
        {
            title: "Options",
            file: "ToggleGroupOptionsDemo.tsx",
        },
        {
            title: "Orientation",
            file: "ToggleGroupOrientationDemo.tsx",
        },
        {
            title: "Variants",
            file: "ToggleGroupVariantsDemo.tsx",
        },
        {
            title: "Disabled",
            file: "ToggleGroupDisabledDemo.tsx",
        },
    ],
    modules: [],
    api: ["ToggleGroup", "ToggleGroupItem"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Toggle Group element.",
        },
    ],
};

export default element;
