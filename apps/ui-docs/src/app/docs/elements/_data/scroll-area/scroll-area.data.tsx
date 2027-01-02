import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the ScrollArea. */
const element: DocsElementType = {
    demo: {
        file: "ScrollAreaDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Horizontal",
            file: "ScrollAreaHorizontalDemo.tsx",
        },
        {
            title: "Scroll the page at the end",
            file: "ScrollAreaPageAtEndDemo.tsx",
        },
        {
            title: "Follow new content",
            description: "It stays at the end as lines arrive, until you scroll up.",
            file: "ScrollAreaFollowDemo.tsx",
        },
    ],
    modules: [],
    api: ["ScrollArea"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Scroll Area element.",
        },
    ],
};

export default element;
