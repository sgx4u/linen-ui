import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Label. */
const element: DocsElementType = {
    demo: { file: "LabelDefaultDemo.tsx" },
    examples: [
        {
            title: "With an icon, a badge or help",
            file: "LabelContentDemo.tsx",
        },
        {
            title: "Beside the field",
            file: "LabelBesideDemo.tsx",
        },
        {
            title: "Around the field",
            file: "LabelAroundDemo.tsx",
        },
        {
            title: "States",
            file: "LabelStatesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "LabelSizesDemo.tsx",
        },
        {
            title: "Colors",
            file: "LabelColorsDemo.tsx",
        },
    ],
    modules: [],
    api: ["Label"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Label element.",
        },
    ],
};

export default element;
