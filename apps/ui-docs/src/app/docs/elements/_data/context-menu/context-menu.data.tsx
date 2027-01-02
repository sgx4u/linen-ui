import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ContextMenu. */
const element: DocsElementType = {
    demo: {
        file: "ContextMenuDefaultDemo.tsx",
    },
    examples: [
        {
            title: "In a list",
            file: "ContextMenuListDemo.tsx",
        },
        {
            title: "With choices",
            file: "ContextMenuViewDemo.tsx",
        },
        {
            title: "Effects",
            file: "ContextMenuEffectsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Context Menu Module",
            file: "ContextMenuModuleDemo.tsx",
        },
    ],
    api: [
        "ContextMenu",
        "ContextMenuTrigger",
        "ContextMenuContent",
        "ContextMenuModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Context Menu element.",
        },
    ],
};

export default element;
