import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Tabs. */
const element: DocsElementType = {
    demo: { file: "TabsDefaultDemo.tsx" },
    examples: [
        {
            title: "Variants",
            file: "TabsVariantsDemo.tsx",
        },
        {
            title: "Long row",
            file: "TabsLongRowDemo.tsx",
        },
        {
            title: "Vertical",
            file: "TabsVerticalDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Tabs Module",
            file: "TabsModuleDemo.tsx",
        },
    ],
    api: ["Tabs", "TabPanel", "TabList", "Tab", "TabsModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Tabs element.",
        },
    ],
};

export default element;
