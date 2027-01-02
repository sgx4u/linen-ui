import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Sortable. */
const element: DocsElementType = {
    demo: {
        file: "SortableDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Whole item",
            file: "SortableWholeItemDemo.tsx",
        },
        {
            title: "Grid",
            file: "SortableGridDemo.tsx",
        },
        {
            title: "Row of chips",
            file: "SortableChipsDemo.tsx",
        },
        {
            title: "Two lists",
            file: "SortableGroupDemo.tsx",
        },
        {
            title: "Fixed items",
            file: "SortableFixedDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Sortable Module",
            file: "SortableModuleDemo.tsx",
        },
    ],
    api: [
        "Sortable",
        "SortableItem",
        "SortableHandle",
        "SortableGroup",
        "SortableModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Sortable element.",
        },
    ],
};

export default element;
