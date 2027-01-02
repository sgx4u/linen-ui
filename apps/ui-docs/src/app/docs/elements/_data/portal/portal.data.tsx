import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Portal. */
const element: DocsElementType = {
    demo: { file: "PortalDefaultDemo.tsx" },
    examples: [
        {
            title: "Out of its box",
            file: "PortalClippedDemo.tsx",
        },
        {
            title: "Choose the place",
            file: "PortalContainerDemo.tsx",
        },
        {
            title: "Fill a top bar",
            file: "PortalTopBarDemo.tsx",
        },
    ],
    modules: [],
    api: ["Portal"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Portal element.",
        },
    ],
};

export default element;
