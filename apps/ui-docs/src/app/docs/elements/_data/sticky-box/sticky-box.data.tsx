import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the StickyBox. */
const element: DocsElementType = {
    demo: {
        file: "StickyBoxDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Floating",
            file: "StickyBoxOffsetDemo.tsx",
        },
        {
            title: "Bottom",
            file: "StickyBoxBottomDemo.tsx",
        },
        {
            title: "Group headers",
            file: "StickyBoxStuckDemo.tsx",
        },
    ],
    modules: [],
    api: ["StickyBox"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Sticky Box element.",
        },
    ],
};

export default element;
