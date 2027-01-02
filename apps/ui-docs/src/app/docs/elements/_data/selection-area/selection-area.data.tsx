import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the SelectionArea. */
const element: DocsElementType = {
    demo: {
        file: "SelectionAreaDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Pictures",
            file: "SelectionAreaPicturesDemo.tsx",
        },
        {
            title: "Files",
            file: "SelectionAreaFilesDemo.tsx",
        },
        {
            title: "Time slots",
            file: "SelectionAreaSlotsDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Selection Area Module",
            file: "SelectionAreaModuleDemo.tsx",
        },
    ],
    api: ["SelectionArea", "SelectionAreaItem", "SelectionAreaModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Selection Area element.",
        },
    ],
};

export default element;
