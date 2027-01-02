import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the OverflowList. */
const element: DocsElementType = {
    demo: {
        file: "OverflowListDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Links",
            file: "OverflowListLinksDemo.tsx",
        },
        {
            title: "People",
            file: "OverflowListAvatarsDemo.tsx",
        },
        {
            title: "Toolbar",
            file: "OverflowListToolbarDemo.tsx",
        },
        {
            title: "From the start",
            file: "OverflowListStartDemo.tsx",
        },
        {
            title: "A box that changes",
            file: "OverflowListResizeDemo.tsx",
        },
    ],
    modules: [
        {
            title: "Overflow List Module",
            file: "OverflowListModuleDemo.tsx",
        },
    ],
    api: ["OverflowList", "OverflowListModule"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Overflow List element.",
        },
    ],
};

export default element;
