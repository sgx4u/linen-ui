import type { DocsElementType } from "@/app/docs/_types/docs-data.type";

/** The page of the Backdrop. */
const element: DocsElementType = {
    demo: {
        file: "BackdropDefaultDemo.tsx",
    },
    examples: [
        {
            title: "Variants",
            file: "BackdropVariantsDemo.tsx",
        },
        {
            title: "Over one section",
            file: "BackdropSectionDemo.tsx",
        },
        {
            title: "Behind a search",
            file: "BackdropSearchDemo.tsx",
        },
    ],
    modules: [],
    api: ["Backdrop"],
    changelog: [
        {
            version: "v1.2.0",
            description: "Added the Backdrop element.",
        },
    ],
};

export default element;
