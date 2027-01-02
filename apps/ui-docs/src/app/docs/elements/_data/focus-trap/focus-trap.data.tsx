import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the FocusTrap. */
const element: DocsElementType = {
    demo: {
        file: "FocusTrapDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Phone menu",
            file: "FocusTrapMenuDemo.tsx",
        },
        {
            title: "Start on a field",
            file: "FocusTrapFieldDemo.tsx",
        },
        {
            title: "One inside another",
            file: "FocusTrapNestedDemo.tsx",
        },
    ],
    modules: [],
    api: ["FocusTrap"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Focus Trap element.",
        },
    ],
};

export default element;
