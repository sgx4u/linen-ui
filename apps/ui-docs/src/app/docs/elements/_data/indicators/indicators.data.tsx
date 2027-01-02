import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Indicators. */
const element: DocsElementType = {
    demo: {
        file: "IndicatorsDefaultDemo.tsx",
    },
    examples: [
        {
            title: "By the title of a group",
            file: "IndicatorsGroupDemo.tsx",
        },
        {
            title: "In a list of steps",
            file: "IndicatorsListDemo.tsx",
        },
        {
            title: "In a table",
            file: "IndicatorsTableDemo.tsx",
        },
        {
            title: "Colors",
            file: "IndicatorsColorsDemo.tsx",
        },
    ],
    modules: [],
    api: ["Indicators"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Indicators element.",
        },
    ],
};

export default element;
