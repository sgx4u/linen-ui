import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the List. */
const element: DocsElementType = {
    demo: { file: "ListDefaultDemo.tsx" },
    examples: [
        {
            title: "Steps",
            file: "ListStepsDemo.tsx",
        },
        {
            title: "A list inside a list",
            file: "ListNestedDemo.tsx",
        },
        {
            title: "Icons as markers",
            file: "ListIconsDemo.tsx",
        },
        {
            title: "With pictures",
            file: "ListPicturesDemo.tsx",
        },
        {
            title: "Markers",
            file: "ListMarkersDemo.tsx",
        },
        {
            title: "Colors",
            file: "ListColorsDemo.tsx",
        },
    ],
    modules: [],
    api: ["List", "ListItem"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the List element.",
        },
    ],
};

export default element;
