import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Toolbar. */
const element: DocsElementType = {
    demo: { file: "ToolbarDefaultDemo.tsx" },
    examples: [
        {
            title: "Vertical",
            file: "ToolbarVerticalDemo.tsx",
        },
        {
            title: "Sizes and variants",
            file: "ToolbarSizesDemo.tsx",
        },
        {
            title: "Floating",
            file: "ToolbarFloatingDemo.tsx",
        },
        {
            title: "With a search field",
            file: "ToolbarSearchDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Action Bar Module",
            file: "ActionBarModuleDemo.tsx",
        },
    ],
    api: [
        "Toolbar",
        "ToolbarGroup",
        "ToolbarSeparator",
        "ActionBar",
        "ActionBarCount",
        "ActionBarClose",
    ],
    changelog: [
        { version: "v1.2.0", description: "Added the Toolbar element." },
    ],
};

export default element;
