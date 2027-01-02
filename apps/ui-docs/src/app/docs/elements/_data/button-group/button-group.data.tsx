import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ButtonGroup. */
const element: DocsElementType = {
    demo: {
        file: "ButtonGroupDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Split button",
            file: "ButtonGroupSplitDemo.tsx",
        },
        {
            title: "Separator",
            file: "ButtonGroupSeparatorDemo.tsx",
        },
        {
            title: "Orientation",
            file: "ButtonGroupVariantsDemo.tsx",
        },
        {
            title: "Sizes",
            file: "ButtonGroupSizesDemo.tsx",
        },
    ],
    modules: [],
    api: ["ButtonGroup", "ButtonGroupSeparator"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Button Group element.",
        },
    ],
};

export default element;
