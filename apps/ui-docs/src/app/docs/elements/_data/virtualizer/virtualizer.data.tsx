import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Virtualizer. */
const element: DocsElementType = {
    demo: {
        file: "VirtualizerDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Go to an item",
            file: "VirtualizerScrollToDemo.tsx",
        },
        {
            title: "Search",
            file: "VirtualizerSearchDemo.tsx",
        },
        {
            title: "Grid",
            file: "VirtualizerGridDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Virtualizer Module",
            file: "VirtualizerModuleDemo.tsx",
        },
    ],
    api: ["Virtualizer", "VirtualizerModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Virtualizer element.",
        },
    ],
};

export default element;
