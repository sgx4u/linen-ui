import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the TreeView. */
const element: DocsElementType = {
    demo: {
        file: "TreeViewDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Multiple",
            file: "TreeViewMultipleDemo.tsx",
        },
        {
            title: "Open all",
            file: "TreeViewOpenAllDemo.tsx",
        },
        {
            title: "Rich rows",
            file: "TreeViewRowsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Tree View Module",
            file: "TreeViewModuleDemo.tsx",
        },
    ],
    api: [
        "TreeView",
        "TreeItem",
        "TreeItemTrigger",
        "TreeItemContent",
        "TreeViewModule",
        "TreeItemModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Tree View element.",
        },
    ],
};

export default element;
