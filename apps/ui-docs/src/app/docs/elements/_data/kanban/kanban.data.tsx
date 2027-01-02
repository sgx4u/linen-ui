import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Kanban. */
const element: DocsElementType = {
    demo: {
        file: "KanbanDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Column limits",
            file: "KanbanLimitDemo.tsx",
        },
        {
            title: "Add and remove cards",
            file: "KanbanAddRemoveDemo.tsx",
        },
        {
            title: "Cards with pictures",
            file: "KanbanPicturesDemo.tsx",
        },
        {
            title: "Compact list",
            file: "KanbanCompactDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Kanban Module",
            file: "KanbanModuleDemo.tsx",
        },
    ],
    api: [
        "Kanban",
        "KanbanColumn",
        "KanbanColumnHeader",
        "KanbanCards",
        "KanbanCard",
        "KanbanModule",
    ],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Kanban module.",
        },
    ],
};

export default element;
