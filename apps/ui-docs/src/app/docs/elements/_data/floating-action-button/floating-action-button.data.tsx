import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the FloatingActionButton. */
const element: DocsElementType = {
    demo: {
        file: "FloatingActionButtonDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Positions",
            file: "FloatingActionButtonPositionsDemo.tsx",
        },
        {
            title: "With words",
            file: "FloatingActionButtonWordsDemo.tsx",
        },
        {
            title: "Back to the top",
            file: "FloatingActionButtonTopDemo.tsx",
        },
        {
            title: "Opens a panel",
            file: "FloatingActionButtonPanelDemo.tsx",
        },
        {
            title: "Variants",
            file: "FloatingActionButtonVariantsDemo.tsx",
        },
    ],
    modules: [],
    api: ["FloatingActionButton"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Floating Action Button element.",
        },
    ],
};

export default element;
