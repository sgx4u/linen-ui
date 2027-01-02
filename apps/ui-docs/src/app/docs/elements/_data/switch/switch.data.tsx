import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Switch. */
const element: DocsElementType = {
    demo: { file: "SwitchDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "SwitchVariantsDemo.tsx",
        },
        {
            title: "States",
            file: "SwitchStatesDemo.tsx",
        },
        {
            title: "Sizes",
            file: "SwitchSizesDemo.tsx",
        },
        {
            title: "Words inside",
            file: "SwitchTextDemo.tsx",
        },
        {
            title: "Group",
            file: "SwitchGroupDemo.tsx",
        },
    ],
    modules: [],
    api: ["Switch"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Switch element.",
        },
    ],
};

export default element;
