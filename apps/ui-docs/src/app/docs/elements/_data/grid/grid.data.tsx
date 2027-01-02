import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Grid. */
const element: DocsElementType = {
    demo: { file: "GridDefaultDemo.tsx" },
    examples: [
        {
            title: "Columns and gap",
            file: "GridColumnsDemo.tsx",
        },
        {
            title: "Cells of different sizes",
            file: "GridSpansDemo.tsx",
        },
        {
            title: "As many as fit",
            file: "GridFitDemo.tsx",
        },
        {
            title: "In a form",
            file: "GridFormDemo.tsx",
        },
    ],
    modules: [],
    api: ["Grid"],
    changelog: [{ version: "v1.2.0", description: "Added the Grid element." }],
};

export default element;
